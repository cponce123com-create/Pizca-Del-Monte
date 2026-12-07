import { prisma } from '@pizca/database';

let nextCleanupAt = 0;

type LimitResult = { success: boolean; reset: number };

export async function checkPostgresAuthRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<LimitResult> {
  // PostgreSQL locks the row on conflict and evaluates the current window after acquiring the lock.
  // Only successful attempts append a timestamp, so each row remains bounded by its policy.
  const [result] = await prisma.$queryRaw<{ allowed: boolean; retryAfterSeconds: number }[]>`
    INSERT INTO auth_rate_limit_buckets AS bucket (key, hits, allowed, expires_at)
    VALUES (
      ${key}, ARRAY[CURRENT_TIMESTAMP], true,
      CURRENT_TIMESTAMP + make_interval(secs => ${windowSeconds}::double precision)
    )
    ON CONFLICT (key) DO UPDATE SET (hits, allowed, expires_at) = (
      SELECT
        CASE WHEN remaining.allowed THEN array_append(remaining.hits, clock_timestamp()) ELSE remaining.hits END,
        remaining.allowed,
        CASE WHEN remaining.allowed
          THEN clock_timestamp() + make_interval(secs => ${windowSeconds}::double precision)
          ELSE bucket.expires_at
        END
      FROM (
        SELECT recent.hits, cardinality(recent.hits) < ${maxRequests}::integer AS allowed
        FROM (
          SELECT ARRAY(
            SELECT hit
            FROM unnest(bucket.hits) AS hit
            WHERE hit > clock_timestamp() - make_interval(secs => ${windowSeconds}::double precision)
            ORDER BY hit
          ) AS hits
        ) AS recent
      ) AS remaining
    )
    RETURNING allowed, greatest(1, ceil(extract(epoch FROM (
      hits[1] + make_interval(secs => ${windowSeconds}::double precision) - clock_timestamp()
    ))))::integer AS "retryAfterSeconds"
  `;
  if (!result) throw new Error('Auth rate limiter did not return a decision');

  if (Date.now() >= nextCleanupAt) {
    nextCleanupAt = Date.now() + 10 * 60_000;
    await prisma.$executeRaw`
      DELETE FROM auth_rate_limit_buckets
      WHERE expires_at <= CURRENT_TIMESTAMP
        AND key IN (
          SELECT key FROM auth_rate_limit_buckets
          WHERE expires_at <= CURRENT_TIMESTAMP ORDER BY expires_at LIMIT 500
        )
    `.catch(() => {
      // Expiration is enforced in the check even if background cleanup cannot run.
    });
  }

  return { success: result.allowed, reset: Date.now() + result.retryAfterSeconds * 1000 };
}
