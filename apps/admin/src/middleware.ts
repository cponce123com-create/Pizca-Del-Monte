import { isAdminDemo } from './lib/demo/mode';
import { getAdminAuthOrigin } from './lib/auth/origin';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const storefrontPages = /^\/(?:tienda|producto|carrito|checkout|favoritos|recetas)(?:\/|$)/;

function getStorefrontRedirect(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return;
  const { pathname, search, origin } = request.nextUrl;
  const storefrontUrl = process.env.STOREFRONT_URL;
  if (!storefrontUrl || (pathname !== '/' && !storefrontPages.test(pathname))) return;

  try {
    const target = new URL(storefrontUrl);
    if (target.protocol !== 'https:' || target.username || target.password ||
        target.origin === origin || target.origin === getAdminAuthOrigin()) return;
    target.pathname = pathname;
    target.search = search;
    target.hash = '';
    return target;
  } catch {
    return;
  }
}

export function middleware(request?: NextRequest) {
  const pathname = request?.nextUrl.pathname;
  if (pathname === '/api/health') return NextResponse.next();
  const storefrontRedirect = request && getStorefrontRedirect(request);
  if (storefrontRedirect) return NextResponse.redirect(storefrontRedirect);
  if (isAdminDemo() && pathname) {
    if (pathname === '/login' || pathname === '/demo') return NextResponse.next();
    return NextResponse.redirect(new URL('/login', getAdminAuthOrigin() ?? request.url));
  }
  const secret = process.env.ADMIN_AUTH_SECRET;
  if (!process.env.DATABASE_URL || !secret || secret.length < 32 ||
      secret === process.env.AUTH_SECRET || secret === process.env.NEXTAUTH_SECRET) {
    return new NextResponse('Administrador sin configurar', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
