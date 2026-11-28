import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth";

export default async function Home() {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login");
  if (ctx.isPlatformAdmin) redirect("/platform");
  if (!ctx.company) redirect("/sem-acesso");
  if (ctx.role === "driver") redirect("/driver");
  redirect("/dashboard");
}
