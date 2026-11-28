"use client";
import Link from "next/link";
import { useActionState } from "react";
import { createCompany } from "../../actions";

const F = ({ name, label, type = "text", required = false }: { name: string; label: string; type?: string; required?: boolean }) => (
  <div><label className="label" htmlFor={name}>{label}</label><input id={name} name={name} type={type} required={required} className="input" /></div>
);

export default function NewCompanyPage() {
  const [state, action, pending] = useActionState(createCompany, { error: "" });
  return (
    <main className="min-h-screen p-4 md:p-7 max-w-3xl mx-auto">
      <h1 className="h-display text-3xl mb-4">Nova empresa</h1>
      <form action={action} className="card space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <F name="legal_name" label="Razão social" required /><F name="trade_name" label="Nome fantasia" required />
          <F name="cnpj" label="CNPJ" /><F name="email" label="E-mail da empresa" type="email" />
          <F name="phone" label="Telefone" /><F name="whatsapp" label="WhatsApp" />
          <F name="address" label="Endereço" /><F name="city" label="Cidade" />
          <F name="state" label="Estado" /><F name="zip" label="CEP" />
        </div>
        <div className="border-t border-line pt-4 grid md:grid-cols-2 gap-4">
          <F name="admin_name" label="Nome do administrador" required />
          <F name="admin_email" label="E-mail do administrador" type="email" required />
          <div><label className="label" htmlFor="plan">Plano</label>
            <select id="plan" name="plan" defaultValue="starter" className="input">
              <option value="starter">Starter</option><option value="pro">Pro</option><option value="business">Business</option>
            </select></div>
        </div>
        <p className="text-xs text-mute">A empresa começa em período de teste de 14 dias. O administrador recebe um convite por e-mail para definir a senha.</p>
        {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        <div className="flex gap-3">
          <button className="btn" disabled={pending}>{pending ? "Criando…" : "Criar empresa"}</button>
          <Link href="/platform" className="btn-ghost">Cancelar</Link>
        </div>
      </form>
    </main>
  );
}
