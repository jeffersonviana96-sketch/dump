"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "./actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(signIn, { error: "" });
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="grid place-items-center w-9 h-9 bg-brand text-bg font-display font-bold text-xl rounded">D</span>
          <span className="font-display font-bold text-3xl tracking-wider">DUMP<span className="text-brand">OPS</span></span>
        </div>
        <form action={action} className="card space-y-4">
          <h1 className="h-display text-2xl">Entrar</h1>
          <div><label className="label" htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="email" required className="input" /></div>
          <div><label className="label" htmlFor="password">Senha</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="input" /></div>
          {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
          <button className="btn w-full" disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
          <Link href="/reset-password" className="block text-center text-sm text-mute hover:text-ink">Esqueci minha senha</Link>
        </form>
      </div>
    </main>
  );
}
