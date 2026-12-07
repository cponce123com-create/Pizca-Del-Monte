import { redirect } from 'next/navigation';
import { isDemoMode } from '@/lib/demo-mode';

const oldCategorySlugs: Record<string, string> = {
  especias: 'especias-de-cocina',
  'sales-gourmet': 'sales-y-sazonadores',
  'aceites-vinagres': 'aceites-y-vinagres',
  'mezclas-salsas': 'mezclas-para-cocinar',
  'packs-gourmet': 'paquetes-gourmet',
};

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect('/tienda');
  const category = !isDemoMode() && Object.hasOwn(oldCategorySlugs, slug) ? oldCategorySlugs[slug] : slug;
  redirect(`/tienda?category=${category}`);
}
