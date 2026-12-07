import { isDemoMode } from '@/lib/demo-mode';

/** Sales require an explicit opt-in and must never run while demo mode is active. */
export function areSalesEnabled() {
  return process.env.STORE_SALES_ENABLED === 'true' && !isDemoMode();
}

export function isOnlinePaymentCheckoutEnabled() {
  return process.env.STORE_ONLINE_PAYMENT_ENABLED === 'true' && areSalesEnabled();
}
