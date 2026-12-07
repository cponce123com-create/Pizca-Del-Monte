'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { DemoCartItem } from '@/lib/demo-cart';
import { getWhatsAppCheckoutLink } from '@/lib/whatsapp-checkout';

type Props =
  | { number: string; cartId: string; demoItems?: never; test?: boolean }
  | { number: string | null; cartId?: never; demoItems: DemoCartItem[]; test?: never };

export function WhatsAppCheckout({ number, cartId, demoItems, test = false }: Props) {
  const [prepared, setPrepared] = useState<{ file: File; reference: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const demo = Boolean(demoItems);

  async function prepare() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/checkout/whatsapp', {
        method: 'POST',
        headers: demoItems ? { 'Content-Type': 'application/json' } : { 'x-cart-id': cartId! },
        body: demoItems ? JSON.stringify({ items: demoItems }) : undefined,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error ?? 'No se pudo preparar el PDF.');
      }
      const reference = response.headers.get('x-order-reference');
      if (!reference || !response.headers.get('content-type')?.startsWith('application/pdf')) {
        throw new Error('No se pudo preparar el PDF.');
      }
      const file = new File([await response.blob()], `Pedido-${reference}.pdf`, { type: 'application/pdf' });
      setPrepared({ file, reference });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo preparar el PDF.');
    } finally {
      setPending(false);
    }
  }

  async function share() {
    if (!prepared) return;
    setError('');
    try {
      await navigator.share({ files: [prepared.file] });
    } catch (cause) {
      if (!(cause instanceof DOMException && cause.name === 'AbortError')) {
        setError('Descarga el PDF y adjúntalo en el chat de la tienda.');
      }
    }
  }

  function download() {
    if (!prepared) return;
    const url = URL.createObjectURL(prepared.file);
    const link = document.createElement('a');
    link.href = url;
    link.download = prepared.file.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  const canShare = Boolean(prepared && typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' && navigator.canShare?.({ files: [prepared.file] }));

  return (
    <div className="space-y-3">
      {prepared ? (
        <>
          <p className="text-sm font-medium" role="status">PDF listo · {prepared.reference}</p>
          {number && (
            <p className="text-sm text-muted-foreground">
              {canShare
                ? `Para enviarlo desde tu dispositivo, comparte el PDF y elige el chat +${number} en WhatsApp.`
                : 'Descarga el PDF, abre el chat y adjúntalo para enviarlo.'}
            </p>
          )}
          {canShare && number && <Button className="w-full" onClick={share}>Compartir PDF</Button>}
          {number && (
            <Button className="w-full" variant={canShare ? 'outline' : 'primary'} asChild>
              <a href={getWhatsAppCheckoutLink(number, prepared.reference, demo, test)} target="_blank" rel="noopener noreferrer">
                Abrir chat de la tienda
              </a>
            </Button>
          )}
          <Button className="w-full" variant={number ? 'outline' : 'primary'} onClick={download}>Descargar PDF</Button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {demo ? 'Genera un PDF con los productos y precios de muestra.' : test ? 'Prueba el PDF y WhatsApp con los productos del carrito. Esta prueba no genera pedidos, cobros ni despachos.' : 'Prepara tu pedido y coordina el pago y la entrega con la tienda en WhatsApp.'}
          </p>
          <Button className="w-full" size="lg" disabled={pending} onClick={prepare}>
            {pending ? 'Preparando PDF…' : demo ? 'Generar PDF de prueba' : test ? 'Generar pedido de prueba' : 'Pagar por WhatsApp'}
          </Button>
        </>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}
