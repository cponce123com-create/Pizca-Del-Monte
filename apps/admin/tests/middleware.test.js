jest.mock('next/server', () => ({
  NextResponse: class extends Response {
    static next() { return new Response(null, { status: 200 }); }
    static redirect(url) { return new Response(null, { status: 307, headers: { Location: url.toString() } }); }
  },
}));

const { middleware } = require('../src/middleware');
const original = process.env;

beforeEach(() => {
  process.env = { ...original };
  delete process.env.DATABASE_URL;
  delete process.env.ADMIN_AUTH_SECRET;
  delete process.env.AUTH_SECRET;
  delete process.env.NEXTAUTH_SECRET;
  delete process.env.AUTH_URL;
  delete process.env.NEXTAUTH_URL;
  delete process.env.RENDER_EXTERNAL_URL;
  delete process.env.STOREFRONT_URL;
  process.env.ADMIN_DEMO_MODE = 'false';
});

afterEach(() => { process.env = original; });

test('mantiene cerrado el panel sin configuración de base de datos', () => {
  expect(middleware().status).toBe(503);
});

test('rechaza un secreto compartido entre tienda y administración', () => {
  process.env.DATABASE_URL = 'postgresql://localhost/test';
  process.env.AUTH_SECRET = process.env.ADMIN_AUTH_SECRET = 'a'.repeat(40);
  expect(middleware().status).toBe(503);
});

test('deja que el panel configurado procese el inicio de sesión', () => {
  process.env.DATABASE_URL = 'postgresql://localhost/test';
  process.env.ADMIN_AUTH_SECRET = 'a'.repeat(40);
  expect(middleware().status).toBe(200);
});

test('mantiene disponible la ruta de salud aunque el panel esté bloqueado', () => {
  const response = middleware({ nextUrl: { pathname: '/api/health' } });
  expect(response.status).toBe(200);
});

test('redirige el demo al login del navegador sin exponer el host de escucha', () => {
  process.env.ADMIN_DEMO_MODE = 'true';
  process.env.RENDER_EXTERNAL_URL = 'https://admin-actual.onrender.com';
  const response = middleware({
    url: 'https://0.0.0.0:10000/admin',
    nextUrl: { pathname: '/admin' },
  });
  expect(response.status).toBe(307);
  expect(response.headers.get('location')).toBe('https://admin-actual.onrender.com/login');
});

test.each(['/', '/tienda?orden=precio', '/producto/aji-amarillo'])(
  'abre %s en la tienda pública',
  (path) => {
    process.env.STOREFRONT_URL = 'https://tienda.onrender.com';
    const nextUrl = new URL(path, 'https://admin.onrender.com');
    const response = middleware({ method: 'GET', nextUrl });
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(`https://tienda.onrender.com${path}`);
  },
);

test.each([
  ['GET', '/admin/productos', 'https://tienda.onrender.com'],
  ['GET', '/login', 'https://tienda.onrender.com'],
  ['GET', '/api/auth/session', 'https://tienda.onrender.com'],
  ['POST', '/checkout', 'https://tienda.onrender.com'],
  ['GET', '/', 'https://admin.onrender.com'],
  ['GET', '/', 'http://tienda.onrender.com'],
])('mantiene %s %s en el servidor de administración con %s', (method, path, storefrontUrl) => {
  process.env.STOREFRONT_URL = storefrontUrl;
  process.env.RENDER_EXTERNAL_URL = 'https://admin.onrender.com';
  const nextUrl = new URL(path, 'http://0.0.0.0:10000');
  expect(middleware({ method, nextUrl }).status).toBe(503);
});
