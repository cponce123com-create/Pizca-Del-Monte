'use server';

import { prisma } from '@pizca/database';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/require-admin';

const schema = z.object({
  name: z.string().trim().min(2).max(180),
  sku: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(10000),
  basePrice: z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/),
  status: z.enum(['DRAFT', 'ACTIVE']),
  components: z.string().max(5000),
});

export async function createBundle(form: FormData) {
  const admin = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect('/admin/paquetes?error=invalid');
  const lines = parsed.data.components.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const componentLines = lines.map(line => {
    const match = line.match(/^([A-Za-z0-9_-]{2,80})\s*:\s*(\d{1,4})$/);
    return match ? { sku: match[1], quantity: Number(match[2]) } : null;
  });
  if (componentLines.length < 2 || componentLines.some(line => !line || line.quantity < 1)) {
    redirect('/admin/paquetes?error=components');
  }
  const components = componentLines as { sku: string; quantity: number }[];
  if (new Set(components.map(item => item.sku.toLowerCase())).size !== components.length) {
    redirect('/admin/paquetes?error=duplicate');
  }

  try {
    await prisma.$transaction(async tx => {
      const products = await tx.product.findMany({
        where: { sku: { in: components.map(item => item.sku), mode: 'insensitive' }, type: { not: 'BUNDLE' } },
        select: { id: true, sku: true },
      });
      const bySku = new Map(products.map(product => [product.sku.toLowerCase(), product]));
      if (components.some(item => !bySku.has(item.sku.toLowerCase()))) throw new Error('component-sku');

      const bundle = await tx.product.create({
        data: {
          name: parsed.data.name,
          sku: parsed.data.sku,
          slug: parsed.data.slug,
          description: parsed.data.description || null,
          basePrice: parsed.data.basePrice,
          type: 'BUNDLE',
          status: parsed.data.status,
          publishedAt: parsed.data.status === 'ACTIVE' ? new Date() : null,
          trackInventory: false,
          metaKeywords: [],
          bundles: { create: components.map((item, sortOrder) => ({
            componentId: bySku.get(item.sku.toLowerCase())!.id,
            quantity: item.quantity,
            sortOrder,
          })) },
        },
      });
      await tx.auditLog.create({
        data: {
          userId: admin.id,
          action: 'CREATE',
          entityType: 'ProductBundle',
          entityId: bundle.id,
          newData: { sku: bundle.sku, components },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'component-sku') redirect('/admin/paquetes?error=component-sku');
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      redirect('/admin/paquetes?error=duplicate-product');
    }
    throw error;
  }
  revalidatePath('/admin/paquetes');
  revalidatePath('/admin/productos');
  redirect('/admin/paquetes?saved=1');
}
