import { Decimal } from 'decimal.js';

export function formatPEN(amount: Decimal | number | string): string {
  const value = amount instanceof Decimal ? amount.toNumber() : Number(amount);
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 2 }).format(value);
}
