import type { NextRequest } from 'next/server';
import { handlers } from '@/lib/auth/config';

export async function GET(request: NextRequest) {
  const response = await handlers.GET(request);
  if (request.nextUrl.pathname !== '/api/auth/session') return response;

  // Session reads report the current session. Reissuing a cookie here can race sign-out.
  const headers = new Headers(response.headers);
  headers.delete('Set-Cookie');
  for (const cookie of response.headers.getSetCookie()) {
    if (/;\s*Max-Age=0(?:;|$)/i.test(cookie)) headers.append('Set-Cookie', cookie);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export const { POST } = handlers;
