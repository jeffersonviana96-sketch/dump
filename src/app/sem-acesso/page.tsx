import { signOut } from "../actions";

export default function SemAcesso() {
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <div className="card max-w-sm space-y-3">
        <h1 className="h-display text-2xl">Sem acesso</h1>
        <p className="text-sm text-mute">Sua conta não está vinculada a uma empresa ativa. Fale com o administrador da sua empresa ou com o suporte.</p>
        <form action={signOut}><button className="btn-ghost">Sair</button></form>
      </div>
    </main>
  );
}
