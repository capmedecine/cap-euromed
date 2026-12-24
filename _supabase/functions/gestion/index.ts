// Fonction Supabase « gestion » : actions du tableau « Élèves », réservées à un compte admin.
// Réglages de l'agence (RIB, signature), contrat signé en PDF et accès à l'espace étudiant envoyés par e-mail.
// Rien ne part sans une demande explicite de l'admin pour un élève donné (mode « envoi »). Secret : RESEND_API_KEY.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { Buffer } from 'node:buffer';
import { remplir } from '../inscription/contrat.js';
import { courrielAcces, courrielContrat } from './courriels.js';
import { pdf } from './pdf.js';

const ORIGINE = 'https://cap-euromed.fr';
const EXPEDITEUR = 'Antoine de Cap EuroMed <antoine@cap-euromed.fr>'; // domaine à valider dans Resend
const EXPEDITEUR_TEST = 'Test Cap EuroMed <onboarding@resend.dev>';    // n'écrit qu'au titulaire du compte Resend
const JOURS = 7; // validité du lien d'accès
const CHAMPS = ['titulaire_compte', 'iban', 'bic', 'forme_juridique', 'adresse_agence', 'numero_entreprise', 'numero_tva', 'mediateur', 'nombre_visios', 'traductions'];
// Sans ces informations, l'élève ne sait pas quel compte créditer : pas d'envoi.
// Statut juridique, adresse et numéro d'entreprise ne bloquent plus (choix d'Antoine, 24/12/2026) : vides, ils disparaissent du contrat.
const OBLIGATOIRES = ['titulaire_compte', 'iban'];

const entetes = {
  'Access-Control-Allow-Origin': ORIGINE, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json',
};
const repondre = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: entetes });
class Refus extends Error {} // message destiné à l'admin

// deno-lint-ignore no-explicit-any
type Tout = any;
const base: Tout = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const lu = ({ data, error }: Tout) => { if (error) throw new Error(error.message); return data; };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: entetes });
  if (req.method !== 'POST') return repondre({ erreur: 'Méthode refusée.' }, 405);
  try {
    const jeton = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, '');
    const { data: qui } = jeton ? await base.auth.getUser(jeton) : { data: null };
    const profil = qui?.user && lu(await base.from('profils').select('role').eq('id', qui.user.id).maybeSingle());
    if (profil?.role !== 'admin') return repondre({ erreur: 'Réservé à l’administrateur.' }, 403);

    const texte = await req.text();
    if (texte.length > 600_000) throw new Refus('Demande trop lourde.');
    const d = JSON.parse(texte);
    const action = Object.hasOwn(actions, d.action) ? actions[d.action] : null;
    if (!action) throw new Refus('Action inconnue.');
    return repondre(await action(d));
  } catch (e) {
    if (e instanceof Refus) return repondre({ erreur: e.message }, 400);
    console.error('gestion', (e as Error).message);
    return repondre({ erreur: 'Une erreur est survenue, rien n’est confirmé. Réessaie.' }, 500);
  }
});

const actions: Record<string, (d: Tout) => Promise<unknown>> = {
  reglages: async () => {
    const r = await reglages();
    return { valeurs: Object.fromEntries(CHAMPS.map((c) => [c, r[c] ?? ''])), signature: r.signature ?? '', manquants: manquants(r) };
  },
  'enregistrer-reglages': async (d) => {
    const lignes: { cle: string; valeur: string }[] = [];
    for (const c of CHAMPS) if (typeof d.valeurs?.[c] === 'string') lignes.push({ cle: c, valeur: d.valeurs[c].trim().slice(0, 300) });
    const iban = lignes.find((l) => l.cle === 'iban');
    if (iban?.valeur) {
      if (!ibanValide(iban.valeur)) throw new Refus('Cet IBAN n’est pas valide. Vérifie-le chiffre par chiffre.');
      iban.valeur = iban.valeur.replace(/\s/g, '').toUpperCase().replace(/(.{4})(?=.)/g, '$1 ');
    }
    const bic = lignes.find((l) => l.cle === 'bic');
    if (bic?.valeur && !/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic.valeur = bic.valeur.replace(/\s/g, '').toUpperCase())) throw new Refus('Ce BIC n’est pas valide.');
    if (typeof d.signature === 'string') {
      // PNG seulement (en-tête « iVBORw0KGgo » en base64)
      if (d.signature && (!/^iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(d.signature) || d.signature.length > 400_000)) throw new Refus('Image de signature refusée.');
      lignes.push({ cle: 'signature', valeur: d.signature });
    }
    if (lignes.length) lu(await base.from('contrat_reglages').upsert(lignes));
    return actions.reglages({});
  },
  contrat: async ({ reference, mode, id }) => {
    const i = await inscription(reference), r = await reglages();
    if (mineur(i) && !i.parent_nom) throw new Refus('Cet élève est mineur et aucun parent n’est renseigné. Il doit refaire son inscription avec les coordonnées d’un parent.');
    if (!r.signature) throw new Refus('Ajoute d’abord ta signature dans les réglages.');
    const jour = new Date().toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric' });
    const { blocs, total } = remplir(i, r, jour);
    const absents = manquants(r);
    if (mode === 'envoi' && absents.length) throw new Refus('Il manque des informations obligatoires dans les réglages.');
    const fichier = Buffer.from(await pdf(blocs, i.reference, r.signature)).toString('base64');
    if (mode === 'apercu') return { pdf: fichier, manquants: absents };
    const destinataires = [i.email, ...(i.parent_email ? [i.parent_email] : [])];
    await envoyer(mode, id, i, r, destinataires, courrielContrat(i, total, r), 'contrat', [{ filename: `Contrat ${i.reference}.pdf`, content: fichier }]);
    if (mode === 'envoi') await cocher(i.reference, 'contrat_envoye');
    return { ok: true };
  },
  acces: async ({ reference, mode, id }) => {
    const i = await inscription(reference), r = await reglages();
    let lien = `${ORIGINE}/espace-etudiant/app/#/bienvenue/test`;
    if (mode === 'envoi') lien = `${ORIGINE}/espace-etudiant/app/#/bienvenue/${await nouveauJeton(i)}`;
    await envoyer(mode, id, i, r, [i.email], courrielAcces(i, lien, JOURS), 'acces');
    if (mode === 'envoi') await cocher(i.reference, 'acces');
    return { ok: true };
  },
};

