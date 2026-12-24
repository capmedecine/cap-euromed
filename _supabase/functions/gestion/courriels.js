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

/** i : inscription ; total : montant à payer ; r : réglages. */
export function courrielContrat(i, total, r) {
  const mineur = Boolean(i.parent_nom);
  const rib = [['Titulaire', r.titulaire_compte], ['IBAN', r.iban], ['BIC', r.bic], ['Montant', `${total} €`], ['Libellé', i.reference]].filter(([, v]) => v);
  const etapes = [
    'Lis le contrat en entier, puis coche ton choix à l’article 8.',
    mineur ? `Signe-le et fais-le signer aussi par ${i.parent_nom}, ton représentant légal.` : 'Date-le et signe-le.',
    'Renvoie-le en réponse à cet e-mail : un scan ou une photo bien lisible de chaque page suffit.',
    `Fais le virement de ${total} € avec les coordonnées ci-dessous.`,
  ];
  const intro = 'Voici ton contrat d’accompagnement, déjà signé de mon côté. Pour démarrer :';
  const fin = 'Une question avant de signer ? Réponds à cet e-mail ou écris-moi sur WhatsApp au +33 7 83 11 91 80.';
  const text = [`Bonjour ${i.prenom},`, '', intro, ...etapes.map((e, n) => `${n + 1}. ${e}`), '', 'Coordonnées pour le virement', ...rib.map(([k, v]) => `${k} : ${v}`), '', fin, '', 'Antoine Fontana', 'Cap EuroMed'].join('\n');
  const c = 'padding:9px 0;border-bottom:1px solid #eadfd3;vertical-align:top;';
  const html = page(`Bonjour ${esc(i.prenom)},`, `${p(intro)}
<ol style="margin:0 0 20px;padding-left:22px;">${etapes.map((e) => `<li style="margin:0 0 8px;">${esc(e)}</li>`).join('')}</ol>
<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-top:1px solid #eadfd3;font:400 15px/1.45 Arial,sans-serif;">
${rib.map(([k, v]) => `<tr><td width="28%" style="${c}color:#595957;">${k}</td><td style="${c}word-break:break-word;"><strong>${esc(v)}</strong></td></tr>`).join('\n')}</table>
${p(esc(fin))}${p('Antoine Fontana<br>Cap EuroMed')}`);
  return { sujet: `Ton contrat Cap EuroMed (${i.reference})`, text, html };
}

/** lien : page où l'étudiant choisit son mot de passe ; jours : durée de validité. */
export function courrielAcces(i, lien, jours) {
  const intro = 'Ton espace étudiant est ouvert. Tu y trouveras de quoi t’entraîner au test d’entrée et suivre ta progression.';
  const suite = `Choisis d’abord ton mot de passe. Ton identifiant est ton adresse e-mail : ${i.email}.`;
  const note = `Ce lien est personnel, marche une seule fois et reste valable ${jours} jours. S’il a expiré, réponds à cet e-mail et je t’en renvoie un.`;
  const text = [`Bonjour ${i.prenom},`, '', intro, suite, '', lien, '', note, '', 'Antoine Fontana', 'Cap EuroMed'].join('\n');
  const html = page(`Bonjour ${esc(i.prenom)},`, `${p(intro)}${p(esc(suite))}
<p style="margin:22px 0;"><a href="${esc(lien)}" style="display:inline-block;padding:15px 26px;border-radius:99px;background:#030302;color:#ffffff;text-decoration:none;font-weight:bold;">Choisir mon mot de passe</a></p>
<p style="margin:0 0 20px;font-size:14px;color:#595957;">${note}</p>${p('Antoine Fontana<br>Cap EuroMed')}`);
  return { sujet: 'Ton accès à l’espace étudiant Cap EuroMed', text, html };
}
