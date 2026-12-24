// Fonction Supabase « gestion » : actions du tableau « Élèves », réservées à un compte admin.
// Réglages de l'agence (RIB, signature), contrat à signer en ligne et accès à l'espace étudiant envoyés par e-mail.
// Rien ne part sans une demande explicite de l'admin pour un élève donné (mode « envoi »). Secret : RESEND_API_KEY.
import { Buffer } from 'node:buffer';
import { remplir } from '../inscription/contrat.js';
import { base, cocher, dateFr, empreinte, envoyer, lu, nouveauJeton, ORIGINE, pngValide, reglages, Refus, servir, type Tout } from './commun.ts';
import { courrielAcces, courrielContrat } from './courriels.js';
import { pdf } from './pdf.js';

const JOURS_ACCES = 7, JOURS_CONTRAT = 30; // validité des liens
const CHAMPS = ['titulaire_compte', 'iban', 'bic', 'forme_juridique', 'adresse_agence', 'numero_entreprise', 'numero_tva', 'mediateur', 'nombre_visios', 'traductions'];
// Sans ces informations, l'élève ne sait pas quel compte créditer : pas d'envoi (le test reste possible).
// Statut juridique, adresse et numéro d'entreprise ne bloquent pas : demande d'Antoine (24/12/2026), il les ajoutera plus tard. Ne pas les remettre ici sans son accord.
const OBLIGATOIRES = ['titulaire_compte', 'iban'];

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
      if (d.signature && !pngValide(d.signature)) throw new Refus('Image de signature refusée.');
      lignes.push({ cle: 'signature', valeur: d.signature });
    }
    if (lignes.length) lu(await base.from('contrat_reglages').upsert(lignes));
    return actions.reglages({});
  },
  contrat: async ({ reference, mode, id }) => {
    const i = await inscription(reference), r = await reglages();
    if (mineur(i) && !i.parent_nom) throw new Refus('Cet élève est mineur et aucun parent n’est renseigné. Il doit refaire son inscription avec les coordonnées d’un parent.');
    if (!r.signature) throw new Refus('Ajoute d’abord ta signature dans les réglages.');
    const { blocs, total } = remplir(i, r, dateFr());
    const absents = manquants(r);
    if (mode === 'envoi' && absents.length) throw new Refus('Il manque des informations obligatoires dans les réglages.');
    const essai = modeEssai(mode, true);
    const octets = await pdf(blocs, i.reference, { 1: r.signature }, essai === true);
    const fichier = Buffer.from(octets).toString('base64');
    if (essai === null) return { pdf: fichier, manquants: absents };

    const jeton = nouveauJeton();
    const contenu = {
      blocs, total, signature: r.signature, prenom: i.prenom, nom: i.nom, email: i.email,
      parent: i.parent_nom ? { nom: i.parent_nom, email: i.parent_email } : null,
      rib: { titulaire_compte: r.titulaire_compte, iban: r.iban, bic: r.bic },
    };
    const c = lu(await base.from('contrats').insert({
      reference: i.reference, essai, contenu, pdf_envoye: fichier, empreinte: await empreinte(octets),
      jeton_eleve: await empreinte(jeton), expire: new Date(Date.now() + JOURS_CONTRAT * 864e5).toISOString(),
    }).select('id').single());
    try {
      await envoyer({
        essai, r, a: [i.email], copie: false, cle: cle('contrat', mode, i, id),
        courriel: courrielContrat(contenu, i.reference, `${ORIGINE}/signer/#${jeton}`, JOURS_CONTRAT),
        attachments: [{ filename: `Contrat ${i.reference}.pdf`, content: fichier }],
      });
    } catch (e) {
      await base.from('contrats').update({ annule_le: new Date().toISOString() }).eq('id', c.id);
      throw e;
    }
    if (!essai) {
      // L'ancien lien ne marche plus : un seul contrat à signer à la fois
      const { error } = await base.from('contrats').update({ annule_le: new Date().toISOString() })
        .eq('reference', i.reference).eq('essai', false).is('termine_le', null).is('annule_le', null).neq('id', c.id);
      if (error) console.error('ancien contrat non remplacé', i.reference, error.message);
      await noter(i, 'contrat', [i.email]);
      await cocher(i.reference, 'contrat_envoye');
    }
    return { ok: true };
  },
  'contrat-signe': async ({ reference }) => {
    const c = lu(await base.from('contrats').select('pdf_signe').eq('reference', String(reference)).eq('essai', false)
      .not('termine_le', 'is', null).order('termine_le', { ascending: false }).limit(1).maybeSingle());
    if (!c?.pdf_signe) throw new Refus('Aucun contrat signé en ligne pour cet élève.');
    return { pdf: c.pdf_signe };
  },
  acces: async ({ reference, mode, id }) => {
    const i = await inscription(reference), r = await reglages(), essai = modeEssai(mode) === true;
    const lien = `${ORIGINE}/espace-etudiant/app/#/bienvenue/${essai ? 'test' : await jetonAcces(i)}`;
    await envoyer({ essai, r, a: [i.email], courriel: courrielAcces(i, lien, JOURS_ACCES), cle: cle('acces', mode, i, id) });
    if (!essai) {
      await noter(i, 'acces', [i.email]);
      await cocher(i.reference, 'acces');
    }
    return { ok: true };
  },
};

servir('gestion', (d) => {
  if (!Object.hasOwn(actions, d.action)) throw new Refus('Action inconnue.');
  return actions[d.action](d);
}, async (req) => {
  const jeton = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, '');
  const { data: qui } = jeton ? await base.auth.getUser(jeton) : { data: null };
  const profil = qui?.user && lu(await base.from('profils').select('role').eq('id', qui.user.id).maybeSingle());
  if (profil?.role !== 'admin') throw new Refus('Réservé à l’administrateur.', 403);
});

/** true = test, false = envoi réel, null = simple aperçu. */
function modeEssai(mode: unknown, apercu = false) {
  if (mode === 'test') return true;
  if (mode === 'envoi') return false;
  if (apercu && mode === 'apercu') return null;
  throw new Refus('Mode inconnu.');
}
const cle = (type: string, mode: string, i: Tout, id: unknown) => `${type}-${mode}-${i.reference}-${String(id).slice(0, 60)}`;
const manquants = (r: Record<string, string>) => [...OBLIGATOIRES, 'signature'].filter((c) => !(r[c] ?? '').trim());
async function noter(i: Tout, type: string, destinataires: string[]) {
  const { error } = await base.from('envois').insert({ reference: i.reference, type, destinataires });
  if (error) console.error('envoi non noté', i.reference, error.message);
}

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

/** Compte créé si besoin, puis lien personnel : seule l'empreinte du jeton est gardée. */
async function jetonAcces(i: Tout) {
  let compte = lu(await base.from('profils').select('id, role').eq('email', i.email.toLowerCase()).maybeSingle());
  if (compte?.role === 'admin') throw new Refus('Cette adresse est celle d’un compte administrateur.');
  if (!compte) {
    const cree = lu(await base.auth.admin.createUser({ email: i.email, email_confirm: true, user_metadata: { nom: `${i.prenom} ${i.nom}` } }));
    compte = { id: cree.user.id };
  }
  const jeton = nouveauJeton();
  lu(await base.from('jetons_acces').insert({ empreinte: await empreinte(jeton), user_id: compte.id, expire: new Date(Date.now() + JOURS_ACCES * 864e5).toISOString() }));
  return jeton;
}
