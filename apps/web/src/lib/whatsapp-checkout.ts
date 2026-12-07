import { areSalesEnabled } from '@/lib/sales-mode';

export function getStoreWhatsAppNumber(): string | null {
  const number = process.env.STORE_WHATSAPP_NUMBER?.trim();
  return number && /^[1-9][0-9]{7,14}$/.test(number) ? number : null;
}

export function isWhatsAppCheckoutEnabled() {
  return areSalesEnabled() && getStoreWhatsAppNumber() !== null;
}

export function getWhatsAppCheckoutLink(number: string, reference: string, demo: boolean) {
  const message = demo
    ? `Hola, estoy probando el carrito de Pizca del Monte. Adjunto el PDF de demostración con referencia ${reference}.`
    : `Hola, Pizca del Monte. Quisiera coordinar el pago y la entrega de mi pedido ${reference}. Adjunto el PDF con el detalle.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
