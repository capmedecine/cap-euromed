-- =====================================================================
-- Envois depuis le tableau « Élèves » : contrat signé, RIB, accès à l'espace étudiant
-- À lancer après 5-suivi.sql. Peut être relancé.
-- Écriture réservée aux fonctions serveur « gestion » et « bienvenue ». RIB et signature : table contrat_reglages, jamais dans le dépôt.
-- =====================================================================
create table if not exists public.envois (
  id bigint generated always as identity primary key,
  reference text not null references public.inscriptions (reference) on delete cascade,
  type text not null check (type in ('contrat', 'acces')),
  destinataires text[] not null,
  created_at timestamptz not null default now()
);
create index if not exists envois_reference on public.envois (reference);
alter table public.envois enable row level security;
revoke all on public.envois from public, anon, authenticated;
grant select on public.envois to authenticated;
grant select, insert on public.envois to service_role;

-- Liens « choisir mon mot de passe » : seule l'empreinte (SHA-256) est gardée, jamais le lien.
create table if not exists public.jetons_acces (
  empreinte text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  expire timestamptz not null,
  utilise timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists jetons_acces_user on public.jetons_acces (user_id);
alter table public.jetons_acces enable row level security;
revoke all on public.jetons_acces from public, anon, authenticated;
grant select, insert, update on public.jetons_acces to service_role;

-- Date de naissance corrigée par l'admin (l'inscription d'origine n'est pas modifiée) : utilisée dans le contrat.
alter table public.suivi_eleves add column if not exists naissance_corrigee date check (naissance_corrigee > '1940-01-01');

grant select, insert, update on public.contrat_reglages to service_role;
grant select, insert, update on public.suivi_eleves to service_role;
grant select on public.profils to service_role;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'envois') then
    create policy "envois : lecture par un admin" on public.envois
      for select to authenticated using ((select public.est_admin()));
  end if;
end $$;
