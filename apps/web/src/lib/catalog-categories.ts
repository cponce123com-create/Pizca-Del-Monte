import { cache } from 'react';
import { prisma } from '@pizca/database';
import { demoProducts } from '@/lib/demo-products';
import { isDemoMode } from '@/lib/demo-mode';

export const getCatalogCategories = cache(async () => {
  if (isDemoMode()) {
    const categories = new Map<string, {
      slug: string;
      name: string;
      description: string | null;
      image: string | null;
      count: number;
    }>();
    for (const product of demoProducts) {
      for (const category of product.categories) {
        const existing = categories.get(category.slug);
        if (existing) existing.count += 1;
        else categories.set(category.slug, {
          slug: category.slug,
          name: category.name,
          description: null,
          image: product.primaryImage?.url ?? null,
          count: 1,
        });
      }
    }
    return Array.from(categories.values());
  }

  const activeProduct = { product: { status: 'ACTIVE' as const } };
  const rows = await prisma.category.findMany({
    where: { isActive: true, showInMenu: true, products: { some: activeProduct } },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: {
      slug: true,
      name: true,
      description: true,
      image: true,
      _count: { select: { products: { where: activeProduct } } },
      products: {
        where: activeProduct,
        orderBy: { product: { name: 'asc' } },
        take: 1,
        select: {
          product: { select: { media: {
            where: { type: 'image' },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
            take: 1,
            select: { url: true },
          } } },
        },
      },
    },
  });

  return rows.map(({ slug, name, description, image, _count, products }) => ({
    slug, name, description, count: _count.products,
    image: image ?? products[0]?.product.media[0]?.url ?? null,
  }));
});

export type CatalogCategory = Awaited<ReturnType<typeof getCatalogCategories>>[number];
