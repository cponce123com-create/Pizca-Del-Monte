import NextAuth from 'next-auth';
import { NextResponse, type NextRequest } from 'next/server';

// Middleware Edge: nunca importar Prisma ni bcryptjs aquí.
const { auth } = NextAuth({
  providers: [],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login', error: '/login' },
});

const protectedRoutes = ['/cuenta', '/pedidos', '/direcciones', '/mis-pedidos', '/mis-devoluciones', '/devoluciones', '/orden'];
const requireSession = auth((request) => {
  if (request.auth) return NextResponse.next();

  const url = new URL('/login', request.nextUrl);
  url.searchParams.set('callbackUrl', request.nextUrl.pathname);
  return NextResponse.redirect(url);
});

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtected = protectedRoutes.some(route => pathname === route || pathname.startsWith(route + '/'));
  if (!isProtected) return NextResponse.next();

  const response = await requireSession(request, { params: Promise.resolve({}) });
  // An in-flight navigation must never restore a session after sign-out.
  if (response instanceof Response) response.headers.delete('Set-Cookie');
  return response;
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'] };
