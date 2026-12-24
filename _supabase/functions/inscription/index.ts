// Fonction Supabase « inscription » : enregistre l'inscription, remplit le contrat et l'envoie à Antoine.
// L'étudiant ne reçoit rien ici : Antoine relit le contrat, puis le lui envoie.
// Secrets : RESEND_API_KEY (à créer), les autres sont fournis par Supabase. Réglages : table contrat_reglages.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { zipSync } from 'npm:fflate@0.8.2';
import { encodeBase64 } from 'jsr:@std/encoding@1/base64';
import { docx, remplir } from './contrat.js';

const ORIGINE = 'https://cap-euromed.fr';
const entetes = {
  'Access-Control-Allow-Origin': ORIGINE, 'Access-Control-Allow-Headers': 'content-type, apikey',
  'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json',
};
const repondre = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: entetes });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: entetes });
  if (req.method !== 'POST') return repondre({ erreur: 'méthode refusée' }, 405);
  const texte = await req.text();
  if (texte.length > 5000) return repondre({ erreur: 'demande trop longue' }, 413);

  let d;
  try { d = JSON.parse(texte).d; } catch { return repondre({ erreur: 'demande illisible' }, 400); }

  const base = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: reference, error } = await base.rpc('inscrire', { d });
  if (error || !reference) {
    console.error('inscription refusée', error?.message);
    return repondre({ erreur: 'inscription refusée' }, 400);
  }

  // L'inscription est enregistrée : un problème d'e-mail ne doit plus la faire échouer pour l'étudiant.
  let envoye = false;
  try {
    envoye = await envoyerContrat(base, reference);
  } catch (e) {
    console.error('contrat non envoyé', reference, (e as Error).message);
  }
  await base.from('inscriptions').update({ contrat_recu: envoye }).eq('reference', reference);
  return repondre({ reference });
});

// deno-lint-ignore no-explicit-any
async function envoyerContrat(base: any, reference: string) {
  const [ins, reg] = await Promise.all([
    base.from('inscriptions').select('*').eq('reference', reference).single(),
    base.from('contrat_reglages').select('cle, valeur'),
  ]);
  if (ins.error || reg.error) throw new Error((ins.error ?? reg.error).message);
  const reglages = Object.fromEntries(reg.data.map((l: { cle: string; valeur: string }) => [l.cle, l.valeur]));
  const i = ins.data;
  const { corps, manquants, total } = remplir(i, reglages);
  const lignes = [
    `Nouvelle inscription : ${i.prenom} ${i.nom}`, `Référence : ${reference}`, `Total : ${total} €`,
    `E-mail : ${i.email}`, `Téléphone : ${i.telephone}`,
    ...(i.parent_nom ? [`Étudiant mineur. Parent : ${i.parent_nom}, ${i.parent_email}, ${i.parent_telephone}`] : []),
    '', 'Le contrat rempli est en pièce jointe (Word). Relis-le avant de l’envoyer à l’étudiant.',
    ...(manquants.length ? ['', `Infos non renseignées, donc absentes du contrat : ${manquants.join(', ')}.`] : []),
  ];
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Inscriptions Cap EuroMed <onboarding@resend.dev>', to: [reglages.email_agence],
      subject: `Contrat à relire : ${i.prenom} ${i.nom} (${reference})`, text: lignes.join('\n'),
      attachments: [{ filename: `Contrat ${reference}.docx`, content: encodeBase64(docx(corps, zipSync)) }],
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status} : ${(await r.text()).slice(0, 300)}`);
  return true;
}
