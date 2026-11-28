export const dumpsterStatus: Record<string, string> = {
  available: "Disponível", reserved: "Reservada", in_use: "Em uso",
  awaiting_pickup: "Aguardando retirada", maintenance: "Manutenção", inactive: "Inativa",
};
export const operationStatus: Record<string, string> = {
  scheduled: "Entrega agendada", delivered: "Entregue", pickup_scheduled: "Retirada agendada",
  completed: "Concluída", canceled: "Cancelada",
};
export const operationType: Record<string, string> = {
  delivery: "Entrega", pickup: "Retirada", swap: "Troca", reposition: "Reposicionamento",
};
export const companyStatus: Record<string, string> = {
  active: "Ativa", trial: "Em teste", suspended: "Suspensa", canceled: "Cancelada",
};

/** Início e fim do dia atual em America/Sao_Paulo (UTC-3, sem horário de verão). */
export function dayBoundsSP(now = new Date()) {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
  const start = new Date(`${ymd}T00:00:00-03:00`);
  return { start: start.toISOString(), end: new Date(start.getTime() + 86_400_000).toISOString() };
}

export const fmtDate = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) : "—";
