import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@pizca/database';
import MercadoPagoConfig, { Payment } from 'mercadopago';
import { isOnlinePaymentCheckoutEnabled } from '@/lib/sales-mode';

export const dynamic = 'force-dynamic';

/**
 * Webhook para notificaciones de Mercado Pago
 *
 * Eventos que maneja:
 * - payment.created
 * - payment.updated
 *
 * Estados de pago relevantes:
 * - approved: Pago aprobado
 * - pending: Pago pendiente
 * - rejected: Pago rechazado
 * - cancelled: Pago cancelado
 * - refunded: Pago reembolsado
 * - charged_back: Contracargo
 */

// Mapeo de estados de Mercado Pago a estados internos
const MERCADO_PAGO_STATUS_MAP: Record<string, { orderStatus: string; paymentStatus: string }> = {
  approved: { orderStatus: 'PAYMENT_CONFIRMED', paymentStatus: 'APPROVED' },
  pending: { orderStatus: 'PENDING_PAYMENT', paymentStatus: 'PENDING' },
  in_process: { orderStatus: 'PENDING_PAYMENT', paymentStatus: 'PENDING' },
  rejected: { orderStatus: 'ON_HOLD', paymentStatus: 'REJECTED' },
  cancelled: { orderStatus: 'CANCELLED', paymentStatus: 'CANCELLED' },
  refunded: { orderStatus: 'REFUNDED', paymentStatus: 'REFUNDED' },
  charged_back: { orderStatus: 'DISPUTED', paymentStatus: 'CHARGEBACK' },
};

async function verifyWebhookSignature(request: NextRequest, body: string): Promise<boolean> {
  const signature = request.headers.get('x-signature');
  const requestId = request.headers.get('x-request-id');
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

  if (!webhookSecret || !signature || !requestId) {
    // En desarrollo sin secret configurado, permitir (con advertencia)
    if (process.env.NODE_ENV !== 'production') {
      console.warn('Webhook secret no configurado, saltando verificación de firma');
      return true;
    }
    return false;
  }

  // Verificar firma HMAC-SHA256
  // Formato: ts=timestamp,v1=hash
  const parts = signature.split(',');
  let timestamp = '';
  let hash = '';

  for (const part of parts) {
    const [key, value] = part.split('=');
    if (key === 'ts') timestamp = value;
    if (key === 'v1') hash = value;
  }

  const manifest = `id:${requestId};request-id:${requestId};ts:${timestamp};`;
  const crypto = await import('node:crypto');
  const expectedHash = crypto.createHmac('sha256', webhookSecret).update(manifest).digest('hex');

  if (hash.length !== expectedHash.length) return false;
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(expectedHash));
}

