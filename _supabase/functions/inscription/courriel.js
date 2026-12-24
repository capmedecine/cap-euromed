// E-mail envoyé à Antoine avec le contrat : version mise en page (html) et version texte.
const NOMS = {
  forme_juridique: 'forme juridique', adresse_agence: 'adresse de l’agence', numero_entreprise: 'numéro d’entreprise',
  numero_tva: 'numéro de TVA', titulaire_compte: 'titulaire du compte', iban: 'IBAN', bic: 'BIC',
  mediateur: 'médiateur', nombre_visios: 'nombre de visios', traductions: 'traductions officielles',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** i : inscription enregistrée. Renvoie { text, html }. */
export function courriel(i, total, manquants) {
  const infos = [
    ['Référence', i.reference], ['Total', `${total} €`], ['E-mail', i.email], ['Téléphone', i.telephone],
    ...(i.parent_nom ? [['Étudiant mineur, parent', `${i.parent_nom}, ${i.parent_email}, ${i.parent_telephone}`]] : []),
  ];
  const consigne = 'Le contrat rempli est en pièce jointe (Word). Relis-le avant de l’envoyer à l’étudiant.';
  const absents = manquants.map((cle) => NOMS[cle] ?? cle).join(', ');

  const text = [
    `Nouvelle inscription : ${i.prenom} ${i.nom}`, ...infos.map(([k, v]) => `${k} : ${v}`), '', consigne,
    ...(absents ? ['', `Infos non renseignées, donc absentes du contrat : ${absents}.`] : []),
  ].join('\n');

  const cellule = 'padding:11px 0;border-bottom:1px solid #eadfd3;vertical-align:top;';
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#fff3e7;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff3e7;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;"><tr><td style="padding:30px 28px;font:400 16px/1.5 Arial,sans-serif;color:#030302;">
<p style="margin:0 0 22px;font:400 19px/1 Georgia,serif;">Cap EuroMed</p>
<p style="margin:0;font-size:14px;color:#595957;">Nouvelle inscription</p>
<h1 style="margin:2px 0 18px;font:400 28px/1.2 Georgia,serif;">${esc(`${i.prenom} ${i.nom}`)}</h1>
<table width="100%" cellpadding="0" cellspacing="0" style="font:400 15px/1.45 Arial,sans-serif;border-top:1px solid #eadfd3;">
${infos.map(([k, v]) => `<tr><td width="34%" style="${cellule}padding-right:12px;color:#595957;">${esc(k)}</td><td style="${cellule}word-break:break-word;">${k === 'Total' ? `<strong>${esc(v)}</strong>` : esc(v)}</td></tr>`).join('\n')}
</table>
<p style="margin:22px 0 0;">${consigne}</p>
${absents ? `<p style="margin:18px 0 0;padding:14px 16px;background:#fff6ec;border-radius:10px;font-size:14px;"><strong>Infos non renseignées, donc absentes du contrat :</strong> ${esc(absents)}.</p>` : ''}
</td></tr></table></td></tr></table></body></html>`;
  return { text, html };
}
