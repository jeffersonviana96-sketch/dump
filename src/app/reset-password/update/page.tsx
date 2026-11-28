"use client";
import { useActionState } from "react";
import { updatePassword } from "../actions";

export default function UpdatePasswordPage() {
  const [state, action, pending] = useActionState(updatePassword, { error: "", ok: false });
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <form action={action} className="card w-full max-w-sm space-y-4">
        <h1 className="h-display text-2xl">Definir nova senha</h1>
        <div><label className="label" htmlFor="password">Nova senha</label>
          <input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required className="input" /></div>
        <div><label className="label" htmlFor="confirm">Confirmar senha</label>
          <input id="confirm" name="confirm" type="password" minLength={8} autoComplete="new-password" required className="input" /></div>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? "Salvando…" : "Salvar senha"}</button>
      </form>
    </main>
  );
}
