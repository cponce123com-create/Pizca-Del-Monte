import { isDemoMode } from '@/lib/demo-mode';

export function isStoreCheckoutTestMode() {
  return process.env.STORE_CHECKOUT_TEST_MODE === 'true' && !isDemoMode();
}

/** Commercial checkout requires a separate opt-in outside test and demo modes. */
export function areSalesEnabled() {
  return process.env.STORE_SALES_ENABLED === 'true' && !isDemoMode() && !isStoreCheckoutTestMode();
}

export function isOnlinePaymentCheckoutEnabled() {
  return process.env.STORE_ONLINE_PAYMENT_ENABLED === 'true' && areSalesEnabled();
}
