import { NextRequest } from 'next/server';
import { prisma } from '@pizca/database';
import { auth } from '@/lib/auth/config';
import { demoProducts } from '@/lib/demo-products';
import { createOrderRequestPdf } from '@/lib/order-request-pdf';
import { POST } from '@/app/api/checkout/whatsapp/route';

jest.mock('@/lib/order-request-pdf', () => ({ createOrderRequestPdf: jest.fn() }));

const renderPdf = jest.mocked(createOrderRequestPdf);
const findCart = jest.mocked(prisma.cart.findFirst);
const authenticate = jest.mocked(auth);
const originalEnv = process.env;

function post(body?: unknown, headers?: HeadersInit) {
  return new NextRequest('http://localhost/api/checkout/whatsapp', {
    method: 'POST',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

beforeEach(() => {
  process.env = { ...originalEnv, STORE_WHATSAPP_NUMBER: '51900000000', STORE_CHECKOUT_TEST_MODE: 'false', STORE_ONLINE_PAYMENT_ENABLED: 'false' };
  jest.clearAllMocks();
  renderPdf.mockResolvedValue(Buffer.from('%PDF-1.3'));
});

afterEach(() => { process.env = originalEnv; });

test('genera un PDF demo con precios del catálogo y sin consultar la base', async () => {
  process.env.DEMO_MODE = 'true';
  const product = demoProducts[0];
  const response = await POST(post({ items: [{ slug: product.slug, quantity: 2, unitPrice: 1 }] }));

  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toBe('application/pdf');
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(response.headers.get('x-order-reference')).toMatch(/^DEMO-/);
  const [request] = renderPdf.mock.calls[0];
  expect(request.demo).toBe(true);
  expect(request.lines[0].unitPrice.toNumber()).toBe(product.basePrice);
  expect(findCart).not.toHaveBeenCalled();
});

test('rechaza productos de demostración duplicados', async () => {
  process.env.DEMO_MODE = 'true';
  const line = { slug: demoProducts[0].slug, quantity: 2 };
  const response = await POST(post({ items: [line, line] }));

  expect(response.status).toBe(400);
  expect(renderPdf).not.toHaveBeenCalled();
});

test('genera una solicitud real con el carrito invitado y precios consultados en servidor', async () => {
  (authenticate as jest.Mock).mockResolvedValue(null);
  (findCart as jest.Mock).mockResolvedValue({
    items: [{
      quantity: 3,
      product: { name: 'Comino', status: 'ACTIVE' },
      variant: { name: 'Comino 50 g', price: '8.90', trackInventory: true, inventory: { availableQty: 3 } },
    }],
  });
  const response = await POST(post(undefined, { cookie: 'pizca-cart=carrito-invitado' }));

  expect(response.status).toBe(200);
  expect(response.headers.get('x-order-reference')).toMatch(/^PDM-/);
  expect(findCart).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'carrito-invitado', userId: null } }));
  const [request] = renderPdf.mock.calls[0];
  expect(request.demo).toBe(false);
  expect(request.lines[0]).toMatchObject({ name: 'Comino 50 g', quantity: 3 });
  expect(request.lines[0].unitPrice.toNumber()).toBe(8.9);
});

test('mantiene cerradas las solicitudes reales con ventas desactivadas', async () => {
  process.env.STORE_SALES_ENABLED = 'false';
  const response = await POST(post());

  expect(response.status).toBe(503);
  expect(findCart).not.toHaveBeenCalled();
});

test('prepara una prueba con el carrito real y mantiene las ventas cerradas', async () => {
  process.env.STORE_SALES_ENABLED = 'false';
  process.env.STORE_CHECKOUT_TEST_MODE = 'true';
  (authenticate as jest.Mock).mockResolvedValue(null);
  (findCart as jest.Mock).mockResolvedValue({
    items: [{
      quantity: 2,
      product: { name: 'Pimienta', status: 'ACTIVE' },
      variant: { name: 'Pimienta 50 g', price: '10.50', trackInventory: true, inventory: { availableQty: 10 } },
    }],
  });
  const response = await POST(post(undefined, { cookie: 'pizca-cart=carrito-de-prueba' }));

  expect(response.status).toBe(200);
  expect(response.headers.get('x-order-reference')).toMatch(/^PRUEBA-/);
  const [request] = renderPdf.mock.calls[0];
  expect(request).toMatchObject({ demo: false, test: true, lines: [{ name: 'Pimienta 50 g', quantity: 2 }] });
  expect(request.lines[0].unitPrice.toNumber()).toBe(10.5);
});
