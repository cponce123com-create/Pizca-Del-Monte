'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { demoProducts } from '@/lib/demo-products';
import { DemoProductImage } from '@/components/products/demo-product-image';

type Favorite = {
  id: string;
  slug: string;
  name: string;
  formattedPrice: string;
  categories: { name: string }[];
  primaryImage: { url: string } | null;
};

export function FavoritesClient({ demo }: { demo: boolean }) {
  const [products, setProducts] = useState<Favorite[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const stored: unknown = JSON.parse(localStorage.getItem('pizca-favorites') || '[]');
      const ids = Array.isArray(stored)
        ? [...new Set(stored.filter((id): id is string => typeof id === 'string' && (demo || /^c[^\s-]{8,}$/i.test(id))))]
        : [];
      if (demo || ids.length === 0) {
        setProducts(demo ? demoProducts.filter(product => ids.includes(product.id)) : []);
        return;
      }

      const favorites: Favorite[] = [];
      for (let offset = 0; offset < ids.length; offset += 100) {
        const params = new URLSearchParams({ limit: '100' });
        for (const id of ids.slice(offset, offset + 100)) params.append('id', id);
        const response = await fetch('/api/products?' + params, { signal: controller.signal });
        if (!response.ok) throw new Error('No se pudieron cargar los favoritos.');
        const data: { products: Favorite[] } = await response.json();
        favorites.push(...data.products);
      }

      if (!controller.signal.aborted) setProducts(favorites);
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [demo]);

  function remove(id: string) {
    const stored: unknown = JSON.parse(localStorage.getItem('pizca-favorites') || '[]');
    if (Array.isArray(stored)) localStorage.setItem('pizca-favorites', JSON.stringify(stored.filter(value => value !== id)));
    setProducts(current => current?.filter(product => product.id !== id) ?? []);
  }

  return (
    <div className="container py-12">
      <h1 className="font-heading text-3xl font-semibold">Mis favoritos</h1>
      <p className="mt-3 text-muted-foreground">Tus favoritos se guardan en este navegador.</p>
      {failed && <p className="mt-8" role="alert">No se pudieron cargar los favoritos. Vuelve a intentar.</p>}
      {!failed && products === null && <p className="mt-8" role="status">Cargando favoritos…</p>}
      {products?.length === 0 && <p className="mt-8">Aún no tienes productos guardados. <Link className="underline" href="/tienda">Explorar tienda</Link></p>}
      {products && products.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map(product => (
            <article key={product.id} className="overflow-hidden rounded-xl border">
              <Link href={`/producto/${product.slug}`}>
                <div className="aspect-square bg-muted">
                  <DemoProductImage name={product.name} category={product.categories[0]?.name ?? ''} src={product.primaryImage?.url} />
                </div>
                <div className="p-4"><h2 className="font-semibold">{product.name}</h2><p className="mt-2">{product.formattedPrice}</p></div>
              </Link>
              <button type="button" onClick={() => remove(product.id)} className="px-4 pb-4 text-sm underline">Quitar de favoritos</button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
