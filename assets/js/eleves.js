/* Tableau « Élèves » de l'espace étudiant, réservé à l'admin : avancement de chaque inscription.
   Chargé par espace.js seulement pour un compte admin. Tables : _supabase/3-inscriptions.sql et 5-suivi.sql.
   Tarifs et dates des facs : _data/inscription.yml (transmis par _layouts/espace.html). */

const T = window.ESPACE_CONFIG?.tarifs || { agence: 0, filieres: [], facs: [] };
const FACS = Object.fromEntries(T.facs.map((f) => [f.id, f]));
const FILIERES = Object.fromEntries(T.filieres.map((f) => [f.id, f.nom]));
const LIEN = 'https://cap-euromed.fr/inscription/';

let ctx = null;            // { sb, esc, message, monter } fournis par espace.js
let eleves = null, attendus = [];
let filtre = 'tous', cherche = '';
let envois = [];
let panneau = null;        // envoi en préparation : { ref, type, id, etat, url, manquants }
let noteEnAttente = null;  // { e, t } : note tapée, pas encore envoyée

/* ---------- Dates ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const auj = () => iso(new Date());
const date = (s) => new Date(`${s}T12:00:00`);
const jours = (a, b) => Math.round((date(b) - date(a)) / 864e5);
const fmt = (s, o = { day: 'numeric', month: 'long' }) => date(s).toLocaleDateString('fr-FR', o).replace(/^1 /, '1er ');
const LONG = { day: 'numeric', month: 'long', year: 'numeric' };
const age = (s) => { const t = auj(); return t.slice(0, 4) - s.slice(0, 4) - (t.slice(5) < s.slice(5) ? 1 : 0); };
const dans = (n) => (n < 0 ? 'dépassée' : n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`);

/* Fin du délai de rétractation : 14 jours après la signature, repoussée au premier jour ouvrable. */
function paques(a) {
  const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4;
  const g = Math.floor((8 * c + 13) / 25), h = (19 * b + c - e - g + 15) % 30, i = Math.floor(d / 4), k = d % 4;
  const l = (32 + 2 * f + 2 * i - h - k) % 7, m = Math.floor((b + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(a, Math.floor(n / 31) - 1, (n % 31) + 1, 12);
}
function ferie(d) {
  if (['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].includes(iso(d).slice(5))) return true;
  return [1, 39, 50].includes(Math.round((d - paques(d.getFullYear())) / 864e5));
}
function finRetractation(signe) {
  const d = date(signe);
  d.setDate(d.getDate() + 14);
  while (d.getDay() % 6 === 0 || ferie(d)) d.setDate(d.getDate() + 1);
  return iso(d);
}
const texteRetractation = (e) => {
  const r = finRetractation(e.s.contrat_signe);
  return `${r >= auj() ? 'Rétractation possible jusqu’au' : 'Délai de rétractation terminé le'} ${fmt(r)}.`;
};

/* ---------- État d'un dossier ---------- */
const session = (e, f) => FACS[f].sessions[e.s[`session_${f}`] || 0];
const facs = (e) => e.facs.filter((f) => FACS[f]).sort((a, b) => session(e, a).limite.localeCompare(session(e, b).limite));
const aVerser = (e) => facs(e).filter((f) => !e.s[`verse_${f}`]);
const fraisDus = (e) => Math.max(0, e.total_affiche - T.agence);  // montant annoncé à l'inscription
const reste = (e) => (e.s.paye_agence ? 0 : T.agence) + (e.s.paye_examen ? 0 : fraisDus(e));
const acces = (e) => !!e.s.acces || !!e.compte;
const naissance = (e) => e.s.naissance_corrigee || e.naissance;  // la date corrigée par l'admin l'emporte
const mineur = (e) => age(naissance(e)) < 18;
const limite = (e) => { const f = aVerser(e)[0]; return e.s.annule || !f ? null : session(e, f).limite; };
const etapes = (e) => [
  ['Inscription', 1, 1],
  ['Contrat', !!e.s.contrat_envoye + !!e.s.contrat_signe, 2],
  ['Paiement', !!e.s.paye_agence + !!e.s.paye_examen, 2],
  ['Accès', +acces(e), 1],
  ['Facs', facs(e).length - aVerser(e).length, facs(e).length],
];
/* Prochaine action : qui doit agir, quoi, et la case correspondante. */
function suite(e) {
  const s = e.s;
  if (s.annule) return { qui: 'annule', quoi: 'Dossier annulé' };
  if (!s.contrat_envoye && !s.contrat_signe) return { qui: 'toi', quoi: 'Envoyer le contrat', champ: 'contrat_envoye' };
  if (!s.contrat_signe) {
    const n = jours(s.contrat_envoye, auj());
    return { qui: 'eleve', quoi: `Contrat à signer, envoyé ${n > 1 ? `il y a ${n} jours` : n === 1 ? 'hier' : 'aujourd’hui'}` };
  }
  if (reste(e)) return { qui: 'eleve', quoi: `Virement de ${reste(e)} € à recevoir${s.paye_agence ? ' (examen)' : s.paye_examen ? ' (agence)' : ''}` };
  if (!acces(e)) return { qui: 'toi', quoi: 'Ouvrir l’accès au site', champ: 'acces' };
  const v = aVerser(e), f = v.find((x) => (session(e, x).ouvre || '') <= auj());
  if (f) return { qui: 'toi', quoi: `Verser ${FACS[f].cout_fac} € à ${FACS[f].ville} avant le ${fmt(session(e, f).limite)}`, champ: `verse_${f}` };
  if (v.length) return { qui: 'pause', quoi: `${FACS[v[0]].ville} ouvre les candidatures le ${fmt(session(e, v[0]).ouvre)}` };
  return { qui: 'fini', quoi: 'Tout est en ordre' };
}
const QUI = { toi: 'À toi de jouer', eleve: 'On attend l’élève', pause: 'Rien à faire pour l’instant', fini: 'Dossier complet', annule: 'Annulé' };
const ORDRE = ['toi', 'eleve', 'pause', 'fini', 'annule'];
const FILTRES = [
  ['tous', 'Tous', (q) => q !== 'annule'], ['toi', 'À toi de jouer', (q) => q === 'toi'], ['eleve', 'On attend l’élève', (q) => q === 'eleve'],
  ['fini', 'Complets', (q) => q === 'fini'], ['annule', 'Annulés', (q) => q === 'annule'],
];

/* ---------- Base ---------- */
async function charger() {
  const { sb } = ctx;
  const [i, s, a, c, v] = await Promise.all([
    sb.from('inscriptions').select('reference, created_at, filiere, facs, total_affiche, prenom, nom, naissance, email, telephone, adresse, parent_nom, parent_email, parent_telephone').order('created_at'),
    sb.from('suivi_eleves').select('*'),
    sb.from('eleves_attendus').select('id, nom').eq('retire', false).order('id'),
    sb.rpc('suivi_etudiants'),
    sb.from('envois').select('reference, type, destinataires, created_at').order('created_at'),
  ]);
  for (const r of [i, s, a, c, v]) if (r.error) throw r.error;
  const suivis = new Map(s.data.map((x) => [x.reference, x]));
  const comptes = new Map(c.data.map((x) => [(x.email || '').toLowerCase(), x]));
  eleves = i.data.map((e) => ({ ...e, s: suivis.get(e.reference) || { note: '' }, compte: comptes.get(e.email.toLowerCase()) }));
  attendus = a.data;
  envois = v.data;
}
/** Fonction serveur « gestion ». Lève une erreur dont le message est à montrer tel quel. */
async function gestion(corps) {
  const { data, error } = await ctx.sb.functions.invoke('gestion', { body: corps });
  if (!error) return data;
  let texte = '';
  try { texte = (await error.context.json()).erreur; } catch { /* pas de réponse lisible */ }
  throw new Error(texte || 'Pas de réponse du serveur. Vérifie ta connexion et réessaie.');
}
async function enregistrer(e, champs) {
  const avant = { ...e.s };
  Object.assign(e.s, champs);
  const { error } = await ctx.sb.from('suivi_eleves').upsert({ reference: e.reference, ...champs, mis_a_jour: new Date().toISOString() });
  if (!error) return true;
  for (const k of Object.keys(champs)) e.s[k] = avant[k];
  ctx.message('Pas enregistré. Vérifie ta connexion et réessaie.', 'erreur');
  return false;
}
async function envoyerNote() {
  if (!noteEnAttente) return;
  const { e, t, texte } = noteEnAttente;
  clearTimeout(t);
  noteEnAttente = null;
  const ok = await enregistrer(e, { note: texte });
  const info = document.getElementById('el-note-info');
  if (info && info.dataset.ref === e.reference && !noteEnAttente) info.textContent = ok ? 'Enregistré' : 'Pas enregistré, ton texte est encore dans la case';
}

/* ---------- Vue : liste ---------- */
const COCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';
const etat = (n, t) => (n === t ? 'ok' : n ? 'mi' : 'non');
const rond = (n, t) => `<span class="el-rond">${n === t ? COCHE : n ? `${n}/${t}` : ''}</span>`;
const pas = (liste) => `<div class="el-pas">${liste.map(([nom, n, t]) => `<div class="el-p ${etat(n, t)}">${rond(n, t)}<em>${nom}</em></div>`).join('')}</div>`;
const nomFacs = (e) => facs(e).map((f) => FACS[f].ville).join(' et ');

function ligne(e) {
  const { esc } = ctx, s = suite(e), l = limite(e), n = l && jours(auj(), l);
  return `<a class="el-ligne ${s.qui}" href="#/eleves/${esc(e.reference)}" aria-label="${esc(`${e.prenom} ${e.nom}. ${QUI[s.qui]} : ${s.quoi}`)}">
    <div class="el-nom"><b>${esc(e.prenom)} ${esc(e.nom)}</b><span>${esc(FILIERES[e.filiere] || e.filiere)}, ${esc(nomFacs(e))}${mineur(e) ? ', mineur' : ''}</span></div>
    ${pas(etapes(e))}
    <div class="el-suite"><span class="el-qui ${s.qui}">${QUI[s.qui]}</span>${s.qui === 'annule' ? '' : `<strong>${esc(s.quoi)}</strong>`}</div>
    <div class="el-lim${l && n <= 14 ? ' urgent' : ''}">${l ? `<b>${fmt(l, { day: 'numeric', month: 'short' })}</b><span>${dans(n)}</span>` : ''}</div></a>`;
}
const ligneAttendu = (a) => `<div class="el-ligne">
    <div class="el-nom"><b>${ctx.esc(a.nom)}</b><span>Pas encore inscrit sur le site</span></div>
    ${pas([['Inscription', 0, 1], ['Contrat', 0, 2], ['Paiement', 0, 2], ['Accès', 0, 1], ['Facs', 0, 1]])}
    <div class="el-suite"><span class="el-qui eleve">${QUI.eleve}</span><strong>Page d’inscription à remplir</strong></div>
    <div class="el-lim"><button class="es-lien" type="button" data-action="el-retirer" data-id="${a.id}" aria-label="Retirer ${ctx.esc(a.nom)}">Retirer</button></div></div>`;

const simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function lignes() {
  const zone = document.getElementById('el-liste');
  if (!zone) return;
  const ok = FILTRES.find(([id]) => id === filtre)[2], q = simple(cherche.trim());
  const attente = ok('eleve') ? attendus.filter((a) => simple(a.nom).includes(q)) : [];
  const liste = eleves.filter((e) => ok(suite(e).qui) && simple(`${e.prenom} ${e.nom} ${e.reference} ${e.email}`).includes(q))
    .sort((a, b) => ORDRE.indexOf(suite(a).qui) - ORDRE.indexOf(suite(b).qui) || (limite(a) || '9').localeCompare(limite(b) || '9'));
  const rang = liste.findIndex((e) => ORDRE.indexOf(suite(e).qui) > ORDRE.indexOf('eleve'));
  const html = liste.map(ligne);
  html.splice(rang < 0 ? html.length : rang, 0, ...attente.map(ligneAttendu));
  zone.innerHTML = `<div class="el-tete" aria-hidden="true"><span>Élève</span><div class="el-pas">${['Inscription', 'Contrat', 'Paiement', 'Accès', 'Facs'].map((n) => `<span>${n}</span>`).join('')}</div><span>Prochaine étape</span><span>Date limite fac</span></div>${html.join('') || '<p class="el-vide">Aucun élève ici.</p>'}`;
}
function vueListe(haut) {
  const actifs = eleves.filter((e) => !e.s.annule), nb = (q) => actifs.filter((e) => suite(e).qui === q).length;
  const toi = nb('toi'), attend = nb('eleve') + attendus.length;
  const du = actifs.filter((e) => e.s.contrat_signe).reduce((s, e) => s + reste(e), 0);
  const l = actifs.map(limite).filter(Boolean).sort()[0], nl = actifs.filter((e) => limite(e) === l).length;
  const compte = (id, f) => eleves.filter((e) => f(suite(e).qui)).length + (f('eleve') ? attendus.length : 0);
  ctx.monter(`<div class="el-titre"><h1>Élèves</h1><a href="#/eleves/reglages">Réglages : RIB et signature</a></div>
    <div class="el-stats">
      <div class="el-stat toi"><b>${toi}</b><span>${toi > 1 ? 'dossiers où c’est à toi de jouer' : 'dossier où c’est à toi de jouer'}</span></div>
      <div class="el-stat eleve"><b>${attend}</b><span>où on attend l’élève</span></div>
      <div class="el-stat"><b>${du} €</b><span>à recevoir sur les contrats signés</span></div>
      <div class="el-stat"><b>${l ? fmt(l, { day: 'numeric', month: 'short' }) : 'Aucune'}</b><span>${l ? `prochaine date limite fac, ${nl} élève${nl > 1 ? 's' : ''}` : 'date limite en attente'}</span></div>
    </div>
    <div class="el-outils"><div class="el-filtres" role="group" aria-label="Filtrer">${FILTRES.map(([id, n, f]) => `<button type="button" data-action="el-filtre" data-f="${id}" aria-pressed="${id === filtre}">${n} ${compte(id, f)}</button>`).join('')}</div>
      <input id="el-q" type="search" placeholder="Chercher un élève" aria-label="Chercher un élève" value="${ctx.esc(cherche)}"></div>
    <div class="el-liste" id="el-liste"></div>
    <section class="es-carte"><h2>Un nouvel élève&#8239;?</h2>
      <p>Envoie-lui le lien de la page d’inscription : son dossier apparaît ici dès qu’il l’a remplie. En attendant, tu peux noter son nom pour ne pas l’oublier.</p>
      <form class="el-ajout" data-form="el-ajout"><input name="nom" maxlength="160" required placeholder="Prénom et nom" aria-label="Prénom et nom"><button class="btn btn-ink btn-sm" type="submit">Ajouter</button><button class="btn btn-ghost btn-sm" type="button" data-action="el-lien">Copier le lien d’inscription</button></form>
      <p class="es-petit">${LIEN}</p></section>`, haut);
  lignes();
}

/* ---------- Vue : dossier ---------- */
function tache(e, champ, texte, detail = '', apres = '') {
  const v = e.s[champ];
  return `<div class="el-tache"><label><input type="checkbox" id="c-${champ}" data-c="${champ}"${v ? ' checked' : ''}><span>${texte}${detail ? `<small>${detail}</small>` : ''}</span></label>${v ? `<input type="date" data-d="${champ}" value="${v}" aria-label="Date : ${texte}">` : ''}</div>${apres}`;
}
function tacheFac(e, f) {
  const x = FACS[f], s = session(e, f), champ = `session_${f}`, charge = x.cout_fac - x.frais;
  const periode = s.ouvre && s.ouvre > auj() ? `Du ${fmt(s.ouvre)} au ${fmt(s.limite)}` : `Avant le ${fmt(s.limite)}`;
  const choix = `<label class="el-session">Examen <select data-s="${champ}">${x.sessions.map((y, i) => `<option value="${i}"${i === (e.s[champ] || 0) ? ' selected' : ''}>${fmt(y.examen[e.filiere], LONG)}</option>`).join('')}</select></label>`;
  return tache(e, `verse_${f}`, `${x.cout_fac} € versés à ${x.ville}`, `${periode}${charge > 0 ? `. Dont ${charge} € à ta charge` : ''}`, choix);
}
const NOMS = {
  titulaire_compte: 'titulaire du compte', iban: 'IBAN', forme_juridique: 'statut juridique', adresse_agence: 'adresse de l’agence',
  numero_entreprise: 'numéro d’entreprise', signature: 'signature',
};
function dernierEnvoi(e, type) {
  const v = envois.findLast((x) => x.reference === e.reference && x.type === type);
  if (!v) return '';
  const heure = new Date(v.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `<p class="es-petit">Envoyé le ${fmt(iso(new Date(v.created_at)))} à ${heure}, à ${ctx.esc(v.destinataires.join(' et '))}.</p>`;
}
/** Bouton d'envoi, puis récapitulatif à confirmer : rien ne part et rien n'est signé avant ce second clic. */
function blocEnvoi(e, type) {
  const { esc } = ctx, contrat = type === 'contrat';
  const deja = envois.some((x) => x.reference === e.reference && x.type === type);
  if (panneau?.ref !== e.reference || panneau.type !== type) {
    return `${dernierEnvoi(e, type)}<p class="el-envoi"><button type="button" class="btn btn-ghost btn-sm" id="el-preparer-${type}" data-action="el-preparer" data-type="${type}"${e.s.annule ? ' disabled' : ''}>${contrat ? (deja ? 'Renvoyer le contrat et le RIB' : 'Envoyer le contrat et le RIB') : deja ? 'Renvoyer l’accès' : 'Envoyer l’accès par e-mail'}</button></p>`;
  }
  if (panneau.etat === 'charge') return '<p class="el-panneau" role="status">Préparation du contrat…</p>';
  const occupe = panneau.etat === 'envoi' ? ' disabled' : '', absents = panneau.manquants || [];
  const a = contrat && mineur(e) && e.parent_email ? `${e.email} et ${e.parent_email}` : e.email;
  const alertes = contrat ? [
    absents.length ? `Envoi bloqué, il manque : ${absents.map((c) => NOMS[c] || c).join(', ')}. <a href="#/eleves/reglages">Compléter les réglages</a>` : '',
    e.s.contrat_signe ? 'Tu as déjà coché « Contrat signé reçu ».' : '',
  ] : [
    !e.s.contrat_signe ? 'Le contrat signé n’est pas encore coché.' : finRetractation(e.s.contrat_signe) >= auj() ? `Délai de rétractation en cours jusqu’au ${fmt(finRetractation(e.s.contrat_signe))} : n’ouvre l’accès que si l’élève a demandé à commencer tout de suite (article 8).` : '',
    reste(e) ? `Il reste ${reste(e)} € à recevoir.` : '',
  ];
  return `<div class="el-panneau" id="el-panneau" tabindex="-1">
    ${contrat ? `<p><strong>Contrat signé et RIB</strong></p><p>Ta signature et la date du jour sont déjà posées sur ce contrat. Il partira à ${esc(a)}, avec une copie pour toi.</p><p><a href="${panneau.url}" target="_blank" rel="noopener">Lire le contrat (PDF)</a></p>`
      : `<p><strong>Accès à l’espace étudiant</strong></p><p>Un lien personnel pour choisir son mot de passe partira à ${esc(a)}. Il est valable 7 jours.</p>`}
    ${alertes.filter(Boolean).map((t) => `<p class="el-alerte">${t}</p>`).join('')}
    <div class="el-boutons"><button type="button" class="btn btn-ink btn-sm" data-action="el-envoyer" data-mode="envoi"${absents.length ? ' disabled' : occupe}>${panneau.etat === 'envoi' ? 'Envoi…' : contrat ? 'J’autorise ma signature, envoyer' : 'Envoyer l’accès'}</button>
    <button type="button" class="btn btn-ghost btn-sm" data-action="el-envoyer" data-mode="test"${occupe}>M’envoyer un test</button>
    <button type="button" class="es-lien" data-action="el-fermer"${occupe}>Fermer</button></div></div>`;
}
function blocAcces(e) {
  if (e.compte) return `${blocEnvoi(e, 'acces')}<p class="es-petit">Son compte existe. ${e.compte.vues ? `${e.compte.vues} question${e.compte.vues > 1 ? 's' : ''} travaillée${e.compte.vues > 1 ? 's' : ''}.` : 'Pas encore de question travaillée.'}</p>`;
  return tache(e, 'acces', 'Accès à l’espace étudiant ouvert') + blocEnvoi(e, 'acces');
}
function vueDossier(e, haut) {
  const { esc } = ctx, s = suite(e), et = etapes(e), n = facs(e).length;
  const corps = [
    `<p class="es-petit">Reçue le ${fmt(iso(new Date(e.created_at)), LONG)}.</p>`,
    `${mineur(e) ? '<p class="el-alerte">Élève mineur : le contrat doit aussi être signé par son parent.</p>' : ''}${tache(e, 'contrat_envoye', 'Contrat envoyé')}${tache(e, 'contrat_signe', 'Contrat signé reçu')}${e.s.contrat_signe ? `<p class="es-petit" id="el-retract">${texteRetractation(e)}</p>` : ''}${blocEnvoi(e, 'contrat')}`,
    tache(e, 'paye_agence', `${T.agence} € d’accompagnement reçus`) + tache(e, 'paye_examen', `${fraisDus(e)} € de frais d’examen reçus`, n > 1 ? `Pour ${n} facs` : ''),
    blocAcces(e),
    facs(e).map((f) => tacheFac(e, f)).join(''),
  ];
  const titres = ['Inscription', 'Contrat', 'Paiement', 'Accès au site', 'Frais versés aux facs'];
  const infos = [['Téléphone (WhatsApp)', e.telephone], ['E-mail', e.email], ['Adresse', e.adresse], ['Date de naissance', `${fmt(naissance(e), LONG)} (${age(naissance(e))} ans)${e.s.naissance_corrigee ? `, corrigée. Saisie à l’inscription : ${fmt(e.naissance, LONG)}` : ''}`],
    ['Parent', e.parent_nom], ['Téléphone du parent', e.parent_telephone], ['E-mail du parent', e.parent_email]].filter(([, v]) => v);
  const note = noteEnAttente?.e === e ? noteEnAttente.texte : e.s.note;
  ctx.monter(`<a class="el-retour" href="#/eleves">Retour à tous les élèves</a>
    <h1>${esc(e.prenom)} ${esc(e.nom)}</h1>
    <p class="es-petit">${esc(FILIERES[e.filiere] || e.filiere)}, ${esc(nomFacs(e))}. Dossier ${esc(e.reference)}</p>
    <div class="el-faire ${s.qui}"><div><p>${QUI[s.qui]}</p><strong>${s.qui === 'annule' ? 'Ce dossier n’apparaît plus dans la liste principale' : esc(s.quoi)}</strong></div>${s.champ ? `<button type="button" class="btn btn-ink btn-sm" data-action="el-fait" data-champ="${s.champ}">C’est fait</button>` : ''}</div>
    <div class="el-deux"><section class="es-carte" aria-label="Étapes">${titres.map((t, i) => `<div class="el-etape ${etat(et[i][1], et[i][2])}">${rond(et[i][1], et[i][2])}<h3>${t}</h3><div class="el-corps">${corps[i]}</div></div>`).join('')}</section>
    <div class="el-cote"><section class="es-carte"><h2>Notes</h2><textarea id="el-note" maxlength="5000" aria-label="Notes" placeholder="Ce que tu veux retenir sur cet élève">${esc(note)}</textarea><p class="es-petit" id="el-note-info" data-ref="${esc(e.reference)}" role="status"></p></section>
    <section class="es-carte"><h2>Coordonnées</h2><dl class="el-infos">${infos.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><details class="el-corriger"><summary>Corriger la date de naissance</summary><form data-form="el-naissance"><input type="date" name="date" min="1940-01-02" max="${auj()}" required value="${naissance(e)}" aria-label="Date de naissance"><button class="btn btn-ghost btn-sm" type="submit">Enregistrer</button></form><p class="es-petit">Le contrat utilisera cette date. À 18 ans ou plus, il ne demande plus la signature du parent.</p></details></section>
    <div><button type="button" class="btn btn-ghost btn-sm" data-action="el-annuler">${e.s.annule ? 'Rouvrir le dossier' : 'Annuler ce dossier'}</button></div></div></div>`, haut);
}

/* ---------- Vue : réglages (RIB, agence, signature) ---------- */
const REGLAGES = [
  ['Ton RIB', [['titulaire_compte', 'Titulaire du compte'], ['iban', 'IBAN'], ['bic', 'BIC (facultatif)']]],
  ['Ton agence', [['forme_juridique', 'Statut juridique'], ['adresse_agence', 'Adresse'], ['numero_entreprise', 'Numéro d’entreprise (SIRET, IČO…)'], ['numero_tva', 'Numéro de TVA (si tu en as un)']]],
  ['Dans le contrat', [['nombre_visios', 'Nombre de visios'], ['traductions', 'Traductions officielles (« incluses » ou « non incluses »)'], ['mediateur', 'Médiateur de la consommation']]],
];
async function vueReglages() {
  const tete = '<a class="el-retour" href="#/eleves">Retour à tous les élèves</a><h1>Réglages</h1>';
  ctx.monter(`${tete}<div class="es-chargement" role="status"><span class="es-spin" aria-hidden="true"></span>Chargement…</div>`, true);
  let r;
  try { r = await gestion({ action: 'reglages' }); } catch (err) { if (refCourante() === 'reglages') ctx.monter(`${tete}<section class="es-carte"><p>${ctx.esc(err.message)}</p></section>`, true); return; }
  if (refCourante() === 'reglages') monterReglages(r, tete);
}
function monterReglages(r, tete) {
  const { esc } = ctx;
  signature = { image: r.signature, change: false };
  ctx.monter(`${tete}
    <p class="es-lead">Ces infos remplissent le contrat et l’e-mail avec ton RIB. Toi seul peux les voir ici.</p>
    <form data-form="el-reglages" class="el-reglages">${REGLAGES.map(([t, champs]) => `<section class="es-carte"><h2>${t}</h2><div class="es-form">${champs.map(([k, n]) => `<label>${n}<input name="${k}" maxlength="300" autocomplete="off" value="${esc(r.valeurs[k] || '')}"></label>`).join('')}</div></section>`).join('')}
      <section class="es-carte"><h2>Ta signature</h2><p>Signe dans le cadre avec le doigt ou la souris, ou choisis une photo sur fond blanc. Elle n’est posée sur un contrat que lorsque tu l’autorises.</p>
        <canvas id="el-signature" width="900" height="360" role="img" aria-label="Cadre de signature"></canvas>
        <div class="el-boutons"><button type="button" class="btn btn-ghost btn-sm" data-action="el-effacer">Effacer</button><label class="btn btn-ghost btn-sm">Choisir une photo<input type="file" id="el-photo" accept="image/*" class="sr-only"></label></div></section>
      <p class="el-boutons"><button class="btn btn-ink" type="submit">Enregistrer</button></p></form>`, true);
  const c = document.getElementById('el-signature');
  if (r.signature) dessinerImage(c, `data:image/png;base64,${r.signature}`);
  brancherSignature(c);
}
let signature = { image: '', change: false };
function dessinerImage(c, src, photo = false) {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.onerror = ko;
    im.onload = () => {
      const x = c.getContext('2d'), e = Math.min(c.width / im.width, c.height / im.height, photo ? Infinity : 1);
      x.clearRect(0, 0, c.width, c.height);
      x.drawImage(im, (c.width - im.width * e) / 2, (c.height - im.height * e) / 2, im.width * e, im.height * e);
      if (photo) { // fond clair rendu transparent, trait gardé en encre foncée
        const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const clair = (p[i] + p[i + 1] + p[i + 2]) / 3, a = p[i + 3] ? Math.max(0, Math.min(255, (165 - clair) * 4)) : 0;
          p[i] = 15; p[i + 1] = 20; p[i + 2] = 60; p[i + 3] = a;
        }
        x.putImageData(d, 0, 0);
      }
      ok();
    };
    im.src = src;
  });
}
function brancherSignature(c) {
  const x = c.getContext('2d');
  let avant = null;
  const ici = (ev) => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) * c.width / r.width, (ev.clientY - r.top) * c.height / r.height]; };
  c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); c.setPointerCapture(ev.pointerId); avant = ici(ev); });
  c.addEventListener('pointermove', (ev) => {
    if (!avant) return;
    const p = ici(ev);
    Object.assign(x, { lineWidth: 6, lineCap: 'round', lineJoin: 'round', strokeStyle: 'rgb(15,20,60)' });
    x.beginPath(); x.moveTo(...avant); x.lineTo(...p); x.stroke();
    avant = p;
    signature.change = true;
  });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { avant = null; });
}
/** Signature recadrée au plus près, en PNG base64 ; chaîne vide si le cadre est vide. */
function lireSignature(c) {
  const { width: w, height: h } = c, p = c.getContext('2d').getImageData(0, 0, w, h).data;
  let g = w, d = -1, t = h, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 40) { g = Math.min(g, x); d = Math.max(d, x); t = Math.min(t, y); b = Math.max(b, y); }
  if (d < 0) return '';
  const o = document.createElement('canvas');
  o.width = d - g + 13; o.height = b - t + 13;
  o.getContext('2d').drawImage(c, 6 - g, 6 - t);
  return o.toDataURL('image/png').split(',')[1];
}
export async function enregistrerReglages(f) {
  const b = f.querySelector('[type=submit]');
  const corps = { action: 'enregistrer-reglages', valeurs: Object.fromEntries(REGLAGES.flatMap(([, c]) => c).map(([k]) => [k, f[k].value])) };
  if (signature.change) corps.signature = lireSignature(document.getElementById('el-signature'));
  b.disabled = true;
  try {
    const r = await gestion(corps);
    signature.change = false;
    for (const [k, v] of Object.entries(r.valeurs)) if (f[k]) f[k].value = v;
    ctx.message(r.manquants.length ? `Enregistré. Il manque encore : ${r.manquants.map((c) => NOMS[c] || c).join(', ')}.` : 'Enregistré. Tout est prêt pour envoyer des contrats.');
  } catch (err) { ctx.message(err.message, 'erreur'); }
  b.disabled = false;
}

