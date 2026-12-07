import { areSalesEnabled, isOnlinePaymentCheckoutEnabled, isStoreCheckoutTestMode } from '@/lib/sales-mode';

const original = process.env;

beforeEach(() => {
  process.env = { ...original };
  delete process.env.DATABASE_URL;
  delete process.env.DEMO_MODE;
  delete process.env.STORE_SALES_ENABLED;
  delete process.env.STORE_CHECKOUT_TEST_MODE;
});

afterAll(() => { process.env = original; });

test('las ventas quedan cerradas por defecto y durante la demo', () => {
  process.env.STORE_SALES_ENABLED = 'true';
  expect(areSalesEnabled()).toBe(false);
  process.env.DATABASE_URL = 'postgresql://example';
  process.env.DEMO_MODE = 'true';
  expect(areSalesEnabled()).toBe(false);
});

test('las ventas solo abren con base configurada y opt-in explícito', () => {
  process.env.DATABASE_URL = 'postgresql://example';
  process.env.DEMO_MODE = 'false';
  expect(areSalesEnabled()).toBe(false);
  process.env.STORE_SALES_ENABLED = 'true';
  expect(areSalesEnabled()).toBe(true);
});

test('las pruebas tienen prioridad sobre las ventas, incluso con ambos indicadores activos', () => {
  process.env.DATABASE_URL = 'postgresql://example';
  process.env.STORE_CHECKOUT_TEST_MODE = 'true';
  process.env.STORE_SALES_ENABLED = 'true';
  process.env.STORE_ONLINE_PAYMENT_ENABLED = 'true';

  expect(isStoreCheckoutTestMode()).toBe(true);
  expect(areSalesEnabled()).toBe(false);
  expect(isOnlinePaymentCheckoutEnabled()).toBe(false);
});
