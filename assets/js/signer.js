/* Page /signer/ : l'élève (puis son parent s'il est mineur) lit le contrat, fait son choix et signe.
   Le jeton est après le # : il n'est jamais envoyé à l'hébergeur du site. Fonction serveur : _supabase/functions/signer. */
import { brancherSignature, ecrireNom, effacer, lireSignature } from './signature.js';

const zone = document.getElementById('signer');
const jeton = location.hash.slice(1);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const gras = (t) => t.split('\u0001').map((m, i) => (i % 2 ? `<strong>${esc(m)}</strong>` : esc(m))).join('');
const euros = (n) => `${n}&nbsp;€`;

async function appel(corps) {
  let r;
  try {
    r = await fetch(`${zone.dataset.url}/functions/v1/signer`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: zone.dataset.key }, body: JSON.stringify({ jeton, ...corps }) });
  } catch { throw new Error('Pas de réponse du serveur. Vérifie ta connexion et réessaie.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.erreur || 'Une erreur est survenue. Réessaie dans un instant.');
  return d;
}
const lienPdf = (b64) => URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'application/pdf' }));

/* ---------- Contrat en HTML, à partir des mêmes blocs que le PDF ---------- */
function contrat(d) {
  let n = 0;
  const tableau = (b, tete) => `<div class="sg-tableau"><table class="${tete}">${b.lignes.map((l, i) => `<tr>${l.map((c) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</table></div>`;
  return d.blocs.map((b) => {
    if (b.type === 'prix') return tableau(b, 'sg-prix');
    if (b.type === 'signatures') return ''; // la signature se fait plus bas
    if (b.type === 'boite') return b.lignes.length ? `<div class="sg-boite">${b.lignes.map((l) => `<p>${gras(l.startsWith('☐') && ++n === d.choix ? l.replace('☐', '☒') : l)}</p>`).join('')}</div>` : '';
    const t = b.texte;
    if (!t) return '';
    if (t.startsWith('# ')) return `<h2>${esc(t.slice(2))}</h2>`;
    if (t === '## Signatures') return '';
    if (t.startsWith('## ')) return `<h3>${esc(t.slice(3))}</h3>`;
    return `<p${/^[a-d]\) /.test(t) ? ' class="sg-sous"' : ''}>${gras(t)}</p>`;
  }).join('');
}

/* ---------- Vues ---------- */
const erreur = (t) => { zone.innerHTML = `<h1>Ce contrat ne peut pas s’ouvrir</h1><p class="sg-intro">${esc(t)}</p>`; };
const essai = (d) => (d.essai ? '<p class="sg-essai">Test : ce contrat est sans valeur et rien ne change dans le dossier.</p>' : '');

function fini(d) {
  const url = lienPdf(d.pdf), vous = d.role === 'parent';
  const rib = [['Titulaire', d.rib.titulaire_compte], ['IBAN', d.rib.iban], ['BIC', d.rib.bic], ['Montant', `${d.total} €`], ['Libellé', d.reference]].filter(([, v]) => v);
  zone.innerHTML = d.termine
    ? `${essai(d)}<h1 tabindex="-1">Contrat signé&#8239;!</h1>
      <p class="sg-intro">${d.courriel === false ? `L’e-mail n’est pas parti : ${vous ? 'téléchargez' : 'télécharge'} ${vous ? 'votre' : 'ton'} exemplaire ici.` : `${vous ? 'Vous allez recevoir votre' : 'Tu vas recevoir ton'} exemplaire par e-mail.`}</p>
      <p><a class="btn btn-ink" href="${url}" download="Contrat signé ${esc(d.reference)}.pdf">Télécharger le contrat signé</a></p>
      <section class="sg-carte"><h2>Dernière étape : le virement</h2><dl>${rib.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`
    : `${essai(d)}<h1 tabindex="-1">C’est signé de ton côté&#8239;!</h1>
      <p class="sg-intro">${esc(d.parent)} vient de recevoir un e-mail pour signer à son tour. Vous recevrez ensuite tous les deux le contrat complet.</p>
      <p>Attends sa signature avant de faire le virement.</p>`;
  window.scrollTo(0, 0);
  zone.querySelector('h1').focus({ preventScroll: true });
}

function formulaire(d) {
  const vous = d.role === 'parent', seul = !d.parent, engage = vous || seul;
  const nom = vous ? d.parent : `${d.prenom} ${d.nom}`;
  const options = d.blocs.filter((b) => b.type === 'boite').flatMap((b) => b.lignes).filter((l) => l.startsWith('☐')).map((l) => l.slice(2));
  const prix = d.blocs.find((b) => b.type === 'prix').lignes.slice(1).filter(([, m]) => m !== 'non choisi');
  zone.innerHTML = `${essai(d)}
    <h1>${vous ? `Bonjour ${esc(d.parent)},` : `Bonjour ${esc(d.prenom)},`}</h1>
    <p class="sg-intro">${vous ? `${esc(d.prenom)} a signé son contrat. Votre signature est nécessaire pour le valider.` : `Voici ton contrat, déjà rempli. Lis-le, fais ton choix et signe${seul ? '' : ` : ${esc(d.parent)} signera ensuite`}.`}</p>
    <section class="sg-carte"><div class="sg-contrat" id="sg-contrat">${contrat(d)}</div>
      <p class="sg-liens"><button type="button" class="btn btn-ghost btn-sm" id="sg-tout" aria-expanded="false" aria-controls="sg-contrat">Lire tout le contrat</button><a href="${lienPdf(d.pdf)}" target="_blank" rel="noopener">Ouvrir en PDF</a></p></section>
    <form id="sg-form" novalidate>
      ${vous ? '' : `<fieldset class="sg-carte"><legend>Quand veux-tu commencer&#8239;?</legend>
        <p>Tu as 14 jours pour changer d’avis après la signature. Choisis ce que tu préfères pendant ce délai.</p>
        ${options.map((t, i) => `<label class="sg-option"><input type="radio" name="choix" value="${i + 1}"><span><strong>${i ? 'Attendre la fin des 14 jours' : 'Commencer tout de suite'}</strong><small>${esc(t)}</small></span></label>`).join('')}</fieldset>`}
      <section class="sg-carte"><h2>${vous ? 'Votre signature' : 'Ta signature'}</h2>
        <p>${vous ? 'Signez' : 'Signe'} dans le cadre, avec le doigt ou la souris.</p>
        <canvas id="sg-cadre" width="900" height="360" role="img" aria-label="Cadre de signature"></canvas>
        <p class="sg-liens"><button type="button" class="btn btn-ghost btn-sm" id="sg-effacer">Effacer</button><button type="button" class="btn btn-ghost btn-sm" id="sg-nom">Écrire mon nom à la place</button></p></section>
      <section class="sg-carte"><h2>${engage ? 'Récapitulatif' : 'Dernière vérification'}</h2>
        <p>Accompagnement pour ${vous ? `${esc(d.prenom)} ${esc(d.nom)}` : 'tes études'}, jusqu’à la fin de la première année universitaire.</p>
        <dl>${prix.map(([k, m]) => `<div><dt>${esc(k)}</dt><dd>${esc(m)}</dd></div>`).join('')}</dl>
        <label class="sg-accord"><input type="checkbox" name="accord"><span>J’ai lu le contrat et son annexe, et j’accepte de le signer en ligne.</span></label>
        <p class="sg-erreur" id="sg-erreur" role="alert" hidden></p>
        <button class="btn btn-ink" type="submit">${engage ? `Signer et m’engager à payer ${euros(d.total)}` : 'Signer mon contrat'}</button>
        <p class="sg-petit">La date, l’heure, ${vous ? 'votre adresse IP et votre' : 'ton adresse IP et ton'} navigateur sont enregistrés comme preuve de la signature. <a href="/mentions-legales/#donnees">En savoir plus</a></p></section>
    </form>`;

  const c = document.getElementById('sg-cadre'), f = document.getElementById('sg-form'), alerte = document.getElementById('sg-erreur');
  brancherSignature(c, () => {});
  document.getElementById('sg-effacer').onclick = () => effacer(c);
  document.getElementById('sg-nom').onclick = () => ecrireNom(c, nom);
  document.getElementById('sg-tout').onclick = (ev) => {
    const ouvert = document.getElementById('sg-contrat').classList.toggle('ouvert');
    ev.target.setAttribute('aria-expanded', ouvert);
    ev.target.textContent = ouvert ? 'Replier le contrat' : 'Lire tout le contrat';
  };
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const choix = vous ? undefined : Number(f.choix.value), signature = lireSignature(c);
    const manque = !vous && !choix ? 'Choisis d’abord quand tu veux commencer.' : !signature ? `Il manque ${vous ? 'votre' : 'ta'} signature dans le cadre.` : !f.accord.checked ? 'Coche la case pour confirmer la lecture du contrat.' : '';
    const dire = (t) => { alerte.textContent = t; alerte.hidden = !t; };
    dire(manque);
    if (manque) return;
    const b = f.querySelector('[type=submit]'), texte = b.innerHTML;
    b.disabled = true;
    b.textContent = 'Signature en cours…';
    try { fini(await appel({ action: 'signer', choix, signature, accord: true })); }
    catch (err) { dire(err.message); b.disabled = false; b.innerHTML = texte; }
  });
}

// Un autre lien ouvert dans le même onglet ne change que le # : tout recharger
addEventListener('hashchange', () => location.reload());
if (!/^[0-9a-f]{64}$/.test(jeton)) erreur('Ouvre le lien reçu par e-mail en entier.');
else appel({ action: 'lire' }).then((d) => (d.signe ? fini(d) : formulaire(d))).catch((e) => erreur(e.message));
