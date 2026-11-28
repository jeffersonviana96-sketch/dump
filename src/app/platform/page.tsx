import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePlatformAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Shell } from "@/components/shell";
import { companyStatus } from "@/lib/labels";
import { setCompanyStatus } from "./actions";

const tone: Record<string, string> = {
  active: "text-ok border-ok/40", trial: "text-accent border-accent/40",
  suspended: "text-danger border-danger/40", canceled: "text-mute border-line",
};

export default async function PlatformPage() {
  const ctx = await requirePlatformAdmin();
  const supabase = await createClient();
  const { data: companies } = await supabase.from("companies")
    .select("id, trade_name, legal_name, cnpj, status, trial_ends_at, created_at, plans(name)")
    .is("deleted_at", null).order("created_at", { ascending: false });

  // Métricas de uso entre empresas: service role, somente após requirePlatformAdmin.
  let users: Record<string, number> = {}, dumpsters: Record<string, number> = {}, metricsOk = true;
  try {
    const admin = createAdminClient();
    const [m, d] = await Promise.all([
      admin.from("memberships").select("company_id").eq("status", "active"),
      admin.from("dumpsters").select("company_id").is("deleted_at", null),
    ]);
    for (const r of m.data ?? []) users[r.company_id] = (users[r.company_id] ?? 0) + 1;
    for (const r of d.data ?? []) dumpsters[r.company_id] = (dumpsters[r.company_id] ?? 0) + 1;
  } catch { metricsOk = false; }

  const list: any[] = companies ?? [];
  const count = (s: string) => list.filter((c) => c.status === s).length;

  return (
    <Shell title="Plataforma" subtitle="Empresas contratantes" email={ctx.email} items={[{ href: "/platform", label: "Empresas", icon: "platform" }]}>
      <section className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
        {[["Total", list.length], ["Ativas", count("active")], ["Em teste", count("trial")], ["Suspensas", count("suspended")], ["Canceladas", count("canceled")]].map(([l, v]) => (
          <div key={l as string} className="card"><div className="text-xs uppercase tracking-wider text-mute">{l}</div><div className="font-display font-bold text-4xl">{v}</div></div>
        ))}
      </section>
      {!metricsOk && <p className="text-sm text-accent mb-3">Configure SUPABASE_SERVICE_ROLE_KEY para ver usuários e caçambas por empresa.</p>}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="h-display text-lg">Empresas</h2>
          <Link href="/platform/companies/new" className="btn"><Plus size={16} />Nova empresa</Link>
        </div>
        {list.length === 0 ? <p className="text-sm text-mute py-6 text-center">Nenhuma empresa cadastrada ainda.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-mute">
                <th className="p-2">Empresa</th><th className="p-2">Plano</th><th className="p-2">Status</th><th className="p-2">Usuários</th><th className="p-2">Caçambas</th><th className="p-2"></th></tr></thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id} className="border-t border-line">
                    <td className="p-2"><div>{c.trade_name}</div><div className="text-xs text-mute">{c.cnpj ?? "sem CNPJ"}</div></td>
                    <td className="p-2">{c.plans?.name ?? "—"}</td>
                    <td className="p-2"><span className={`badge ${tone[c.status]}`}>{companyStatus[c.status]}</span></td>
                    <td className="p-2 font-mono">{metricsOk ? users[c.id] ?? 0 : "—"}</td>
                    <td className="p-2 font-mono">{metricsOk ? dumpsters[c.id] ?? 0 : "—"}</td>
                    <td className="p-2 text-right">
                      {c.status === "suspended" || c.status === "canceled" ? (
                        <form action={setCompanyStatus.bind(null, c.id, "active")}><button className="btn-ghost">Reativar</button></form>
                      ) : (
                        <form action={setCompanyStatus.bind(null, c.id, "suspended")}><button className="btn-ghost">Suspender</button></form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Shell>
  );
}
