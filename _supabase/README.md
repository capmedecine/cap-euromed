# Espace étudiant : base Supabase

L'espace étudiant (`/espace-etudiant/app/`, page cachée tant que le bouton du site mène à « En construction »)
est une page statique du site : `_layouts/espace.html`, `assets/js/espace.js`, `assets/css/espace.css`,
et la bibliothèque `assets/js/vendor/supabase-2.119.0.js`. Les comptes et les données sont chez Supabase.

## Installation (une fois)
1. Créer un projet Supabase (région Europe, par exemple Paris).
2. SQL Editor : coller `1-structure.sql`, Run. Puis les scripts des questions `2-questions-chimie.sql` et `2-questions-biologie.sql`
   (fournis à part : la banque de l'UPJŠ ne doit pas être dans ce dépôt public), Run.
3. Authentication > Sign In / Providers : désactiver « Allow new users to sign up » (accès sur invitation seulement).
4. Authentication > URL Configuration : Site URL = `https://cap-euromed.fr/espace-etudiant/app/`,
   et la même adresse dans Redirect URLs.
5. Project Settings > API : recopier l'URL du projet et la clé « anon public » dans `_config.yml`
   (`supabase_url`, `supabase_anon_key`). La clé anon est publique par conception : les règles RLS protègent les données.
6. S'inviter (Authentication > Users > Invite user), puis passer son compte en admin avec la dernière ligne de `1-structure.sql`.

## Au quotidien
- Ajouter un étudiant : bouton « Envoyer l'accès par e-mail » dans son dossier (onglet « Élèves »).
- Retirer un accès : Authentication > Users > supprimer le compte (sa progression est supprimée avec).
- Mettre à jour ou ajouter des questions : relancer un script `2-questions-<matière>.sql` (il met à jour sans doublon).
  Une matière apparaît dans le sélecteur de l'espace dès qu'elle a des questions.
- Plan gratuit : le projet se met en pause après 7 jours sans activité ; le relancer depuis le tableau de bord Supabase.

## Sécurité (RLS)
- Sans compte : aucune donnée lisible.
- Étudiant : lit les questions complètes, sa propre progression et ses propres examens blancs.
- Admin (`profils.role = 'admin'`) : lit aussi la progression et les examens de tous (onglet « Suivi des étudiants »).

## Inscriptions (page cachée `/inscription/`)
- Installation : lancer `3-inscriptions.sql` puis `4-contrat.sql`, déployer `functions/inscription` (sans vérification JWT),
  créer le secret `RESEND_API_KEY` (compte Resend ouvert avec l'adresse qui reçoit les contrats).
- À chaque inscription : enregistrement, contrat Word rempli, e-mail à l'adresse `email_agence`. L'étudiant ne reçoit rien automatiquement.
- Infos de l'agence, RIB et prix du contrat : Table Editor > `contrat_reglages`. Prix à garder identiques à `_data/inscription.yml`.
- Texte du contrat : `functions/inscription/contrat.js`, à redéployer après modification.
- Envoyer le contrat signé, le RIB et l'accès : depuis le dossier de l'élève. Fonctions `gestion` et `bienvenue` (sans vérification JWT :
  elles contrôlent elles-mêmes l'admin ou le jeton), `6-envois.sql`, domaine `cap-euromed.fr` validé dans Resend. Le bouton « M'envoyer un test » marche sans le domaine.
- Contrat signé en ligne : l'e-mail mène à `/signer/`. Fonction publique `signer` (le lien fait foi), table `contrats` (`7-contrats.sql`) qui garde
  le PDF présenté, le PDF signé et les preuves. « M'envoyer un test » crée un contrat d'essai complet, signable, marqué « sans valeur ».
- Déployer une fonction : la déployée importe `index.ts` depuis GitHub avec un numéro de commit ; changer ce numéro et redéployer.
- Suivre chaque élève : onglet « Élèves » de l'espace étudiant, visible par un admin (`5-suivi.sql`, `assets/js/eleves.js`).
- Voir les inscriptions : Table Editor > `inscriptions`. `contrat_recu` à faux = l'e-mail n'est pas parti.
- Un visiteur peut seulement déposer une inscription, jamais lire la table.
- Projet Supabase en pause : l'enregistrement échoue et la page propose l'envoi par WhatsApp. Le relancer avant d'envoyer le lien.
