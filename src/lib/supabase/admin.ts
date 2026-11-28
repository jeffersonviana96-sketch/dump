import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service role: ignora o RLS. Usar SOMENTE em código de servidor,
 * depois de validar no servidor que o chamador é admin da plataforma.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
