// Fonction Supabase « signer » : page /signer/, ouverte avec le lien personnel reçu par e-mail.
// L'élève lit son contrat, fait son choix de l'article 8 et signe. S'il est mineur, son parent reçoit ensuite son propre lien.
// Quand tout le monde a signé : PDF final avec page de preuve, envoyé à chacun, et étape cochée dans le tableau « Élèves ».
import { Buffer } from 'node:buffer';
import { base, cocher, dateFr, empreinte, envoyer, lu, nouveauJeton, ORIGINE, pngValide, reglages, Refus, servir, type Tout } from '../gestion/commun.ts';
import { courrielParent, courrielSigne } from '../gestion/courriels.js';
import { pdf } from '../gestion/pdf.js';

const PERIME = 'Ce lien n’est plus valable. Réponds à l’e-mail reçu pour en demander un nouveau.';
const heureFr = (d: Date) => `${dateFr(d)} à ${d.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;

servir('signer', async (d, req) => {
  if (typeof d.jeton !== 'string' || !/^[0-9a-f]{64}$/.test(d.jeton)) throw new Refus(PERIME);
  const e = await empreinte(d.jeton);
  let role = 'eleve';
  let c = lu(await base.from('contrats').select('*').eq('jeton_eleve', e).maybeSingle());
  if (!c) { role = 'parent'; c = lu(await base.from('contrats').select('*').eq('jeton_parent', e).maybeSingle()); }
  if (!c || c.annule_le || new Date(c.expire) < new Date()) throw new Refus(PERIME);
  if (!c.termine_le) {
    const s = lu(await base.from('suivi_eleves').select('annule').eq('reference', c.reference).maybeSingle());
    if (s?.annule) throw new Refus(PERIME);
  }
  if (d.action === 'lire') return etat(c, role);
  if (d.action === 'signer') return await signer(c, role, d, req);
  throw new Refus('Action inconnue.');
});

function etat(c: Tout, role: string) {
  const k = c.contenu;
  return {
    role, essai: c.essai, reference: c.reference, prenom: k.prenom, nom: k.nom, parent: k.parent?.nom ?? null, total: k.total,
    choix: c.choix, signe: Boolean(c[`${role}_signe_le`]), termine: Boolean(c.termine_le), rib: k.rib,
    blocs: k.blocs, pdf: c.pdf_signe ?? c.pdf_envoye,
  };
}

async function signer(c: Tout, role: string, d: Tout, req: Request) {
  if (c[`${role}_signe_le`]) return etat(c, role); // déjà fait (double clic, page rouverte)
  if (d.accord !== true) throw new Refus('Coche la case pour confirmer que tu as lu le contrat.');
  if (!pngValide(d.signature)) throw new Refus('Ta signature n’a pas pu être lue. Recommence.');
  if (role === 'eleve' && d.choix !== 1 && d.choix !== 2) throw new Refus('Fais ton choix pour le délai de 14 jours.');
  const k = c.contenu, le = new Date(), dernier = role === 'parent' || !k.parent;
  const champs: Tout = {
    [`${role}_signe_le`]: le.toISOString(),
    [`${role}_preuve`]: {
      signature: d.signature, email: role === 'eleve' ? k.email : k.parent.email,
      ip: (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim().slice(0, 60), navigateur: (req.headers.get('user-agent') ?? '').slice(0, 300),
    },
    ...(role === 'eleve' ? { choix: d.choix } : {}),
  };
  const jeton = dernier ? '' : nouveauJeton();
  if (jeton) champs.jeton_parent = await empreinte(jeton);
  const complet = { ...c, ...champs };
  if (dernier) {
    // Le PDF est fait avant d'enregistrer : une image illisible ne laisse pas un contrat à moitié signé
    try { champs.pdf_signe = complet.pdf_signe = Buffer.from(await pdfSigne(complet)).toString('base64'); }
    catch (e) { console.error('pdf signé', c.reference, (e as Error).message); throw new Refus('Ta signature n’a pas pu être lue. Efface-la et recommence.'); }
    champs.termine_le = complet.termine_le = le.toISOString();
  }
  // Une seule signature par personne, même avec deux demandes simultanées
  const fait = lu(await base.from('contrats').update(champs).eq('id', c.id).is(`${role}_signe_le`, null).is('annule_le', null).select('id').maybeSingle());
  if (!fait) return etat(lu(await base.from('contrats').select('*').eq('id', c.id).single()), role);

  // La signature est enregistrée : un e-mail en échec ne doit pas l'annuler.
  const r = await reglages();
  let courriel = true;
  try {
    if (dernier) {
      if (!c.essai) await cocher(c.reference, 'contrat_signe', le);
      await envoyer({
        essai: c.essai, r, a: [k.email, ...(k.parent ? [k.parent.email] : [])], copie: true, cle: `signe-${c.id}`,
        courriel: courrielSigne(k, c.reference), attachments: [{ filename: `Contrat signé ${c.reference}.pdf`, content: complet.pdf_signe }],
      });
    } else {
      await envoyer({
        essai: c.essai, r, a: [k.parent.email], cle: `parent-${c.id}`, courriel: courrielParent(k, c.reference, `${ORIGINE}/signer/#${jeton}`),
        attachments: [{ filename: `Contrat ${c.reference}.pdf`, content: c.pdf_envoye }],
      });
    }
  } catch (e) {
    console.error('e-mail après signature', c.reference, (e as Error).message);
    courriel = false;
    if (!dernier) { // sans e-mail, le parent n'aurait jamais son lien : l'élève pourra signer de nouveau
      await base.from('contrats').update({ eleve_signe_le: null, eleve_preuve: null, choix: null, jeton_parent: null }).eq('id', c.id);
      throw new Refus('L’e-mail pour ton parent n’est pas parti. Réessaie dans quelques minutes.');
    }
  }
  return { ...etat(complet, role), courriel };
}

