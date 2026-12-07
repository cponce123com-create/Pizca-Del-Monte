const { configureAdminAuthOrigin } = require('../src/lib/auth/origin');

test('usa el dominio real de Render cuando NEXTAUTH_URL contiene un nombre antiguo', () => {
  const env = { RENDER_EXTERNAL_URL: 'https://admin-actual.onrender.com', NEXTAUTH_URL: 'https://admin-antiguo.onrender.com' };
  configureAdminAuthOrigin(env);
  expect(env.AUTH_URL).toBe('https://admin-actual.onrender.com');
});

test.each(['https://0.0.0.0:10000', 'https://[::]:10000', 'dominio inválido'])(
  'descarta una URL de autenticación inutilizable (%s)',
  AUTH_URL => {
    const env = { AUTH_URL, RENDER_EXTERNAL_URL: 'https://admin-actual.onrender.com' };
    configureAdminAuthOrigin(env);
    expect(env.AUTH_URL).toBe('https://admin-actual.onrender.com');
  },
);

test('respeta un dominio personalizado explícito y conserva el origen de desarrollo', () => {
  const custom = { AUTH_URL: 'https://admin.example.com/', RENDER_EXTERNAL_URL: 'https://admin-actual.onrender.com' };
  const local = { NEXTAUTH_URL: 'http://localhost:3001' };
  configureAdminAuthOrigin(custom);
  configureAdminAuthOrigin(local);
  expect(custom.AUTH_URL).toBe('https://admin.example.com');
  expect(local.AUTH_URL).toBe('http://localhost:3001');
});
