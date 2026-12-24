// Fonction Supabase « bienvenue » : l'étudiant choisit son mot de passe avec le lien reçu par e-mail (fonction « gestion »).
// Publique : le jeton du lien fait foi. Il sert une seule fois, expire, et n'ouvre jamais un compte admin.
import { createClient } from 'npm:@supabase/supabase-js@2';

const entetes = {
  'Access-Control-Allow-Origin': 'https://cap-euromed.fr', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json',
};
const repondre = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: entetes });
const PERIME = { erreur: 'Ce lien n’est plus valable. Demande-en un nouveau à Antoine.' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: entetes });
  if (req.method !== 'POST') return repondre({ erreur: 'Méthode refusée.' }, 405);
  let jeton, mdp;
  try { ({ jeton, mdp } = JSON.parse((await req.text()).slice(0, 2000))); } catch { return repondre({ erreur: 'Demande illisible.' }, 400); }
  if (typeof jeton !== 'string' || !/^[0-9a-f]{64}$/.test(jeton)) return repondre(PERIME, 400);
  if (typeof mdp !== 'string' || mdp.length < 8 || mdp.length > 72) return repondre({ erreur: 'Le mot de passe doit faire entre 8 et 72 caractères.' }, 400);

  const base = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  const empreinte = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jeton)))].map((o) => o.toString(16).padStart(2, '0')).join('');
  const maintenant = new Date().toISOString();
  // Le jeton est consommé d'abord, en une seule requête : deux demandes simultanées ne peuvent pas passer.
  const { data: j, error } = await base.from('jetons_acces').update({ utilise: maintenant })
    .eq('empreinte', empreinte).is('utilise', null).gt('expire', maintenant).select('user_id').maybeSingle();
  if (error) { console.error('jeton', error.message); return repondre({ erreur: 'Réessaie dans un instant.' }, 500); }
  if (!j) return repondre(PERIME, 400);

  const { data: profil } = await base.from('profils').select('role').eq('id', j.user_id).maybeSingle();
  if (profil?.role !== 'etudiant') return repondre(PERIME, 400);
  const { data, error: refus } = await base.auth.admin.updateUserById(j.user_id, { password: mdp });
  if (refus) {
    console.error('mot de passe', refus.message);
    await base.from('jetons_acces').update({ utilise: null }).eq('empreinte', empreinte);
    return repondre({ erreur: 'Ce mot de passe est refusé. Choisis-en un plus long ou moins courant.' }, 400);
  }
  return repondre({ email: data.user.email });
});
