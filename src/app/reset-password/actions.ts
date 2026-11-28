"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ResetState = { error: string; ok: boolean };

export async function requestReset(_: ResetState, fd: FormData): Promise<ResetState> {
  const email = String(fd.get("email") ?? "").trim();
  if (!email) return { error: "Informe o e-mail.", ok: false };
  const supabase = await createClient();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${site}/auth/callback?next=/reset-password/update` });
  // Resposta neutra: não revela se o e-mail existe.
  return { error: "", ok: true };
}

export async function updatePassword(_: ResetState, fd: FormData): Promise<ResetState> {
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8) return { error: "A senha deve ter pelo menos 8 caracteres.", ok: false };
  if (password !== confirm) return { error: "As senhas não conferem.", ok: false };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Não foi possível alterar a senha. Abra o link do e-mail novamente.", ok: false };
  redirect("/");
}
