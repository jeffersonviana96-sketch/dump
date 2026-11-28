import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthContext = {
  userId: string;
  email: string;
  isPlatformAdmin: boolean;
  company: { id: string; name: string; status: string } | null;
  role: string | null;
  permissions: string[];
};

/** Lê identidade e vínculo do usuário. Tudo passa pelo RLS; a decisão final de acesso continua no banco. */
export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: admin }, { data: memberships }] = await Promise.all([
    supabase.from("platform_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("memberships")
      .select("role_id, company_id, roles(key), companies(trade_name, status)")
      .eq("user_id", user.id).eq("status", "active").limit(1),
  ]);

  const m: any = memberships?.[0] ?? null;
  let permissions: string[] = [];
  if (m) {
    const { data: rp } = await supabase.from("role_permissions").select("permissions(key)").eq("role_id", m.role_id);
    permissions = (rp ?? []).map((r: any) => r.permissions?.key).filter(Boolean);
  }
  return {
    userId: user.id,
    email: user.email ?? "",
    isPlatformAdmin: !!admin,
    company: m ? { id: m.company_id, name: m.companies?.trade_name ?? "Empresa", status: m.companies?.status ?? "" } : null,
    role: m?.roles?.key ?? null,
    permissions,
  };
});

export async function requirePlatformAdmin() {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login");
  if (!ctx.isPlatformAdmin) redirect("/");
  return ctx;
}

export async function requireCompany() {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login");
  if (!ctx.company) redirect(ctx.isPlatformAdmin ? "/platform" : "/sem-acesso");
  if (ctx.role === "driver") redirect("/driver");
  return ctx as AuthContext & { company: NonNullable<AuthContext["company"]> };
}
