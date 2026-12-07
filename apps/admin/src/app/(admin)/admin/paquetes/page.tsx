import Link from 'next/link';
import { prisma } from '@pizca/database';
import { requireAdmin } from '@/lib/auth/require-admin';
import { createBundle } from './actions';

export const dynamic = 'force-dynamic';
const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

export default async function BundlesPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const [bundles, components] = await Promise.all([
    prisma.product.findMany({
      where: { type: 'BUNDLE' }, orderBy: { name: 'asc' }, take: 100,
      include: { bundles: { include: { component: { select: { name: true, sku: true } } }, orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.product.findMany({ where: { type: { not: 'BUNDLE' }, status: 'ACTIVE' }, orderBy: { name: 'asc' }, select: { sku: true, name: true } }),
  ]);
  const errors: Record<string, string> = {
    invalid: 'Revisa los datos del paquete.',
    components: 'Agrega al menos dos productos con el formato SKU:cantidad, uno por línea.',
    duplicate: 'No repitas un producto dentro del mismo paquete.',
    'component-sku': 'Uno o más SKU no existen o corresponden a otro paquete.',
    'duplicate-product': 'El SKU o la URL ya están registrados.',
  };
  return <section className="grid gap-6">
    <div><h1 className="text-3xl font-bold">Paquetes</h1><p className="mt-2 text-muted-foreground">Crea productos compuestos con precio propio y componentes del catálogo.</p></div>
    {saved === '1' && <p role="status" className="rounded border p-3">Paquete guardado.</p>}
    {error && <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-900">{errors[error] ?? 'No se pudo guardar el paquete.'}</p>}
    <details className="rounded-xl border p-5" open={Boolean(error)}>
      <summary className="cursor-pointer font-semibold">Crear paquete</summary>
      <form action={createBundle} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1">Nombre<input className="rounded border p-2" name="name" required maxLength={180} /></label>
        <label className="grid gap-1">SKU<input className="rounded border p-2" name="sku" required maxLength={80} /></label>
        <label className="grid gap-1">URL<input className="rounded border p-2" name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} /></label>
        <label className="grid gap-1">Precio del paquete (S/)<input className="rounded border p-2" name="basePrice" type="number" min="0" step="0.01" required /></label>
        <label className="grid gap-1">Estado<select className="rounded border p-2" name="status" defaultValue="DRAFT"><option value="DRAFT">Borrador</option><option value="ACTIVE">Activo</option></select></label>
        <label className="grid gap-1 sm:col-span-2">Descripción<textarea className="rounded border p-2" name="description" rows={3} maxLength={10000} /></label>
        <label className="grid gap-1 sm:col-span-2">Productos incluidos <span className="text-sm text-muted-foreground">Un SKU por línea, seguido de dos puntos y la cantidad. Ejemplo: DEMO-001:2</span>
          <textarea className="rounded border p-2 font-mono" name="components" rows={5} required placeholder="SKU:cantidad" />
        </label>
        <div className="sm:col-span-2"><p className="mb-2 text-sm font-medium">SKU activos disponibles</p><div className="flex flex-wrap gap-2">{components.map(product => <code key={product.sku} className="rounded bg-muted px-2 py-1 text-xs" title={product.name}>{product.sku}</code>)}</div></div>
        <button className="w-fit rounded bg-primary px-4 py-2 text-primary-foreground" type="submit">Guardar paquete</button>
      </form>
    </details>
    <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-[48rem] text-left text-sm">
      <thead><tr className="border-b"><th className="p-3">Paquete</th><th className="p-3">SKU</th><th className="p-3">Productos incluidos</th><th className="p-3">Precio</th><th className="p-3">Estado</th></tr></thead>
      <tbody>{bundles.map(bundle => <tr key={bundle.id} className="border-b last:border-0"><td className="p-3"><Link className="underline" href={`/admin/productos/${bundle.id}`}>{bundle.name}</Link></td><td className="p-3">{bundle.sku}</td><td className="p-3">{bundle.bundles.map(item => `${item.component.name} × ${item.quantity}`).join(', ') || 'Sin componentes'}</td><td className="p-3">{money.format(bundle.basePrice.toNumber())}</td><td className="p-3">{bundle.status}</td></tr>)}</tbody>
    </table>{bundles.length === 0 && <p className="p-5">Todavía no hay paquetes.</p>}</div>
  </section>;
}
