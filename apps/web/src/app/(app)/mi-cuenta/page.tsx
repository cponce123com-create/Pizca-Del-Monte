import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth, signOut } from '@/lib/auth/config';
import { isDemoMode } from '@/lib/demo-mode';

export const metadata = { title: 'Mi cuenta', robots: { index: false, follow: false } };

export default async function AccountPage() {
  const demo = isDemoMode();
  const session = demo ? null : await auth();
  if (!demo && !session?.user) redirect('/login?callbackUrl=%2Fmi-cuenta');

  return (
    <section className="container max-w-3xl py-12">
      <h1 className="font-heading text-3xl font-semibold">Mi cuenta</h1>
      {session?.user && <p className="mt-3 text-muted-foreground">{session.user.name || session.user.email}</p>}
      <div className="mt-6 flex flex-wrap gap-5">
        {!demo && <Link className="underline" href="/mis-pedidos">Mis pedidos</Link>}
        {!demo && <Link className="underline" href="/mis-devoluciones">Mis devoluciones</Link>}
        <Link className="underline" href="/favoritos">Mis favoritos</Link>
      </div>
      {session?.user && (
        <form className="mt-8" action={async () => {
          'use server';
          await signOut({ redirectTo: '/' });
        }}>
          <button type="submit" className="rounded-lg border px-4 py-2">Cerrar sesión</button>
        </form>
      )}
    </section>
  );
}
