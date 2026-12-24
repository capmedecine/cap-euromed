/* Page d'inscription : total, parent si mineur, envoi à Supabase (fonction « inscription »).
   Si l'enregistrement échoue, on le dit et on propose l'envoi par WhatsApp : aucune inscription perdue en silence. */
(() => {
  const form = document.getElementById('inscription');
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const WA = 'https://wa.me/33783119180?text=';
  const euros = (n) => `${n}\u00a0€`;
  const bouton = form.querySelector('[type=submit]');
  const parent = $('parent'), alerte = $('alerte'), secours = $('secours');
  const facs = () => [...form.querySelectorAll('[name=facs]:checked')];
  const filiere = () => form.querySelector('[name=filiere]:checked');
  const total = () => facs().reduce((s, f) => s + +f.dataset.frais, +form.dataset.agence);

  const jour = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const auj = new Date();
  const limite = jour(new Date(auj.getFullYear() - 18, auj.getMonth(), auj.getDate()));
  form.naissance.max = jour(auj);
  const mineur = () => form.naissance.validity.valid && form.naissance.value > limite;

  const maj = () => {
    form.querySelectorAll('[name=facs]').forEach((f) => { form.querySelector(`[data-ligne=${f.value}]`).hidden = !f.checked; });
    $('total').textContent = euros(total());
    parent.hidden = parent.disabled = !mineur();
  };

  const verifier = () => {
    const sansFiliere = !filiere(), sansFac = !facs().length;
    $('err-filiere').hidden = !sansFiliere;
    $('err-facs').hidden = !sansFac;
    const faux = [...form.querySelectorAll('.ins-grille input')].filter((i) => {
      const ko = !i.disabled && !i.matches(':disabled') && (!i.checkValidity() || !i.value.trim());
      i.setAttribute('aria-invalid', ko);
      return ko;
    });
    const premier = (sansFiliere && form.querySelector('[name=filiere]')) || (sansFac && form.querySelector('[name=facs]')) || faux[0];
    if (!premier) return true;
    alerte.textContent = 'Il manque une information, ou elle est mal écrite. Vérifie les champs signalés.';
    alerte.hidden = false;
    premier.focus();
    return false;
  };

  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); maj(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alerte.hidden = secours.hidden = true;
    maj();
    if (!verifier()) return;

    const v = (n) => form[n].value.trim();
    const estMineur = mineur();
    const d = {
      filiere: filiere().value, facs: facs().map((f) => f.value), total: total(),
      prenom: v('prenom'), nom: v('nom'), naissance: v('naissance'), email: v('email'), telephone: v('telephone'), adresse: v('adresse'),
      parent_nom: estMineur ? v('parent_nom') : null,
      parent_email: estMineur ? v('parent_email') : null,
      parent_telephone: estMineur ? v('parent_telephone') : null,
      piege: v('site_web'),
    };
    const choix = `${filiere().dataset.nom}, ${facs().map((f) => f.dataset.nom).join(' et ')}`;

    bouton.disabled = true;
    bouton.textContent = 'Envoi en cours…';
    const stop = new AbortController();
    const minuteur = setTimeout(() => stop.abort(), 25000);
    try {
      const r = await fetch(`${form.dataset.url}/functions/v1/inscription`, {
        method: 'POST', signal: stop.signal,
        headers: { 'Content-Type': 'application/json', apikey: form.dataset.key },
        body: JSON.stringify({ d }),
      });
      const reference = r.ok ? (await r.json()).reference : null;
      if (!reference) throw new Error(`HTTP ${r.status}`);

      const ok = $('confirmation');
      const mettre = (nom, texte) => { ok.querySelector(`[data-r=${nom}]`).textContent = texte; };
      mettre('prenom', `, ${d.prenom}`);
      mettre('reference', reference);
      mettre('choix', choix);
      mettre('total', euros(d.total));
      ok.querySelector('[data-r=parent]').hidden = !estMineur;
      $('prevenir').href = WA + encodeURIComponent(`Bonjour Antoine, je viens de m'inscrire sur le site (${choix}). Ma référence : ${reference}.`);
      form.hidden = true;
      ok.hidden = false;
      ok.focus({ preventScroll: true });
      ok.scrollIntoView({ block: 'center' });
    } catch (err) {
      alerte.textContent = "Ton inscription n'a pas pu être enregistrée. Réessaie, ou envoie-la par WhatsApp : tout est déjà rempli.";
      alerte.hidden = false;
      secours.href = WA + encodeURIComponent([
        'Bonjour Antoine, voici mon inscription :', `Choix : ${choix}`, `Total : ${d.total} €`,
        `Nom : ${d.prenom} ${d.nom}`, `Né(e) le : ${d.naissance}`, `E-mail : ${d.email}`, `Téléphone : ${d.telephone}`, `Adresse : ${d.adresse}`,
        ...(estMineur ? [`Parent : ${d.parent_nom}, ${d.parent_email}, ${d.parent_telephone}`] : []),
      ].join('\n'));
      secours.hidden = false;
    } finally {
      clearTimeout(minuteur);
      bouton.disabled = false;
      bouton.textContent = 'Envoyer mon inscription';
    }
  });
  maj();
})();
