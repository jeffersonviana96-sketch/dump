import { requireCompany } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "@/components/shell";
import { dayBoundsSP, dumpsterStatus, fmtDate, operationStatus, operationType } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const ctx = await requireCompany();
  const supabase = await createClient();
  const now = new Date();
  const { start, end } = dayBoundsSP(now);

  const [dump, overdue, delToday, pickToday, recent] = await Promise.all([
    supabase.from("dumpsters").select("status").is("deleted_at", null),
    supabase.from("operations").select("id, code, scheduled_pickup_at, customers(name), dumpsters(code)")
      .in("status", ["delivered", "pickup_scheduled"]).lt("scheduled_pickup_at", now.toISOString()).order("scheduled_pickup_at").limit(20),
    supabase.from("operations").select("id", { count: "exact", head: true })
      .eq("status", "scheduled").gte("scheduled_delivery_at", start).lt("scheduled_delivery_at", end),
    supabase.from("operations").select("id", { count: "exact", head: true })
      .in("status", ["delivered", "pickup_scheduled"]).gte("scheduled_pickup_at", start).lt("scheduled_pickup_at", end),
    supabase.from("operations").select("id, code, type, status, scheduled_delivery_at, customers(name), dumpsters(code)")
      .order("created_at", { ascending: false }).limit(8),
  ]);

  const byStatus: Record<string, number> = {};
  for (const d of (dump.data as any[]) ?? []) byStatus[d.status] = (byStatus[d.status] ?? 0) + 1;
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const late: any[] = overdue.data ?? [];
  const ops: any[] = recent.data ?? [];

  const kpis: [string, number, string][] = [
    ["Total de caçambas", total, "border-line"],
    ["Disponíveis", byStatus.available ?? 0, "border-ok"],
    ["Em uso", byStatus.in_use ?? 0, "border-brand"],
    ["Reservadas", byStatus.reserved ?? 0, "border-accent"],
    ["Aguardando retirada", byStatus.awaiting_pickup ?? 0, "border-accent"],
    ["Atrasadas", late.length, "border-danger"],
    ["Entregas hoje", delToday.count ?? 0, "border-brand"],
    ["Retiradas hoje", pickToday.count ?? 0, "border-brand"],
  ];

  return (
    <Shell title="Painel operacional" subtitle={ctx.company.name} email={ctx.email} items={[{ href: "/dashboard", label: "Dashboard", icon: "dash" }]}>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {kpis.map(([label, value, border]) => (
          <div key={label} className={`card border-l-[3px] ${border}`}>
            <div className="text-xs uppercase tracking-wider text-mute">{label}</div>
            <div className="font-display font-bold text-4xl leading-tight">{value}</div>
          </div>
        ))}
      </section>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card">
          <h2 className="h-display text-lg mb-3">Caçambas atrasadas</h2>
          {late.length === 0 ? <p className="text-sm text-mute py-4">Nenhuma retirada atrasada.</p> : (
            <ul className="divide-y divide-line">
              {late.map((o) => {
                const days = Math.max(1, Math.floor((now.getTime() - new Date(o.scheduled_pickup_at).getTime()) / 86_400_000));
                return (
                  <li key={o.id} className="py-2.5 flex items-center justify-between gap-3 border-l-[3px] border-danger pl-3">
                    <div className="min-w-0"><div className="font-mono text-xs">{o.dumpsters?.code} · {o.code}</div>
                      <div className="text-sm truncate">{o.customers?.name}</div></div>
                    <span className="badge text-danger border-danger/40 whitespace-nowrap">{days} {days === 1 ? "dia" : "dias"}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="h-display text-lg mb-3">Utilização da frota</h2>
          {total === 0 ? <p className="text-sm text-mute py-4">Cadastre caçambas para acompanhar a utilização.</p> : (
            <ul className="space-y-2.5">
              {Object.entries(dumpsterStatus).map(([k, label]) => {
                const n = byStatus[k] ?? 0;
                return (
                  <li key={k}>
                    <div className="flex justify-between text-xs text-mute mb-1"><span>{label}</span><span className="font-mono text-ink">{n}</span></div>
                    <div className="h-2 bg-bg border border-line rounded-sm"><div className="h-full bg-brand" style={{ width: `${(n / total) * 100}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-4">
        <h2 className="h-display text-lg mb-3">Últimas operações</h2>
        {ops.length === 0 ? <p className="text-sm text-mute py-4">Nenhuma operação registrada ainda.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-mute">
                <th className="p-2">Código</th><th className="p-2">Tipo</th><th className="p-2">Cliente</th><th className="p-2">Caçamba</th><th className="p-2">Entrega</th><th className="p-2">Status</th></tr></thead>
              <tbody>
                {ops.map((o) => (
                  <tr key={o.id} className="border-t border-line">
                    <td className="p-2 font-mono text-xs">{o.code}</td><td className="p-2">{operationType[o.type]}</td>
                    <td className="p-2">{o.customers?.name}</td><td className="p-2 font-mono text-xs">{o.dumpsters?.code}</td>
                    <td className="p-2">{fmtDate(o.scheduled_delivery_at)}</td><td className="p-2">{operationStatus[o.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Shell>
  );
}
