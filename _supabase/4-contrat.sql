-- =====================================================================
-- Contrat rempli automatiquement (fonction « inscription »)
-- À lancer après 3-inscriptions.sql. Peut être relancé : les réglages déjà saisis sont gardés.
-- =====================================================================
alter table public.inscriptions add column if not exists adresse text check (length(adresse) between 5 and 250);
alter table public.inscriptions add column if not exists contrat_recu boolean not null default false;  -- e-mail parti vers Antoine

-- Informations de l'agence imprimées dans le contrat. Privé : RIB et adresse ne vont jamais dans le dépôt.
-- À remplir dans Table Editor > contrat_reglages. Une valeur vide n'apparaît pas dans le contrat.
create table if not exists public.contrat_reglages (cle text primary key, valeur text not null default '');
alter table public.contrat_reglages enable row level security;
revoke all on public.contrat_reglages from public, anon, authenticated;
grant select on public.contrat_reglages to service_role;
grant select, update on public.inscriptions to service_role;

insert into public.contrat_reglages (cle, valeur) values
  ('forme_juridique', ''), ('adresse_agence', ''), ('numero_entreprise', ''), ('numero_tva', ''), ('email_agence', ''),
  ('titulaire_compte', ''), ('iban', ''), ('bic', ''), ('mediateur', ''), ('nombre_visios', ''), ('traductions', 'incluses'),
  ('rentree', 'septembre 2027'), ('prix_accompagnement', '250'), ('prix_examen_kosice', '30'), ('prix_examen_bratislava', '30')
on conflict (cle) do nothing;
