const mockGet = jest.fn();
jest.mock('@/lib/auth/config', () => ({ handlers: { GET: mockGet, POST: jest.fn() } }));

jest.resetModules();
const { NextRequest } = require('next/server');
const { GET } = require('../src/app/api/auth/[...nextauth]/route');

test('una lectura de sesión conserva expiraciones y descarta la renovación de cookies', async () => {
  const response = new Response('{}', { headers: { 'Content-Type': 'application/json' } });
  response.headers.append('Set-Cookie', '__Secure-authjs.session-token.0=fresh; Path=/; Secure');
  response.headers.append('Set-Cookie', '__Secure-authjs.session-token.1=; Max-Age=0; Path=/; Secure');
  mockGet.mockResolvedValueOnce(response);

  const result = await GET(new NextRequest('https://tienda.example/api/auth/session'));
  expect(result.headers.getSetCookie()).toEqual(['__Secure-authjs.session-token.1=; Max-Age=0; Path=/; Secure']);
  expect(await result.json()).toEqual({});
});

test('conserva las cookies de las demás rutas de autenticación', async () => {
  const response = new Response('{}', { headers: { 'Set-Cookie': 'csrf=example; Path=/' } });
  mockGet.mockResolvedValueOnce(response);
  const result = await GET(new NextRequest('https://tienda.example/api/auth/csrf'));

  expect(result).toBe(response);
});
