'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function closeSession() {
    setPending(true);
    setFailed(false);
    try {
      await signOut({ redirectTo: '/' });
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <div className="mt-8">
      <button type="button" onClick={closeSession} disabled={pending} className="rounded-lg border px-4 py-2">
        {pending ? 'Cerrando sesión…' : 'Cerrar sesión'}
      </button>
      {failed && <p role="alert" className="mt-2 text-sm text-destructive">No se pudo cerrar la sesión. Vuelve a intentar.</p>}
    </div>
  );
}
