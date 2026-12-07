import { createElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { WhatsAppCheckout } from '@/app/(app)/carrito/WhatsAppCheckout';

const exampleNumber = '51900000000';
const reference = 'PDM-TEST';
const pdf = new Blob(['%PDF-1.3'], { type: 'application/pdf' });
const originalFetch = Object.getOwnPropertyDescriptor(globalThis, 'fetch');
const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');
const originalCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare');

beforeEach(() => {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: true,
    headers: new Headers({ 'content-type': 'application/pdf', 'x-order-reference': reference }),
    blob: async () => pdf,
  } as Response);
});

afterEach(() => {
  if (originalFetch) Object.defineProperty(globalThis, 'fetch', originalFetch);
  else Reflect.deleteProperty(globalThis, 'fetch');
  if (originalShare) Object.defineProperty(navigator, 'share', originalShare);
  else Reflect.deleteProperty(navigator, 'share');
  if (originalCanShare) Object.defineProperty(navigator, 'canShare', originalCanShare);
  else Reflect.deleteProperty(navigator, 'canShare');
});

test('presenta el chat de la tienda y la descarga cuando el dispositivo no comparte archivos', async () => {
  render(createElement(WhatsAppCheckout, { number: exampleNumber, cartId: 'carrito' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pagar por WhatsApp' }));

  const chat = await screen.findByRole('link', { name: 'Abrir chat de la tienda' });
  const url = new URL(chat.getAttribute('href')!);
  expect(url.origin).toBe('https://wa.me');
  expect(url.pathname).toBe('/' + exampleNumber);
  expect(url.searchParams.get('text')).toContain(reference);
  expect(screen.getByRole('button', { name: 'Descargar PDF' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Compartir PDF' })).not.toBeInTheDocument();
});

test('entrega un File PDF al selector nativo de compartir', async () => {
  const share = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'share', { configurable: true, value: share });
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
  render(createElement(WhatsAppCheckout, { number: exampleNumber, cartId: 'carrito' }));
  fireEvent.click(screen.getByRole('button', { name: 'Pagar por WhatsApp' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Compartir PDF' }));

  expect(share).toHaveBeenCalledWith({
    files: [expect.objectContaining({ name: `Pedido-${reference}.pdf`, type: 'application/pdf', size: pdf.size })],
  });
});

test('marca el mensaje de WhatsApp como prueba y no solicita un pago', async () => {
  render(createElement(WhatsAppCheckout, { number: exampleNumber, cartId: 'carrito', test: true }));
  fireEvent.click(screen.getByRole('button', { name: 'Generar pedido de prueba' }));

  const chat = await screen.findByRole('link', { name: 'Abrir chat de la tienda' });
  const url = new URL(chat.getAttribute('href')!);
  expect(url.searchParams.get('text')).toMatch(/^PRUEBA .*no se requiere pago/);
});