/* ---------- Envois ---------- */
function fermer() { if (panneau?.url) URL.revokeObjectURL(panneau.url); panneau = null; }
async function preparer(type) {
  const e = courant();
  fermer();
  const moi = panneau = { ref: e.reference, type, id: crypto.randomUUID(), etat: type === 'contrat' ? 'charge' : 'pret' };
  dessiner();
  if (type === 'contrat') {
    try {
      const r = await gestion({ action: 'contrat', mode: 'apercu', reference: e.reference });
      if (panneau !== moi) return;
      const octets = Uint8Array.from(atob(r.pdf), (c) => c.charCodeAt(0));
      Object.assign(moi, { etat: 'pret', manquants: r.manquants, url: URL.createObjectURL(new Blob([octets], { type: 'application/pdf' })) });
    } catch (err) {
      if (panneau !== moi) return;
      panneau = null;
      ctx.message(err.message, 'erreur');
    }
    if (courant() !== e) return;
    dessiner();
  }
  document.getElementById('el-panneau')?.focus({ preventScroll: true });
}
export async function corrigerNaissance(f) {
  const e = courant(), d = f.date.value;
  fermer(); // un contrat déjà préparé porterait l'ancienne date
  if (await enregistrer(e, { naissance_corrigee: d === e.naissance ? null : d })) ctx.message('Date enregistrée.');
  if (courant() === e) dessiner();
}
async function envoyer(mode) {
  const e = courant(), moi = panneau;
  if (!e || moi?.ref !== e.reference || moi.etat !== 'pret') return;
  moi.etat = 'envoi';
  dessiner();
  try {
    await gestion({ action: moi.type, mode, reference: e.reference, id: moi.id });
    ctx.message(mode === 'test' ? 'Test envoyé sur ton adresse e-mail.' : moi.type === 'contrat' ? 'Contrat signé et RIB envoyés.' : 'Accès envoyé.');
    if (mode === 'envoi') {
      if (panneau === moi) fermer();
      await charger().catch(() => ctx.message('E-mail envoyé. Recharge la page pour voir le dossier à jour.'));
    }
  } catch (err) { ctx.message(err.message, 'erreur'); }
  moi.etat = 'pret';
  moi.id = crypto.randomUUID();
  if (refCourante() === e.reference) dessiner();
}

