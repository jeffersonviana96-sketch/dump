"use client";
import Link from "next/link";
import { useActionState } from "react";
import { requestReset } from "./actions";

export default function ResetPage() {
  const [state, action, pending] = useActionState(requestReset, { error: "", ok: false });
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <form action={action} className="card w-full max-w-sm space-y-4">
        <h1 className="h-display text-2xl">Recuperar senha</h1>
        {state.ok ? (
          <p className="text-sm text-ok">Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.</p>
        ) : (
          <>
            <div><label className="label" htmlFor="email">E-mail</label>
              <input id="email" name="email" type="email" required className="input" /></div>
            {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
            <button className="btn w-full" disabled={pending}>{pending ? "Enviando…" : "Enviar link"}</button>
          </>
        )}
        <Link href="/login" className="block text-center text-sm text-mute hover:text-ink">Voltar ao login</Link>
      </form>
    </main>
  );
}
