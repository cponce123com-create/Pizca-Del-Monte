import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DemoMerchandiseGrid } from '@/components/products/demo-merchandise-grid';
import { getStorefrontInformation } from '@/lib/storefront-information';
import { isDemoMode } from '@/lib/demo-mode';
import { demoStorePages } from '@/lib/demo-store-content';

export function generateStaticParams() {
  return Object.keys(demoStorePages).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const demoPage = Object.hasOwn(demoStorePages, slug) ? demoStorePages[slug] : undefined;
  const page = isDemoMode() ? demoPage : await getStorefrontInformation(slug, demoPage?.title);
  return {
    title: page ? `${page.title} | Pizca del Monte` : 'Página no encontrada',
    description: page?.intro,
    robots: { index: false, follow: false },
  };
}

export default async function StorefrontInformationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = isDemoMode();
  if (!demo && slug === 'ofertas') redirect('/tienda?onSale=true');
  if (!demo && slug === 'packs') redirect('/tienda?type=BUNDLE');
  if (!demo && slug === 'lista-deseos') redirect('/favoritos');

  const demoPage = Object.hasOwn(demoStorePages, slug) ? demoStorePages[slug] : undefined;
  const page = demo ? demoPage : await getStorefrontInformation(slug, demoPage?.title);
  if (!page) notFound();

  return (
    <main className="mx-auto min-h-[65vh] max-w-6xl px-4 py-10 sm:py-16">
      <nav className="mb-7 text-sm text-muted-foreground" aria-label="Ruta de navegación">
        <Link href="/" className="hover:text-primary">Inicio</Link><span className="mx-2">/</span>{page.title}
      </nav>
      <header className="rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-7 text-white sm:p-12">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">Pizca del Monte · Guía de la tienda</span>
        <h1 className="mt-4 font-heading text-3xl font-bold sm:text-5xl">{page.title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-emerald-50 sm:text-lg">{page.intro}</p>
      </header>

      {page.notice && (
        <aside className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="note">
          <strong className="block">Información de demostración</strong><span>{page.notice}</span>
        </aside>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {page.sections.map((section) => (
          <section key={section.heading} className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
            <h2 className="mt-2 font-heading text-xl font-semibold">{section.heading}</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-muted-foreground">{section.text}</p>
            {section.bullets && <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
            {section.links && <div className="mt-4 flex flex-wrap gap-3">{section.links.map(link => <Link key={link.href} href={link.href} className="text-sm font-medium text-primary underline-offset-4 hover:underline">{link.label} →</Link>)}</div>}
          </section>
        ))}
      </div>

      {demo && page.productCollection && <DemoMerchandiseGrid collection={page.productCollection} />}

      <div className="mt-9 flex flex-wrap gap-3">
        {page.cta && <Link href={page.cta.href} className="rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground transition hover:opacity-90">{page.cta.label}</Link>}
        <Link href="/tienda" className="rounded-xl border px-6 py-3 font-medium transition hover:bg-muted">Explorar tienda</Link>
      </div>
    </main>
  );
}
