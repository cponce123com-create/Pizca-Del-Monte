import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@pizca/database';
import { requireAdmin } from '@/lib/auth/require-admin';
import { ProductForm } from '../product-form';

const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

export default async function EditProductPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { categories: { include: { category: true } }, media: { where: { type: 'image' }, orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] } } }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  const photos = product.media.filter(({ url }) => /^https?:\/\//i.test(url));
  const regular = product.compareAtPrice?.gt(product.basePrice) ? product.compareAtPrice : null;

  return <section className="grid gap-5">
    <Link href="/admin/productos" className="underline">Volver a productos</Link>
    <h1 className="text-3xl font-bold">Editar producto</h1>
    {regular && <p className="text-sm">
      Precio normal <s className="mx-2">{money.format(regular.toNumber())}</s>
      Precio de oferta <strong className="ml-2">{money.format(product.basePrice.toNumber())}</strong>
    </p>}
    {photos.length > 0 && <section aria-label="Fotos del producto" className="grid max-w-4xl gap-4 sm:grid-cols-3">
      {photos.map(photo => <figure key={photo.id} className="overflow-hidden rounded-lg border">
        <Image unoptimized src={photo.url} alt={photo.alt || product.name} width={photo.width || 420} height={photo.height || 420} className="aspect-square w-full object-cover" />
        {photo.title && <figcaption className="p-2 text-sm text-muted-foreground">{photo.title}</figcaption>}
      </figure>)}
    </section>}
    <ProductForm product={{ ...product, categoryId: product.categories[0]?.categoryId, imageUrl: photos.find(photo => photo.isPrimary)?.url }} categories={categories} error={error} />
  </section>;
}
