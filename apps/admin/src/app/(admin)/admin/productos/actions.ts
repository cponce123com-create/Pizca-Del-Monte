'use server';

import { prisma } from '@pizca/database';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/require-admin';

const productFields = z.object({
  sku: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(180),
  slug: z.string().trim().max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(10000),
  categoryId: z.string().trim().max(100).optional().or(z.literal('')),
  imageUrl: z.string().trim().max(2048).optional().or(z.literal('')).refine((value) => !value || /^https?:\/\//i.test(value)),
  basePrice: z.string().trim().regex(/^\d{1,10}(?:\.\d{1,2})?$/),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK', 'DISCONTINUED']),
});

export async function saveProduct(id: string | null, form: FormData) {
  const admin = await requireAdmin();
  const parsed = productFields.safeParse(Object.fromEntries(form));
  const target = id ? '/admin/productos/' + encodeURIComponent(id) : '/admin/productos';
  if (!parsed.success) redirect(target + '?error=invalid');
  if (parsed.data.categoryId && !(await prisma.category.findUnique({ where: { id: parsed.data.categoryId }, select: { id: true } }))) {
    redirect(target + '?error=invalid');
  }

  try {
    await prisma.$transaction(async (tx) => {
      const { categoryId, imageUrl, ...fields } = parsed.data;
      const product = id
        ? await tx.product.update({ where: { id }, data: fields })
        : await tx.product.create({ data: { ...fields, metaKeywords: [], inventory: { create: {} } } });
      if (categoryId) {
        await tx.productCategory.deleteMany({ where: { productId: product.id, categoryId: { not: categoryId } } });
        await tx.productCategory.upsert({ where: { productId_categoryId: { productId: product.id, categoryId } }, create: { productId: product.id, categoryId, isPrimary: true }, update: { isPrimary: true } });
      } else {
        await tx.productCategory.deleteMany({ where: { productId: product.id } });
      }
      if (imageUrl) {
        const currentPrimary = await tx.productMedia.findFirst({ where: { productId: product.id, isPrimary: true } });
        if (currentPrimary) await tx.productMedia.update({ where: { id: currentPrimary.id }, data: { url: imageUrl, type: 'image', alt: product.name } });
        else await tx.productMedia.create({ data: { productId: product.id, url: imageUrl, type: 'image', alt: product.name, isPrimary: true } });
      }
      await tx.auditLog.create({
        data: {
          userId: admin.id,
          action: id ? 'UPDATE' : 'CREATE',
          entityType: 'Product',
          entityId: product.id,
          newData: parsed.data,
        },
      });
    });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      redirect(target + '?error=duplicate');
    }
    throw error;
  }

  revalidatePath('/admin/productos');
  redirect('/admin/productos?saved=1');
}
