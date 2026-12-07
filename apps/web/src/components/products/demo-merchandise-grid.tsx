'use client';

import Link from 'next/link';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { DemoProductImage } from '@/components/products/demo-product-image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { addDemoCartItem } from '@/lib/demo-cart';
import { demoProducts } from '@/lib/demo-products';
import { useToast } from '@/hooks/use-toast';

export function DemoMerchandiseGrid({ collection }: { collection: 'offers' | 'packs' }) {
  const { toast } = useToast();
  const products = demoProducts.filter(product => collection === 'offers'
    ? product.discountPercent > 0
    : product.categories.some(category => category.slug === 'packs-gourmet'));

  const addToCart = (name: string, slug: string) => {
    addDemoCartItem(slug, 1);
    toast({ title: 'Agregado al carrito de prueba', description: name });
  };

  return (
    <section className="mt-10" aria-labelledby="demo-products-title">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><Sparkles className="h-4 w-4" />Selección demo</p>
          <h2 id="demo-products-title" className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
            {collection === 'offers' ? 'Promociones de muestra' : 'Packs para explorar'}
          </h2>
        </div>
        <Link href="/tienda" className="hidden text-sm font-medium text-primary hover:underline sm:inline">Ver todo el catálogo →</Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map(product => (
          <article key={product.id} className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <Link href={`/producto/${product.slug}`} className="relative block aspect-square overflow-hidden bg-muted">
              <DemoProductImage name={product.name} category={product.categories[0]?.name ?? ''} src={product.primaryImage?.url} alt={product.primaryImage?.alt} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              {product.discountPercent > 0 && <Badge variant="destructive" className="absolute left-3 top-3">-{product.discountPercent}% demo</Badge>}
              {collection === 'packs' && <Badge className="absolute right-3 top-3">Pack gourmet</Badge>}
            </Link>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.categories[0]?.name}</p>
              <Link href={`/producto/${product.slug}`} className="mt-1 font-semibold hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{product.name}</Link>
              <p className="mt-2 line-clamp-4 flex-1 text-sm leading-6 text-muted-foreground">{product.shortDescription}</p>
              <div className="mt-4 flex flex-wrap items-baseline gap-2">
                <span className="font-heading text-lg font-semibold">{product.formattedPrice}</span>
                {product.formattedCompareAtPrice && <span className="text-sm text-muted-foreground line-through">{product.formattedCompareAtPrice}</span>}
                <span className="text-xs text-muted-foreground">referencial</span>
              </div>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link href={`/producto/${product.slug}`}>Ver ficha completa</Link>
              </Button>
              <Button className="mt-2 w-full" onClick={() => addToCart(product.name, product.slug)}>
                <ShoppingBag className="mr-2 h-4 w-4" />Agregar al carrito demo
              </Button>
            </div>
          </article>
        ))}
      </div>
      <Link href="/tienda" className="mt-6 inline-block text-sm font-medium text-primary hover:underline sm:hidden">Ver todo el catálogo →</Link>
    </section>
  );
}
