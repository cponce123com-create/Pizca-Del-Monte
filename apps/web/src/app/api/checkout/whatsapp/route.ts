import { randomUUID } from 'node:crypto';
import { Decimal } from 'decimal.js';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@pizca/database';
import { auth } from '@/lib/auth/config';
import { CART_COOKIE } from '@/lib/cart-session';
import { isDemoMode } from '@/lib/demo-mode';
import { isStoreCheckoutTestMode } from '@/lib/sales-mode';
import { demoProducts } from '@/lib/demo-products';
import { createOrderRequestPdf } from '@/lib/order-request-pdf';
import { isWhatsAppCheckoutEnabled } from '@/lib/whatsapp-checkout';

export const runtime = 'nodejs';

const headers = { 'Cache-Control': 'no-store' };
const demoRequest = z.object({
  items: z.array(z.object({ slug: z.string().max(160), quantity: z.number().int().min(1).max(99) }))
    .min(1).max(demoProducts.length),
});

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

async function pdfResponse(lines: Parameters<typeof createOrderRequestPdf>[0]['lines'], demo: boolean, test = false) {
  const reference = `${demo ? 'DEMO' : test ? 'PRUEBA' : 'PDM'}-${randomUUID().slice(0, 12).toUpperCase()}`;
  const pdf = await createOrderRequestPdf({ reference, date: new Date(), demo, test, lines });
  return new NextResponse(Uint8Array.from(pdf), {
    headers: {
      ...headers,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Pedido-${reference}.pdf"`,
      'X-Order-Reference': reference,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    if (isDemoMode()) {
      const body = await request.text();
      if (body.length > 16_384) return error('El carrito es demasiado grande.', 413);
      let input: unknown;
      try {
        input = JSON.parse(body);
      } catch {
        return error('No se pudo leer el carrito.', 400);
      }
      const parsed = demoRequest.safeParse(input);
      if (!parsed.success) return error('Revisa los productos y cantidades del carrito.', 400);

      const quantities = new Map(parsed.data.items.map(item => [item.slug, item.quantity]));
      const lines = demoProducts.flatMap(product => {
        const quantity = quantities.get(product.slug);
        return quantity ? [{ name: product.name, quantity, unitPrice: new Decimal(product.basePrice) }] : [];
      });
      if (lines.length !== parsed.data.items.length) return error('Revisa los productos del carrito.', 400);
      return await pdfResponse(lines, true);
    }

    if (!isWhatsAppCheckoutEnabled()) return error('Los pedidos por WhatsApp aún no están disponibles.', 503);

    const session = await auth();
    const userId = session?.user?.id;
    const guestCartId = request.headers.get('x-cart-id') ?? request.cookies.get(CART_COOKIE)?.value;
    if (!userId && !guestCartId) return error('Tu carrito está vacío.', 400);

    const cart = await prisma.cart.findFirst({
      where: userId ? { userId } : { id: guestCartId!, userId: null },
      select: {
        items: {
          take: 101,
          select: {
            quantity: true,
            product: { select: { name: true, status: true } },
            variant: { select: { name: true, price: true, trackInventory: true, inventory: { select: { availableQty: true } } } },
          },
        },
      },
    });
    if (!cart?.items.length) return error('Tu carrito está vacío.', 400);
    if (cart.items.length > 100) return error('El carrito admite hasta 100 líneas por solicitud.', 413);

    const lines = [];
    for (const { quantity, product, variant } of cart.items) {
      if (!variant || product.status !== 'ACTIVE' || (variant.trackInventory && (variant.inventory?.availableQty ?? 0) < quantity)) {
        return error(`Revisa la disponibilidad de ${product.name} en tu carrito.`, 409);
      }
      lines.push({ name: variant.name || product.name, quantity, unitPrice: new Decimal(variant.price.toString()) });
    }
    return await pdfResponse(lines, false, isStoreCheckoutTestMode());
  } catch (cause) {
    console.error('No se pudo generar el PDF de WhatsApp', cause);
    return error('No se pudo preparar el PDF. Inténtalo otra vez.', 500);
  }
}
