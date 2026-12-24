-- =====================================================================
-- Tableau « Élèves » de l'espace admin : avancement de chaque inscription
-- À lancer après 3-inscriptions.sql. Peut être relancé.
-- Table séparée : les inscriptions reçues ne sont jamais modifiées. Une date vide = étape pas encore faite.
-- =====================================================================
create table if not exists public.suivi_eleves (
  reference text primary key references public.inscriptions (reference) on delete cascade,
  contrat_envoye date,
  contrat_signe date,
  paye_agence date,
  paye_examen date,
  acces date,
  verse_kosice date,
  verse_bratislava date,
  session_kosice smallint not null default 0 check (session_kosice between 0 and 1),          -- 0 = 1re session d'examen, 1 = août
  session_bratislava smallint not null default 0 check (session_bratislava between 0 and 1),
  annule boolean not null default false,
  note text not null default '' check (length(note) <= 5000),
  mis_a_jour timestamptz not null default now()
);
alter table public.suivi_eleves enable row level security;
revoke all on public.suivi_eleves from public, anon, authenticated;
grant select, insert, update on public.suivi_eleves to authenticated;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'suivi_eleves') then
    create policy "suivi : lecture par un admin" on public.suivi_eleves
      for select to authenticated using ((select public.est_admin()));
    create policy "suivi : ajout par un admin" on public.suivi_eleves
      for insert to authenticated with check ((select public.est_admin()));
    create policy "suivi : modification par un admin" on public.suivi_eleves
      for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));
  end if;
end $$;

-- Élèves qui démarrent mais n'ont pas encore rempli la page d'inscription (ajoutés à la main dans le tableau)
create table if not exists public.eleves_attendus (
  id bigint generated always as identity primary key,
  nom text not null check (length(nom) between 1 and 160),
  retire boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.eleves_attendus enable row level security;
revoke all on public.eleves_attendus from public, anon, authenticated;
grant select, insert, update on public.eleves_attendus to authenticated;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'eleves_attendus') then
    create policy "attendus : lecture par un admin" on public.eleves_attendus
      for select to authenticated using ((select public.est_admin()));
    create policy "attendus : ajout par un admin" on public.eleves_attendus
      for insert to authenticated with check ((select public.est_admin()));
    create policy "attendus : modification par un admin" on public.eleves_attendus
      for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));
  end if;
end $$;
