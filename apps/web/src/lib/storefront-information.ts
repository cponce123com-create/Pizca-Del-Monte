import { cache } from 'react';
import { prisma } from '@pizca/database';
import type { StorePageContent } from '@/lib/demo-store-content';
import { getStoreWhatsAppNumber } from '@/lib/whatsapp-checkout';

const information: Record<string, string> = {
  'nuestra-historia': 'Pizca del Monte reúne especias, ajíes, sales, aceites y mezclas para la cocina peruana.',
  'preguntas-frecuentes': 'En cada ficha encontrarás el precio, las presentaciones y la disponibilidad. Los paquetes incluyen su lista de productos.',
  'envios-y-cobertura': 'La cobertura, el costo y el plazo de entrega se coordinan por WhatsApp.',
  'medios-de-pago': 'Pizca del Monte coordina el pago por WhatsApp. El PDF del carrito detalla los artículos y el subtotal.',
};

const getPublishedPage = cache((slug: string) => prisma.page.findFirst({
  where: { slug, status: 'PUBLISHED' },
  select: { title: true, excerpt: true, content: true },
}));

export async function getStorefrontInformation(slug: string, title?: string): Promise<StorePageContent | undefined> {
  const page = await getPublishedPage(slug);
  if (page) return {
    title: page.title,
    intro: page.excerpt ?? '',
    sections: [{ heading: page.title, text: page.content }],
  };
  if (!title) return;

  const number = getStoreWhatsAppNumber();
  const contact = number ? { label: 'Abrir WhatsApp de la tienda', href: `https://wa.me/${number}` } : undefined;

  return {
    title,
    intro: slug === 'contacto'
      ? 'Escríbenos para consultar sobre productos, presentaciones y paquetes.'
      : information[slug] ?? 'La tienda aún no ha publicado esta información.',
    sections: [],
    cta: contact,
  };
}
