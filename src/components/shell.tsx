import Link from "next/link";
import { LayoutDashboard, ShieldCheck, LogOut } from "lucide-react";
import { signOut } from "@/app/actions";

type Item = { href: string; label: string; icon: "dash" | "platform" };
const icons = { dash: LayoutDashboard, platform: ShieldCheck };

export function Shell({ title, subtitle, items, children, email }: {
  title: string; subtitle: string; items: Item[]; children: React.ReactNode; email: string;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[232px_1fr]">
      <aside className="hidden md:flex flex-col bg-side border-r border-line p-3 sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 px-2.5 pb-5 pt-1">
          <span className="grid place-items-center w-[30px] h-[30px] bg-brand text-bg font-display font-bold text-lg rounded">D</span>
          <span className="font-display font-bold text-2xl tracking-wider">DUMP<span className="text-brand">OPS</span></span>
        </div>
        <nav className="flex flex-col gap-1">
          {items.map((i) => {
            const Icon = icons[i.icon];
            return (
              <Link key={i.href} href={i.href} className="flex items-center gap-2.5 px-2.5 py-2 rounded border-l-2 border-brand bg-card text-ink">
                <Icon size={18} strokeWidth={1.75} className="text-brand" />{i.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border border-line rounded p-3 text-xs text-mute">
          <div className="truncate text-ink">{email}</div>
          <form action={signOut} className="mt-2">
            <button className="btn-ghost w-full"><LogOut size={14} />Sair</button>
          </form>
        </div>
      </aside>
      <main className="p-4 md:p-7 pb-24 md:pb-10 min-w-0">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="h-display text-3xl">{title}</h1>
            <p className="text-sm text-mute">{subtitle}</p>
          </div>
          <form action={signOut} className="md:hidden"><button className="btn-ghost"><LogOut size={14} />Sair</button></form>
        </header>
        {children}
      </main>
    </div>
  );
}
