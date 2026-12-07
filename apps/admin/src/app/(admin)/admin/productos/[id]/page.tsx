import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@pizca/database';
import { requireAdmin } from '@/lib/auth/require-admin';
import { ProductForm } from '../product-form';

export default async function EditProductPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { categories: { include: { category: true } }, media: { where: { isPrimary: true }, take: 1 } } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return <section className="grid gap-5">
    <Link href="/admin/productos" className="underline">Volver a productos</Link>
    <h1 className="text-3xl font-bold">Editar producto</h1>
    <ProductForm product={{ ...product, categoryId: product.categories[0]?.categoryId, imageUrl: product.media[0]?.url }} categories={categories} error={error} />
  </section>;
}
