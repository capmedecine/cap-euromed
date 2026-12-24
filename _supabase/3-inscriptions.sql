-- =====================================================================
-- Inscriptions reçues par la page cachée /inscription/
-- À coller dans Supabase > SQL Editor après 1-structure.sql, puis « Run ». Peut être relancé.
-- Un visiteur ne peut que déposer une inscription, par la fonction serveur « inscription » :
-- il ne peut ni lire, ni modifier, ni supprimer la table.
-- =====================================================================

create table if not exists public.inscriptions (
  reference text primary key,
  created_at timestamptz not null default now(),
  statut text not null default 'recue' check (statut in ('recue', 'contrat_envoye', 'validee', 'annulee')),
  filiere text not null check (filiere in ('medecine', 'dentaire')),
  facs text[] not null check (cardinality(facs) between 1 and 2 and facs <@ array['kosice', 'bratislava']),
  total_affiche integer not null check (total_affiche between 0 and 5000),  -- montant vu par l'étudiant, pour information
  prenom text not null check (length(prenom) between 1 and 80),
  nom text not null check (length(nom) between 1 and 80),
  naissance date not null check (naissance > '1940-01-01'),
  email text not null check (length(email) <= 160 and email ~ '^[^@\s]+@[^@\s]+$'),
  telephone text not null check (length(telephone) between 8 and 30),
  adresse text check (length(adresse) between 5 and 250),
  parent_nom text check (length(parent_nom) between 1 and 160),
  parent_email text check (length(parent_email) <= 160 and parent_email ~ '^[^@\s]+@[^@\s]+$'),
  parent_telephone text check (length(parent_telephone) between 8 and 30)
);
alter table public.inscriptions enable row level security;
revoke all on public.inscriptions from public, anon, authenticated;
grant select on public.inscriptions to authenticated;

drop policy if exists "inscriptions : lecture par un admin" on public.inscriptions;
create policy "inscriptions : lecture par un admin" on public.inscriptions
  for select to authenticated
  using ((select public.est_admin()));

create or replace function public.inscrire(d jsonb) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  ref text;
  mineur boolean := (d ->> 'naissance')::date > (current_date - interval '18 years')::date;
begin
  -- Champ invisible rempli : c'est un robot
  if coalesce(d ->> 'piege', '') <> '' then
    raise exception 'inscription refusée';
  end if;
  if (d ->> 'naissance')::date > current_date then
    raise exception 'date de naissance invalide';
  end if;
  if mineur and (d ->> 'parent_nom' is null or d ->> 'parent_email' is null or d ->> 'parent_telephone' is null) then
    raise exception 'coordonnées du parent manquantes';
  end if;
  if coalesce(trim(d ->> 'adresse'), '') = '' then
    raise exception 'adresse manquante';
  end if;
  -- Frein contre les envois en masse
  if (select count(*) from public.inscriptions where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'trop d''inscriptions, réessayer plus tard';
  end if;

  ref := 'CEM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into public.inscriptions (reference, filiere, facs, total_affiche, prenom, nom, naissance, email, telephone, adresse,
                                   parent_nom, parent_email, parent_telephone)
  values (ref, d ->> 'filiere', array(select distinct jsonb_array_elements_text(d -> 'facs')), (d ->> 'total')::integer,
          trim(d ->> 'prenom'), trim(d ->> 'nom'), (d ->> 'naissance')::date, lower(trim(d ->> 'email')), trim(d ->> 'telephone'), trim(d ->> 'adresse'),
          case when mineur then trim(d ->> 'parent_nom') end,
          case when mineur then lower(trim(d ->> 'parent_email')) end,
          case when mineur then trim(d ->> 'parent_telephone') end);
  return ref;
end;
$$;
revoke execute on function public.inscrire(jsonb) from public, anon, authenticated;
grant execute on function public.inscrire(jsonb) to service_role;  -- appelée par la fonction « inscription »