/* ---------- Navigation et événements ---------- */
const refCourante = () => location.hash.replace(/^#\/?eleves\/?/, '');
const courant = () => eleves?.find((e) => e.reference === refCourante());
function dessiner(haut = false) {
  const e = courant();
  if (e) vueDossier(e, haut); else vueListe(haut);
}
async function changer(champs, foyer) {
  const e = courant();
  if (!e) return;
  await enregistrer(e, champs);
  if (courant() !== e) return;
  dessiner();
  document.getElementById(foyer)?.focus({ preventScroll: true });
}

export async function vueEleves(c) {
  ctx = c;
  envoyerNote();
  if (panneau && panneau.ref !== refCourante()) fermer();
  if (refCourante() === 'reglages') return vueReglages();
  // Rechargé à chaque passage par la liste, pour voir les nouvelles inscriptions
  if (!eleves || !refCourante()) {
    if (!eleves) ctx.monter('<h1>Élèves</h1><div class="es-chargement" role="status"><span class="es-spin" aria-hidden="true"></span>Chargement…</div>', true);
    else dessiner(true);
    try { await charger(); } catch { ctx.message('Les dossiers n’ont pas pu être chargés. Recharge la page.', 'erreur'); return; }
    if (!location.hash.startsWith('#/eleves') || refCourante() === 'reglages') return;
    if (document.activeElement?.id === 'el-q') return lignes();
  }
  dessiner(true);
}
export function oublier() { clearTimeout(noteEnAttente?.t); noteEnAttente = null; fermer(); eleves = null; attendus = []; envois = []; filtre = 'tous'; cherche = ''; }

export const actions = {
  'el-filtre': (b) => { filtre = b.dataset.f; dessiner(); document.querySelector(`[data-f="${filtre}"]`)?.focus(); },
  'el-fait': (b) => changer({ [b.dataset.champ]: auj() }, `c-${b.dataset.champ}`),
  'el-annuler': () => changer({ annule: !courant().s.annule }),
  'el-preparer': (b) => preparer(b.dataset.type),
  'el-envoyer': (b) => envoyer(b.dataset.mode),
  'el-fermer': () => { const t = panneau?.type; fermer(); dessiner(); document.getElementById(`el-preparer-${t}`)?.focus({ preventScroll: true }); },
  'el-effacer': () => { const c = document.getElementById('el-signature'); c.getContext('2d').clearRect(0, 0, c.width, c.height); signature.change = true; },
  'el-lien': async () => {
    try { await navigator.clipboard.writeText(LIEN); ctx.message('Lien copié.'); } catch { ctx.message(`Copie le lien à la main : ${LIEN}`, 'erreur'); }
  },
  'el-retirer': async (b) => {
    b.disabled = true;
    const { error } = await ctx.sb.from('eleves_attendus').update({ retire: true }).eq('id', b.dataset.id);
    if (error) { b.disabled = false; return ctx.message('Pas enregistré. Réessaie.', 'erreur'); }
    attendus = attendus.filter((a) => String(a.id) !== b.dataset.id);
    dessiner();
  },
};
export async function ajouter(f) {
  const nom = f.nom.value.trim();
  if (!nom) return;
  const b = f.querySelector('[type=submit]');
  b.disabled = true;
  const { data, error } = await ctx.sb.from('eleves_attendus').insert({ nom }).select('id, nom').single();
  b.disabled = false;
  if (error) return ctx.message('Pas enregistré. Réessaie.', 'erreur');
  attendus.push(data);
  dessiner();
}

document.addEventListener('input', (ev) => {
  if (ev.target.id === 'el-q') { cherche = ev.target.value; lignes(); }
  if (ev.target.id === 'el-note') {
    const e = courant();
    if (!e) return;
    clearTimeout(noteEnAttente?.t);
    noteEnAttente = { e, texte: ev.target.value, t: setTimeout(envoyerNote, 800) };
    document.getElementById('el-note-info').textContent = 'Enregistrement…';
  }
});
document.addEventListener('change', async (ev) => {
  if (ev.target.id === 'el-photo' && ev.target.files[0]) {
    const url = URL.createObjectURL(ev.target.files[0]);
    try { await dessinerImage(document.getElementById('el-signature'), url, true); signature.change = true; } catch { ctx.message('Cette image ne peut pas être lue. Essaie en JPG ou PNG.', 'erreur'); }
    URL.revokeObjectURL(url);
    ev.target.value = '';
    return;
  }
  const { c, d, s } = ev.target.dataset, v = ev.target.value;
  if (c) changer({ [c]: ev.target.checked ? auj() : null }, `c-${c}`);
  if (s) changer({ [s]: Number(v) });
  // Pas de réaffichage ici : la date peut être en cours de saisie au clavier
  if (d && /^20\d\d-/.test(v)) {
    const e = courant();
    enregistrer(e, { [d]: v });
    if (d === 'contrat_signe') document.getElementById('el-retract').textContent = texteRetractation(e);
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) envoyerNote(); });