async function reglages(): Promise<Record<string, string>> {
  return Object.fromEntries(lu(await base.from('contrat_reglages').select('cle, valeur')).map((l: Tout) => [l.cle, l.valeur]));
}
const manquants = (r: Record<string, string>) => [...OBLIGATOIRES, 'signature'].filter((c) => !(r[c] ?? '').trim());

function ibanValide(brut: string) {
  const s = brut.replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  let reste = 0;
  for (const c of s.slice(4) + s.slice(0, 4)) for (const n of String(parseInt(c, 36))) reste = (reste * 10 + Number(n)) % 97;
  return reste === 1;
}

const mineur = (i: Tout) => {
  const limite = new Date();
  limite.setFullYear(limite.getFullYear() - 18);
  return i.naissance > limite.toISOString().slice(0, 10);
};
async function inscription(reference: unknown) {
  const i = lu(await base.from('inscriptions').select('*').eq('reference', String(reference)).maybeSingle());
  if (!i) throw new Refus('Dossier introuvable.');
  const s = lu(await base.from('suivi_eleves').select('annule, naissance_corrigee').eq('reference', i.reference).maybeSingle());
  if (s?.annule) throw new Refus('Ce dossier est annulé. Rouvre-le avant d’envoyer un e-mail.');
  // Date corrigée par l'admin : c'est elle qui décide si un parent signe.
  if (s?.naissance_corrigee) i.naissance = s.naissance_corrigee;
  if (!mineur(i)) i.parent_nom = i.parent_email = i.parent_telephone = null;
  return i;
}
const cocher = async (reference: string, etape: string) => {
  const jour = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  const { error } = await base.from('suivi_eleves').upsert({ reference, [etape]: jour, mis_a_jour: new Date().toISOString() });
  if (error) console.error('étape non cochée', reference, error.message); // l'e-mail est parti : ne pas annoncer un échec
};

/** Compte créé si besoin, puis lien personnel : seule l'empreinte du jeton est gardée. */
async function nouveauJeton(i: Tout) {
  let compte = lu(await base.from('profils').select('id, role').eq('email', i.email.toLowerCase()).maybeSingle());
  if (compte?.role === 'admin') throw new Refus('Cette adresse est celle d’un compte administrateur.');
  if (!compte) {
    const cree = lu(await base.auth.admin.createUser({ email: i.email, email_confirm: true, user_metadata: { nom: `${i.prenom} ${i.nom}` } }));
    compte = { id: cree.user.id };
  }
  const jeton = [...crypto.getRandomValues(new Uint8Array(32))].map((o) => o.toString(16).padStart(2, '0')).join('');
  const empreinte = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jeton)))].map((o) => o.toString(16).padStart(2, '0')).join('');
  lu(await base.from('jetons_acces').insert({ empreinte, user_id: compte.id, expire: new Date(Date.now() + JOURS * 864e5).toISOString() }));
  return jeton;
}

async function envoyer(mode: string, id: unknown, i: Tout, r: Record<string, string>, destinataires: string[], c: Tout, type: string, attachments?: Tout[]) {
  if (mode !== 'envoi' && mode !== 'test') throw new Refus('Mode inconnu.');
  const reel = mode === 'envoi';
  const rep = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: {
      Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json',
      'Idempotency-Key': `${type}-${mode}-${i.reference}-${String(id).slice(0, 60)}`, // un double clic n'envoie qu'un e-mail
    },
    body: JSON.stringify({
      from: reel ? EXPEDITEUR : EXPEDITEUR_TEST, to: reel ? destinataires : [r.email_agence],
      ...(reel && type === 'contrat' ? { bcc: [r.email_agence] } : {}), reply_to: r.email_agence,
      subject: reel ? c.sujet : `[Test] ${c.sujet}`, text: c.text, html: c.html, attachments,
    }),
  });
  if (!rep.ok) {
    const detail = (await rep.text()).slice(0, 300);
    console.error('Resend', rep.status, detail);
    if (rep.status === 403 && /domain/i.test(detail)) throw new Refus('E-mail non envoyé : le domaine cap-euromed.fr n’est pas encore validé dans Resend.');
    throw new Refus('E-mail non envoyé : le service d’envoi l’a refusé. Réessaie dans quelques minutes.');
  }
  if (!reel) return;
  const { error } = await base.from('envois').insert({ reference: i.reference, type, destinataires });
  if (error) console.error('envoi non noté', i.reference, error.message);
}
