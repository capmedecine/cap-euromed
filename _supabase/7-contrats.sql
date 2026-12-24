-- =====================================================================
-- Contrats signés en ligne (page cachée /signer/, fonctions « gestion » et « signer »)
-- À lancer après 6-envois.sql. Peut être relancé.
-- Chaque ligne garde ce qui a été présenté, ce qui a été signé et quand. Les liens ne sont jamais gardés, seulement leur empreinte.
-- =====================================================================
create table if not exists public.contrats (
  id uuid primary key default gen_random_uuid(),
  reference text not null references public.inscriptions (reference) on delete cascade,
  essai boolean not null default false,         -- test de l'admin : ne coche rien, n'écrit qu'à lui
  created_at timestamptz not null default now(),
  expire timestamptz not null,
  annule_le timestamptz,                        -- remplacé par un envoi plus récent
  contenu jsonb not null,                       -- blocs du contrat, total et coordonnées, figés à l'envoi
  pdf_envoye text not null,                     -- PDF présenté (base64), signé par Cap EuroMed
  empreinte text not null,                      -- SHA-256 de ce PDF
  jeton_eleve text not null unique,
  jeton_parent text unique,                     -- rempli quand l'élève mineur a signé
  choix smallint check (choix in (1, 2)),       -- article 8.4 : 1 = commencer tout de suite, 2 = attendre 14 jours
  eleve_signe_le timestamptz,
  eleve_preuve jsonb,                           -- signature, adresse IP et navigateur
  parent_signe_le timestamptz,
  parent_preuve jsonb,
  termine_le timestamptz,
  pdf_signe text
);
create index if not exists contrats_reference on public.contrats (reference);
alter table public.contrats enable row level security;
revoke all on public.contrats from public, anon, authenticated;
-- L'admin lit l'avancement ; le contenu, les signatures et les empreintes de liens restent côté serveur.
grant select (id, reference, essai, created_at, expire, annule_le, choix, eleve_signe_le, parent_signe_le, termine_le) on public.contrats to authenticated;
grant select, insert, update on public.contrats to service_role;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'contrats') then
    create policy "contrats : lecture par un admin" on public.contrats
      for select to authenticated using ((select public.est_admin()));
  end if;
end $$;
