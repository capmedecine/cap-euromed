// E-mails envoyés aux étudiants depuis le tableau « Élèves » : contrat avec RIB, puis accès à l'espace étudiant.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const page = (titre, corps) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#fff3e7;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff3e7;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;"><tr><td style="padding:30px 28px;font:400 16px/1.55 Arial,sans-serif;color:#030302;">
<p style="margin:0 0 22px;font:400 19px/1 Georgia,serif;">Cap EuroMed</p>
<h1 style="margin:0 0 16px;font:400 27px/1.2 Georgia,serif;">${titre}</h1>
${corps}
</td></tr></table></td></tr></table></body></html>`;
const p = (t) => `<p style="margin:0 0 14px;">${t}</p>`;

const bouton = (lien, t) => `<p style="margin:22px 0;"><a href="${esc(lien)}" style="display:inline-block;padding:15px 26px;border-radius:99px;background:#030302;color:#ffffff;text-decoration:none;font-weight:bold;">${t}</a></p>`;
const petit = (t) => `<p style="margin:0 0 20px;font-size:14px;color:#595957;">${esc(t)}</p>`;
const SIGNATURE = 'Antoine Fontana<br>Cap EuroMed';

/** Coordonnées du virement, en texte et en tableau. */
function rib(k, reference) {
  const l = [['Titulaire', k.rib.titulaire_compte], ['IBAN', k.rib.iban], ['BIC', k.rib.bic], ['Montant', `${k.total} €`], ['Libellé', reference]].filter(([, v]) => v);
  const c = 'padding:9px 0;border-bottom:1px solid #eadfd3;vertical-align:top;';
  return {
    text: l.map(([n, v]) => `${n} : ${v}`).join('\n'),
    html: `<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-top:1px solid #eadfd3;font:400 15px/1.45 Arial,sans-serif;">
${l.map(([n, v]) => `<tr><td width="28%" style="${c}color:#595957;">${n}</td><td style="${c}word-break:break-word;"><strong>${esc(v)}</strong></td></tr>`).join('\n')}</table>`,
  };
}

/** k : contenu figé du contrat (voir gestion/index.ts) ; lien : page de signature. */
export function courrielContrat(k, reference, lien, jours) {
  const intro = 'Ton contrat d’accompagnement est prêt et déjà signé de mon côté. Tu peux le lire et le signer en ligne, depuis ton téléphone ou ton ordinateur. Il est prérempli : tu coches ton choix, tu signes et c’est fait.';
  const parent = k.parent ? `Comme tu es mineur, ${k.parent.nom} recevra ensuite son propre lien pour signer aussi.` : '';
  const virement = `Une fois le contrat signé${k.parent ? ' par vous deux' : ''}, il restera le virement de ${k.total} € :`;
  const note = `Ce lien est personnel et reste valable ${jours} jours. Tu préfères le papier ? Imprime le PDF joint, signe-le et renvoie-le en réponse à cet e-mail.`;
  const fin = 'Une question ou une erreur dans tes infos ? Réponds à cet e-mail avant de signer, ou écris-moi sur WhatsApp au +33 7 83 11 91 80.';
  const c = rib(k, reference);
  return {
    sujet: `Ton contrat Cap EuroMed à signer (${reference})`,
    text: [`Bonjour ${k.prenom},`, '', intro, ...(parent ? [parent] : []), '', `Lire et signer : ${lien}`, '', virement, c.text, '', note, '', fin, '', 'Antoine Fontana', 'Cap EuroMed'].join('\n'),
    html: page(`Bonjour ${esc(k.prenom)},`, `${p(intro)}${parent ? p(esc(parent)) : ''}${bouton(lien, 'Lire et signer mon contrat')}${p(esc(virement))}${c.html}${petit(note)}${p(esc(fin))}${p(SIGNATURE)}`),
  };
}

/** Envoyé au parent une fois que l'élève mineur a signé. */
export function courrielParent(k, reference, lien) {
  const eleve = `${k.prenom} ${k.nom}`;
  const intro = `${eleve} vient de signer son contrat d’accompagnement avec Cap EuroMed. Comme ${k.prenom} est mineur(e), votre signature est aussi nécessaire.`;
  const suite = 'Vous pouvez lire le contrat complet et le signer en ligne, depuis votre téléphone ou votre ordinateur.';
  const note = 'Ce lien vous est personnel, merci de ne pas le transférer. Pour toute question, répondez à cet e-mail ou écrivez-moi sur WhatsApp au +33 7 83 11 91 80.';
  return {
    sujet: `Contrat de ${eleve} : votre signature (${reference})`,
    text: ['Bonjour,', '', intro, suite, '', `Lire et signer : ${lien}`, '', note, '', 'Antoine Fontana', 'Cap EuroMed'].join('\n'),
    html: page('Bonjour,', `${p(esc(intro))}${p(suite)}${bouton(lien, 'Lire et signer le contrat')}${petit(note)}${p(SIGNATURE)}`),
  };
}

/** Exemplaire final, envoyé à l'élève, à son parent s'il est mineur, et à l'agence. */
export function courrielSigne(k, reference) {
  const intro = `Le contrat ${reference} est signé par tout le monde. Ton exemplaire est en pièce jointe, garde-le précieusement.`;
  const virement = `Si ce n’est pas déjà fait, il reste le virement de ${k.total} € :`;
  const c = rib(k, reference);
  return {
    sujet: `Contrat signé (${reference})`,
    text: [`Bonjour ${k.prenom},`, '', intro, '', virement, c.text, '', 'À très vite,', 'Antoine Fontana', 'Cap EuroMed'].join('\n'),
    html: page(`Bonjour ${esc(k.prenom)},`, `${p(intro)}${p(virement)}${c.html}${p(`À très vite,<br>${SIGNATURE}`)}`),
  };
}

/** lien : page où l'étudiant choisit son mot de passe ; jours : durée de validité. */
export function courrielAcces(i, lien, jours) {
  const intro = 'Ton espace étudiant est ouvert. Tu y trouveras de quoi t’entraîner au test d’entrée et suivre ta progression.';
  const suite = `Choisis d’abord ton mot de passe. Ton identifiant est ton adresse e-mail : ${i.email}.`;
  const note = `Ce lien est personnel, marche une seule fois et reste valable ${jours} jours. S’il a expiré, réponds à cet e-mail et je t’en renvoie un.`;
  const text = [`Bonjour ${i.prenom},`, '', intro, suite, '', lien, '', note, '', 'Antoine Fontana', 'Cap EuroMed'].join('\n');
  const html = page(`Bonjour ${esc(i.prenom)},`, `${p(intro)}${p(esc(suite))}
${bouton(lien, 'Choisir mon mot de passe')}
<p style="margin:0 0 20px;font-size:14px;color:#595957;">${note}</p>${p('Antoine Fontana<br>Cap EuroMed')}`);
  return { sujet: 'Ton accès à l’espace étudiant Cap EuroMed', text, html };
}
