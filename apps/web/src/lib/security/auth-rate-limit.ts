import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { checkPostgresAuthRateLimit } from './postgres-auth-rate-limit';

export const AUTH_RATE_LIMITS = {
  'login:ip': { requests: 30, window: '15 m', windowSeconds: 900 },
  'login:identity': { requests: 10, window: '15 m', windowSeconds: 900 },
  'register:ip': { requests: 10, window: '1 h', windowSeconds: 3600 },
  'register:identity': { requests: 3, window: '1 h', windowSeconds: 3600 },
} as const;

export type AuthRateLimitScope = keyof typeof AUTH_RATE_LIMITS;
export type AuthRateLimitCheck = {
  scope: AuthRateLimitScope;
  identifier: string;
};

export type AuthRateLimitResult =
  | { status: 'allowed' }
  | { status: 'limited'; retryAfterSeconds: number }
  | { status: 'unavailable' };

type Limiter = InstanceType<typeof Ratelimit>;
type LimiterSet = Record<AuthRateLimitScope, Limiter>;

let cachedLimiterSet: { key: string; limiters: LimiterSet } | undefined;

/**
 * Uses the first forwarded address only when the hosting proxy overwrites the
 * header. Configure the proxy to discard any client-supplied forwarding header.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = headers.get('x-real-ip')?.trim();
  const candidate = forwarded || realIp;

  return candidate && isIP(candidate) ? candidate : 'unknown';
}

function getLimiterSet(): LimiterSet | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const cacheKey = `${url}\u0000${token}`;
  if (cachedLimiterSet?.key === cacheKey) return cachedLimiterSet.limiters;

  const redis = new Redis({ url, token });
  const limiters = Object.fromEntries(
    Object.entries(AUTH_RATE_LIMITS).map(([scope, policy]) => [
      scope,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(policy.requests, policy.window),
        prefix: `pizca:auth:${scope}`,
      }),
    ])
  ) as LimiterSet;

  cachedLimiterSet = { key: cacheKey, limiters };
  return limiters;
}

function hashIdentifier(scope: AuthRateLimitScope, identifier: string): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || 'pizca-development-only';
  return createHmac('sha256', secret)
    .update(`${scope}:${identifier.trim().toLowerCase()}`)
    .digest('hex');
}

/**
 * Authentication limits are shared by application instances. Production fails
 * closed if its selected backend or signing secret is unavailable.
 */
export async function checkAuthRateLimits(
  checks: readonly AuthRateLimitCheck[]
): Promise<AuthRateLimitResult> {
  if (checks.length === 0) return { status: 'allowed' };

  const hasUrl = Boolean(process.env.UPSTASH_REDIS_REST_URL);
  const hasToken = Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);
  const isProduction = process.env.NODE_ENV === 'production';

  const usePostgres = process.env.AUTH_RATE_LIMIT_BACKEND === 'postgres';
  if (!usePostgres && !hasUrl && !hasToken && !isProduction) return { status: 'allowed' };
  if (usePostgres ? !process.env.DATABASE_URL : !hasUrl || !hasToken) return { status: 'unavailable' };
  if (isProduction && !process.env.AUTH_SECRET && !process.env.NEXTAUTH_SECRET) {
    return { status: 'unavailable' };
  }

  try {
    const limiters = usePostgres ? null : getLimiterSet();
    const results = await Promise.all(checks.map(({ scope, identifier }) => {
      const key = hashIdentifier(scope, identifier);
      if (!usePostgres) {
        if (!limiters) throw new Error('Authentication rate limiter is unavailable');
        return limiters[scope].limit(key);
      }
      const { requests, windowSeconds } = AUTH_RATE_LIMITS[scope];
      return checkPostgresAuthRateLimit(key, requests, windowSeconds);
    }));
    const blocked = results.filter((result) => !result.success);

    if (blocked.length === 0) return { status: 'allowed' };

    const retryAfterSeconds = Math.max(
      1,
      ...blocked.map((result) => Math.ceil((result.reset - Date.now()) / 1000))
    );
    return { status: 'limited', retryAfterSeconds };
  } catch {
    return isProduction ? { status: 'unavailable' } : { status: 'allowed' };
  }
}
