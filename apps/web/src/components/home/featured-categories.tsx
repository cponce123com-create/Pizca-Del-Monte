'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ChevronRight, Leaf } from 'lucide-react';

import type { CatalogCategory } from '@/lib/catalog-categories';

export function FeaturedCategories({ categories }: { categories: CatalogCategory[] }) {
  return (
    <section className="py-20" aria-labelledby="categories-heading">
      <div className="container">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Una despensa con identidad</p>
            <h2 id="categories-heading" className="text-display-md font-heading font-medium tracking-tight">
              Explora por categoría
            </h2>
            <p className="text-muted-foreground mt-2">
              Encuentra exactamente lo que necesitas para tu cocina
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/tienda">
              Ver todas
              <ChevronRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoryCard({ category }: { category: CatalogCategory }) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="group relative aspect-square overflow-hidden rounded-xl bg-forest-800">
      <Link href={`/tienda/categoria/${category.slug}`} className="block h-full">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
        {category.image && !imageError ? (
          <Image
            unoptimized
            src={category.image}
            alt={category.name}
            fill
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 16.66vw"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Leaf className="h-16 w-16 text-white/50" />
          </div>
        )}
        <div className="relative z-20 flex h-full flex-col justify-end p-5 sm:p-6">
          <h3 className="text-heading-md font-semibold text-white">
            {category.name}
          </h3>
          {category.description && <p className="text-body-sm mt-1 line-clamp-2 text-white/80">{category.description}</p>}
          <span className="mt-3 inline-flex w-fit rounded-full border border-white/25 bg-black/20 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">{category.count} productos</span>
        </div>
      </Link>
    </article>
  );
}