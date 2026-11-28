"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePlatformAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { companySchema } from "@/features/platform/schemas";

export type CompanyFormState = { error: string };

export async function createCompany(_: CompanyFormState, fd: FormData): Promise<CompanyFormState> {
  await requirePlatformAdmin(); // autorização validada no servidor
  const parsed = companySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { plan: planKey, admin_name, admin_email, ...company } = parsed.data;

  const admin = createAdminClient();
  const { data: plan } = await admin.from("plans").select("id").eq("key", planKey).single();
  if (!plan) return { error: "Plano não encontrado." };

  const trialEnds = new Date(Date.now() + 14 * 86_400_000).toISOString();
  const { data: created, error } = await admin.from("companies")
    .insert({ ...company, admin_name, status: "trial", plan_id: plan.id, trial_ends_at: trialEnds })
    .select("id").single();
  if (error || !created) return { error: error?.code === "23505" ? "Já existe uma empresa com esse CNPJ." : "Não foi possível criar a empresa." };

  const rollback = async () => { await admin.from("companies").delete().eq("id", created.id); };

  await admin.from("subscriptions").insert({ company_id: created.id, plan_id: plan.id, status: "trialing", current_period_end: trialEnds, gateway: "none" });
  await admin.from("company_settings").insert({ company_id: created.id });

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data: invited, error: invErr } = await admin.auth.admin.inviteUserByEmail(admin_email, {
    data: { full_name: admin_name },
    redirectTo: `${site}/auth/callback?next=/reset-password/update`,
  });
  if (invErr || !invited.user) { await rollback(); return { error: "Não foi possível convidar o administrador (e-mail já em uso ou inválido)." }; }

  const { data: role } = await admin.from("roles").select("id").eq("key", "company_admin").is("company_id", null).single();
  const { error: mErr } = await admin.from("memberships").insert({ user_id: invited.user.id, company_id: created.id, role_id: role!.id });
  if (mErr) { await rollback(); return { error: "Não foi possível vincular o administrador à empresa." }; }

  revalidatePath("/platform");
  redirect("/platform");
}

export async function setCompanyStatus(companyId: string, status: "active" | "suspended" | "canceled", _fd?: FormData) {
  await requirePlatformAdmin();
  const supabase = await createClient(); // via RLS: só admin da plataforma consegue alterar
  await supabase.from("companies").update({ status }).eq("id", companyId);
  revalidatePath("/platform");
}
