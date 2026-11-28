import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth";

export default async function DriverHome() {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login");
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <div className="card max-w-sm space-y-2">
        <h1 className="h-display text-2xl">Área do motorista</h1>
        <p className="text-sm text-mute">Em construção (Fase 4). O banco já expõe a função <code className="font-mono">driver_tasks()</code> com as tarefas atribuídas e as ações de confirmar entrega e retirada.</p>
      </div>
    </main>
  );
}
