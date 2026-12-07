const labels: Record<string, string> = {
  PENDING_PAYMENT: 'Pendiente de pago', PAYMENT_CONFIRMED: 'Pago confirmado', PROCESSING: 'En preparación',
  READY_TO_SHIP: 'Listo para envío', SHIPPED: 'Enviado', DELIVERED: 'Entregado', CANCELLED: 'Cancelado',
  REFUNDED: 'Reembolsado', PARTIALLY_REFUNDED: 'Reembolso parcial',
};
const colors: Record<string, string> = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-800', PAYMENT_CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-indigo-100 text-indigo-800', READY_TO_SHIP: 'bg-violet-100 text-violet-800',
  SHIPPED: 'bg-sky-100 text-sky-800', DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800', REFUNDED: 'bg-gray-100 text-gray-800',
  PARTIALLY_REFUNDED: 'bg-orange-100 text-orange-800',
};

export function OrderStatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${colors[status] ?? 'bg-gray-100 text-gray-800'}`}>
    {labels[status] ?? status.replaceAll('_', ' ').toLocaleLowerCase('es')}
  </span>;
}