/** Contrat complété : choix coché, dates et signatures posées, puis page de preuve. */
function pdfSigne(c: Tout) {
  const k = c.contenu, signataires = [
    { colonne: 2, nom: `${k.prenom} ${k.nom}`, qui: 'l’Étudiant', le: new Date(c.eleve_signe_le), p: c.eleve_preuve },
    ...(k.parent ? [{ colonne: 3, nom: k.parent.nom, qui: 'représentant légal', le: new Date(c.parent_signe_le), p: c.parent_preuve }] : []),
  ];
  let n = 0;
  const blocs = k.blocs.map((b: Tout) => {
    if (b.type === 'boite') return { ...b, lignes: b.lignes.map((l: string) => (l.startsWith('☐') && ++n === c.choix ? l.replace('☐', '☒') : l)) };
    if (b.type === 'signatures') return { ...b, lignes: b.lignes.map((l: string[], i: number) => (i === 2 ? l.map((x, j) => (j > 1 ? dateFr(signataires[j - 2].le) : x)) : l)) };
    return b;
  });
  const par = (texte: string, marque = '') => ({ type: 'par', texte, marque });
  blocs.push(
    par('## Preuve de signature électronique', '%'),
    par(`Contrat n° ${c.reference}, signé en ligne sur cap-euromed.fr. Heures de Paris.`),
    par(`Cap EuroMed : contrat signé par Antoine Fontana et envoyé le ${heureFr(new Date(c.created_at))}.`),
    ...signataires.map((s) => par(`${s.nom}, ${s.qui} : signé le ${heureFr(s.le)}, avec le lien personnel envoyé à ${s.p.email}${s.p.ip ? `, depuis l’adresse IP ${s.p.ip}` : ''}.`)),
    par('Empreinte SHA-256 du contrat présenté à la signature :'), par(c.empreinte),
  );
  return pdf(blocs, c.reference, Object.fromEntries([[1, k.signature], ...signataires.map((s) => [s.colonne, s.p.signature])]), c.essai);
}
