# DUMP OPS

SaaS multiempresa para aluguel e gestão de caçambas. Next.js (App Router) + TypeScript + Tailwind + Supabase.

## Estado atual (Fases 1 e 2)

Implementado: login, recuperação de senha, convite de administrador por e-mail, proteção de rotas, painel do administrador da plataforma (listar, criar, suspender e reativar empresas) e dashboard da empresa lendo dados reais.
Ainda não existem telas de caçambas, clientes, motoristas, operações, agenda, mapa, relatórios e área do motorista (Fases 3 e 4). O banco já tem as regras dessas fases.

> Este código foi gerado sem poder instalar dependências nem rodar o build. Rode `npm install` e `npm run typecheck` primeiro e corrija o que aparecer.

## Instalar e executar

```bash
npm install
cp .env.example .env.local   # preencha SUPABASE_SERVICE_ROLE_KEY
npm run dev                  # http://localhost:3000
```

## Variáveis de ambiente

| Variável | Onde pegar | Observação |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Supabase > Project Settings > API | pública |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | mesma tela (chave publishable) | pública |
| SUPABASE_SERVICE_ROLE_KEY | mesma tela | **secreta**, só servidor, nunca `NEXT_PUBLIC_` |
| NEXT_PUBLIC_SITE_URL | URL do app | usada nos links de e-mail |

## Supabase

Projeto: `dump-ops` (ref `wgwflkdbhcqkjyusixdm`, região sa-east-1). O banco já recebeu as migrations 001 a 004 (identidade e permissões, tabelas operacionais com RLS, regras de fluxo, administrador inicial).

Para trazer as migrations para este repositório e versioná-las:

```bash
npx supabase login
npx supabase link --project-ref wgwflkdbhcqkjyusixdm
npx supabase db pull
```

Em Authentication > URL Configuration, cadastre a Site URL e `http://localhost:3000/auth/callback` (e a URL de produção) em Redirect URLs.
Nos templates de e-mail (Invite e Reset Password), use o link `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=invite&next=/reset-password/update` (troque `invite` por `recovery` no template de recuperação).

## Criar o administrador global

O e-mail `jefferson.viana96@icloud.com` está pré-cadastrado no banco. Basta criar a conta com esse e-mail (Supabase > Authentication > Users > Add user, ou pelo fluxo de recuperação de senha) e **confirmar o e-mail**: o banco o promove a administrador da plataforma uma única vez. Para outros administradores, insira o `user_id` em `platform_admins` pelo SQL Editor.

## Publicar (Vercel)

1. Importe o repositório na Vercel.
2. Defina as 4 variáveis de ambiente (a service role apenas como variável de servidor).
3. Atualize `NEXT_PUBLIC_SITE_URL` e as Redirect URLs do Supabase para o domínio final.

## Backup

Plano gratuito do Supabase não inclui backups automáticos. Faça dump periódico:
`npx supabase db dump --linked -f backup.sql` (e `--data-only` para dados). Em planos pagos, ative backups diários / PITR no painel.

## Segurança

- Isolamento por empresa no banco (RLS); o `company_id` é definido por trigger e não pode ser alterado.
- A service role só é usada em `src/lib/supabase/admin.ts`, depois de `requirePlatformAdmin()`.
- Transições de status passam por funções do banco (`confirm_delivery`, `confirm_pickup`, `cancel_operation`, `reschedule_operation`).
