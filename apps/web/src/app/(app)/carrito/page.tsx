import { Metadata } from 'next';
import { CartClient } from './CartClient';
import { DemoCart } from './DemoCart';
import { getStoreWhatsAppNumber, isWhatsAppCheckoutEnabled } from '@/lib/whatsapp-checkout';
import { isDemoMode } from '@/lib/demo-mode';
import { isStoreCheckoutTestMode } from '@/lib/sales-mode';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Carrito - Pizca del Monte',
  description: 'Revisa tu carrito de compras y procede al pago.',
};

export default function CartPage() {
  const number = getStoreWhatsAppNumber();
  return isDemoMode()
    ? <DemoCart whatsappNumber={number} />
    : <CartClient whatsappNumber={isWhatsAppCheckoutEnabled() ? number : null} testCheckout={isStoreCheckoutTestMode()} />;
}