async function handlePaymentNotification(paymentId: string) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error('MERCADOPAGO_ACCESS_TOKEN no configurado');
  }

  const client = new MercadoPagoConfig({ accessToken });
  const payment = new Payment(client);
  const mpPayment = await payment.get({ id: paymentId });

  // Buscar orden por external_reference (orderNumber)
  const orderNumber = mpPayment.external_reference;
  if (!orderNumber) {
    console.error('Payment sin external_reference:', paymentId);
    return { success: false, error: 'No external_reference' };
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      payments: true,
      items: {
        include: {
          product: { select: { trackInventory: true } },
          variant: { select: { trackInventory: true } },
        },
      },
    },
  });

  if (!order) {
    console.error('Orden no encontrada:', orderNumber);
    return { success: false, error: 'Order not found' };
  }

  const mpStatus = mpPayment.status;
  if (!mpStatus) return { success: false, error: 'Payment status missing' };
  const statusMap = MERCADO_PAGO_STATUS_MAP[mpStatus];

  if (!statusMap) {
    console.warn(`Estado de Mercado Pago no manejado: ${mpStatus}`);
    return { success: true, message: `Status ${mpStatus} not handled` };
  }

  const { orderStatus, paymentStatus } = statusMap;
  const orderPayment = order.payments.find(candidate => candidate.paymentMethod === 'MERCADO_PAGO');
  if (!orderPayment) return { success: false, error: 'Mercado Pago payment not found' };
  if (orderPayment.status === 'APPROVED' && orderPayment.providerPaymentId === mpPayment.id?.toString()) {
    return { success: true, message: 'Payment already processed' };
  }

  // Actualizar en transacción
  await prisma.$transaction(async (tx) => {
    // 1. Actualizar pago
    await tx.payment.update({
      where: { id: orderPayment.id },
      data: {
        status: paymentStatus as any,
        providerPaymentId: mpPayment.id?.toString(),
        paymentDetails: mpPayment as any,
        confirmedAt: mpStatus === 'approved' ? new Date(mpPayment.date_approved || new Date()) : null,
        failureReason: mpStatus === 'rejected' ? mpPayment.status_detail : null,
      },
    });

    // 2. Actualizar orden
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: orderStatus as any,
        paidAmount: mpStatus === 'approved' ? order.total : 0,
        balanceDue: mpStatus === 'approved' ? 0 : order.total,
      },
    });

    // 3. Crear historial de estado si cambió
    if (order.status !== orderStatus) {
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: orderStatus as any,
          reason: `Actualización desde Mercado Pago: ${mpStatus}`,
          metadata: { providerPaymentId: mpPayment.id?.toString(), providerStatus: mpStatus },
        },
      });
    }

    // 4. Si pago aprobado, actualizar envío y descontar inventario
    if (mpStatus === 'approved') {
      // Actualizar envío a READY_FOR_PICKUP o PROCESSING
      // El pedido pasa a preparación; los envíos siguen PENDING hasta generar etiqueta.

      // Descontar inventario de variantes
      for (const item of order.items) {
        if (item.variantId && item.variant?.trackInventory) {
          const changed = await tx.inventoryItem.updateMany({
            where: { variantId: item.variantId, availableQty: { gte: item.quantity } },
            data: { quantity: { decrement: item.quantity }, availableQty: { decrement: item.quantity } },
          });
          if (changed.count !== 1) throw new Error(`Stock insuficiente para variante ${item.variantId}`);
        } else if (!item.variantId && item.product.trackInventory) {
          // Producto sin variante
          const changed = await tx.inventoryItem.updateMany({
            where: { productId: item.productId, availableQty: { gte: item.quantity } },
            data: { quantity: { decrement: item.quantity }, availableQty: { decrement: item.quantity } },
          });
          if (changed.count !== 1) throw new Error(`Stock insuficiente para producto ${item.productId}`);
        }
      }

      // 5. Crear factura/boleta pendiente (NubeFact)
      // TODO: Integrar con NubeFact para generar documento
      console.log(`Pago aprobado para orden ${orderNumber}, listo para facturación`);
    }

    // 6. Si reembolsado, crear nota de crédito
    if (mpStatus === 'refunded') {
      console.log(`Reembolso detectado para orden ${orderNumber}, generar nota de crédito`);
      // TODO: Integrar con NubeFact para nota de crédito
    }
  });

  return { success: true, orderNumber, status: mpStatus };
}

export async function POST(request: NextRequest) {
  if (!isOnlinePaymentCheckoutEnabled()) {
    return NextResponse.json({ error: 'Las compras todavía no están habilitadas.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const body = await request.text();

    // Verificar firma del webhook
    const isValid = await verifyWebhookSignature(request, body);
    if (!isValid) {
      console.error('Firma de webhook inválida');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(body);

    // Mercado Pago envía notificaciones con estructura:
    // { action: 'payment.created', data: { id: '12345' }, type: 'payment' }
    const { action, data, type } = payload;

    if (type !== 'payment' || !data?.id) {
      console.log('Notificación no es de pago, ignorando:', type);
      return NextResponse.json({ received: true });
    }

    const paymentId = data.id.toString();
    console.log(`Procesando notificación de pago: ${action} - ${paymentId}`);

    const result = await handlePaymentNotification(paymentId);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    // Responder 200 para que Mercado Pago no reintente indefinidamente
    // pero loguear el error para investigación
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// GET para verificación manual / health check
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'Mercado Pago Webhook',
    timestamp: new Date().toISOString(),
  });
}
