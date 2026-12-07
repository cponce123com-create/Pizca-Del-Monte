import { areSalesEnabled } from '@/lib/sales-mode';

const original = process.env;

beforeEach(() => {
  process.env = { ...original };
  delete process.env.DATABASE_URL;
  delete process.env.DEMO_MODE;
  delete process.env.STORE_SALES_ENABLED;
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
