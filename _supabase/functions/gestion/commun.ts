// Outils partagés par les fonctions « gestion » (admin) et « signer » (élève et parent).
import { Buffer } from 'node:buffer';
import { inflateSync } from 'node:zlib';
import { createClient } from 'npm:@supabase/supabase-js@2';

// deno-lint-ignore no-explicit-any
export type Tout = any;
export const ORIGINE = 'https://cap-euromed.fr';
const EXPEDITEUR = 'Antoine de Cap EuroMed <antoine@cap-euromed.fr>'; // domaine à valider dans Resend
const EXPEDITEUR_TEST = 'Test Cap EuroMed <onboarding@resend.dev>';    // n'écrit qu'au titulaire du compte Resend

const entetes = {
  'Access-Control-Allow-Origin': ORIGINE, 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json',
};
const repondre = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: entetes });
export class Refus extends Error { // message destiné à la personne
  constructor(message: string, public status = 400) { super(message); }
}

export const base: Tout = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
export const lu = ({ data, error }: Tout) => { if (error) throw new Error(error.message); return data; };

/** Réception commune : POST en JSON, erreurs lisibles, rien de technique renvoyé. */
export const servir = (nom: string, traiter: (d: Tout, req: Request) => Promise<unknown>, avant?: (req: Request) => Promise<void>) => Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: entetes });
  if (req.method !== 'POST') return repondre({ erreur: 'Méthode refusée.' }, 405);
  try {
    await avant?.(req);
    const texte = await req.text();
    if (texte.length > 600_000) throw new Refus('Demande trop lourde.', 413);
    let d;
    try { d = JSON.parse(texte); } catch { throw new Refus('Demande illisible.'); }
    return repondre(await traiter(d ?? {}, req));
  } catch (e) {
    if (e instanceof Refus) return repondre({ erreur: e.message }, e.status);
    console.error(nom, (e as Error).message);
    return repondre({ erreur: 'Une erreur est survenue, rien n’est confirmé. Réessaie.' }, 500);
  }
});

const hex = (o: Uint8Array) => [...o].map((x) => x.toString(16).padStart(2, '0')).join('');
export const nouveauJeton = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export const empreinte = async (x: string | Uint8Array) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', (typeof x === 'string' ? new TextEncoder().encode(x) : x) as BufferSource)));

export async function reglages(): Promise<Record<string, string>> {
  return Object.fromEntries(lu(await base.from('contrat_reglages').select('cle, valeur')).map((l: Tout) => [l.cle, l.valeur]));
}
export const dateFr = (d = new Date()) => d.toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric' });
export async function cocher(reference: string, etape: string, d = new Date()) {
  const jour = d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  const { error } = await base.from('suivi_eleves').upsert({ reference, [etape]: jour, mis_a_jour: new Date().toISOString() });
  if (error) console.error('étape non cochée', reference, error.message); // l'action est faite : ne pas annoncer un échec
}

/** PNG en base64, de taille raisonnable (les dimensions sont lues dans l'en-tête avant tout décodage). */
export function pngValide(s: unknown): s is string {
  if (typeof s !== 'string' || s.length > 400_000 || !/^iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(s)) return false;
  // Vérification complète : une image tronquée fait tourner pdf-lib sans fin.
  try {
    const o = Buffer.from(s, 'base64');
    const [l, h, bits, couleur, entrelace] = [o.readUInt32BE(16), o.readUInt32BE(20), o[24], o[25], o[28]];
    const canaux = ({ 2: 3, 6: 4 } as Record<number, number>)[couleur];
    if (!l || !h || l > 2000 || h > 2000 || bits !== 8 || !canaux || entrelace) return false;
    const donnees: Buffer[] = [];
    let p = 8, fin = false;
    while (!fin) {
      const n = o.readUInt32BE(p), type = o.toString('latin1', p + 4, p + 8);
      if (p + 12 + n > o.length) return false;
      if (type === 'IDAT') donnees.push(o.subarray(p + 8, p + 8 + n));
      fin = type === 'IEND';
      p += 12 + n;
    }
    const attendu = h * (1 + l * canaux);
    return inflateSync(Buffer.concat(donnees), { maxOutputLength: attendu }).length === attendu;
  } catch { return false; }
}

/** essai : l'e-mail n'arrive qu'à l'agence, depuis l'adresse de test. cle : un double envoi de la même clé ne part qu'une fois. */
export async function envoyer({ essai, a, copie = false, courriel, cle, attachments, r }: { essai: boolean; a: string[]; copie?: boolean; courriel: Tout; cle: string; attachments?: Tout[]; r: Record<string, string> }) {
  const rep = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json', 'Idempotency-Key': cle },
    body: JSON.stringify({
      from: essai ? EXPEDITEUR_TEST : EXPEDITEUR, to: essai ? [r.email_agence] : a,
      ...(copie && !essai ? { bcc: [r.email_agence] } : {}), reply_to: r.email_agence,
      subject: essai ? `[Test] ${courriel.sujet}` : courriel.sujet, text: courriel.text, html: courriel.html, attachments,
    }),
  });
  if (rep.ok) return;
  const detail = (await rep.text()).slice(0, 300);
  console.error('Resend', rep.status, detail);
  if (rep.status === 403 && /domain/i.test(detail)) throw new Refus('E-mail non envoyé : le domaine cap-euromed.fr n’est pas encore validé dans Resend.');
  throw new Refus('E-mail non envoyé : le service d’envoi l’a refusé. Réessaie dans quelques minutes.');
}
