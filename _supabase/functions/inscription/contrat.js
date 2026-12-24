// Contrat d'accompagnement : texte du modèle, remplissage et fichier Word.
// Texte repris du document « Contrat d'accompagnement Cap EuroMed ». S'il change là-bas, le reporter ici.
// Dépôt public : ni RIB ni adresse ici, ils sont dans la table privée « contrat_reglages ».
const FACS = {
  kosice: { ville: 'Košice', nom: 'Université Pavol Jozef Šafárik, Košice' },
  bratislava: { ville: 'Bratislava', nom: 'Université Comenius, Bratislava' },
};
const FILIERES = { medecine: 'Médecine', dentaire: 'Dentaire' };

// [[…]] : passage retiré quand son réglage est vide (rien d'inventé, rien « à compléter »).
const MODELE = `
^# Contrat d’accompagnement Cap EuroMed
^Contrat n° {ref}, conclu à distance.
Entre les soussignés :
Cap EuroMed[[, {forme_juridique}]][[, dont l’adresse est {adresse_agence}]][[, numéro d’entreprise {numero_entreprise}]][[, numéro de TVA {numero_tva}]], représentée par Antoine Fontana, e-mail : {email_agence}, téléphone et WhatsApp : +33 7 83 11 91 80,
ci-après « Cap EuroMed », d’une part,
Et :
{prenom} {nom}, né(e) le {naissance}, {majorite}, demeurant {adresse}, e-mail : {email}, téléphone : {telephone},
ci-après « l’Étudiant », d’autre part,
Il a été convenu ce qui suit.
## Article 1. Objet du contrat
1.1 Cap EuroMed accompagne l’Étudiant dans sa candidature, sa préparation et son installation pour des études en Europe.
1.2 Le projet de l’Étudiant est le suivant : filière visée : {filiere} ; faculté(s) visée(s) : {facs} ; rentrée visée : {rentree}.
1.3 Cap EuroMed est une agence privée, indépendante des universités. Chaque faculté décide seule des admissions, fixe ses frais de scolarité et organise ses examens.
## Article 2. Prestations comprises
L’accompagnement comprend les prestations suivantes :
2.1 Dossier de candidature : liste des pièces, relecture, aide à la constitution et au dépôt du dossier dans chaque faculté choisie.
2.2 Préparation au test : conseils de méthode, programme de révision et entraînement adapté au test visé.
2.3 Espace étudiant : accès personnel aux ressources de révision et au suivi de la progression, dans leur version disponible.
2.4 Visios de suivi : [[{nombre_visios} ]]visios pour faire le point, avec des échanges par WhatsApp entre les visios.
2.5 Aide au logement : conseils, orientation dans les recherches et aide aux démarches de réservation.
2.6 Accueil à l’arrivée : accueil dans la ville d’études, à une date convenue ensemble.
2.7 Démarches sur place : aide pour l’inscription, l’enregistrement du séjour, la banque et l’assurance santé.
## Article 3. Frais non compris
Restent à la charge de l’Étudiant : les voyages, les frais de scolarité, le logement et la vie sur place.[[ Traductions officielles : {traductions}.]]
## Article 4. Durée
L’accompagnement commence dès que Cap EuroMed a reçu le contrat signé et le paiement, sous réserve du choix fait à l’article 8. Il se poursuit jusqu’à la fin de la première année universitaire de l’Étudiant dans la faculté qui l’a admis.
## Article 5. Prix et paiement
@prix
5.1 Ces montants sont toutes taxes comprises. La participation aux examens couvre une candidature par faculté choisie. Cap EuroMed l’encaisse, puis règle les frais d’examen à la faculté pour l’Étudiant.
5.2 Le total est payable en une fois, par virement, à la signature du contrat :
[[Titulaire du compte : {titulaire_compte}]]
[[IBAN : {iban}]]
[[BIC : {bic}]]
Libellé : {ref}
## Article 6. Échec au test ou absence d’admission
6.1 Les 250 € financent un travail d’accompagnement, qui démarre dès l’inscription. Ils restent donc acquis à Cap EuroMed quel que soit le résultat du test ou la décision de la faculté, car aucune agence ne peut garantir une admission.
6.2 Si l’Étudiant n’est pas admis, Cap EuroMed reste à ses côtés, sans nouveaux frais d’accompagnement. L’Étudiant peut choisir l’une de ces solutions, ou les deux :
a) préparer une nouvelle session du test ;
b) présenter sa candidature dans une autre faculté.
6.3 Cette aide est disponible jusqu’à la rentrée universitaire qui suit celle indiquée à l’article 1. Les frais d’examen d’une nouvelle candidature sont à la charge de l’Étudiant.
## Article 7. Fin anticipée du contrat et remboursements
7.1 Changement d’avis. L’Étudiant peut arrêter l’accompagnement à tout moment, par simple e-mail. Pendant les 14 premiers jours, l’article 8 s’applique. Après ce délai, les 250 € restent acquis à Cap EuroMed, car ils correspondent à un accompagnement engagé et réservé pour l’Étudiant.
7.2 Frais d’examen. La participation aux examens est remboursée en totalité tant que Cap EuroMed n’a pas réglé la faculté concernée. Une fois les frais réglés à la faculté, elle n’est plus remboursable, sauf si la faculté rembourse elle-même.
7.3 Force majeure ou motif sérieux. Si un événement de force majeure, un problème de santé grave ou un autre motif légitime et impérieux empêche l’Étudiant de poursuivre son projet, il ne paie que les prestations déjà fournies. Le reste des 250 € lui est remboursé sur présentation d’un justificatif.
7.4 Arrêt par Cap EuroMed. Si Cap EuroMed met fin au contrat sans faute de l’Étudiant ni force majeure, elle lui rembourse les 250 € et les frais d’examen non encore réglés. Elle lui verse aussi une indemnité de 250 €.
7.5 Les remboursements sont faits par virement, dans les 14 jours suivant la demande.
## Article 8. Droit de rétractation
8.1 L’Étudiant peut se rétracter sans donner de motif pendant 14 jours à compter du lendemain de la signature du contrat. Si le délai se termine un samedi, un dimanche ou un jour férié, il est prolongé jusqu’au premier jour ouvrable suivant.
8.2 Il lui suffit d’envoyer sa décision avant la fin du délai, par e-mail ou par courrier, aux coordonnées de Cap EuroMed. Il peut utiliser le formulaire joint en annexe, sans obligation.
8.3 Cap EuroMed rembourse alors les sommes reçues dans les 14 jours suivant cette information, par virement et sans frais. Deux situations sont possibles :
a) l’accompagnement n’a pas commencé : le remboursement est total ;
b) l’accompagnement a commencé à la demande expresse de l’Étudiant : Cap EuroMed conserve seulement la part du prix qui correspond aux prestations déjà fournies, en proportion du prix total.
8.4 Choix de l’Étudiant (cocher une case) :
☐ Je demande expressément que l’accompagnement commence tout de suite, avant la fin du délai de 14 jours. Je sais que, si je me rétracte, je paierai la part correspondant aux prestations déjà fournies. Je reconnais aussi que je perdrai mon droit de rétractation une fois le contrat entièrement exécuté.
☐ Je préfère que l’accompagnement commence après la fin du délai de 14 jours.
## Article 9. Obligations de l’Étudiant
9.1 Pour que l’accompagnement soit efficace, l’Étudiant s’engage à :
a) fournir ses documents complets dans les délais indiqués par Cap EuroMed ;
b) préparer le test sérieusement ;
c) donner des informations exactes et signaler tout changement ;
d) garder son accès à l’espace étudiant pour lui seul, sans partager ses identifiants ni les contenus.
9.2 En cas de partage de l’accès, Cap EuroMed peut le suspendre après en avoir informé l’Étudiant, le temps de régler la situation.
## Article 10. Obligations de Cap EuroMed
10.1 Cap EuroMed s’engage à fournir les prestations de l’article 2 avec soin, à informer l’Étudiant des échéances connues et à régler les frais d’examen à temps lorsque le dossier et le paiement sont complets.
10.2 Il s’agit d’une obligation de moyens : Cap EuroMed met tout en œuvre pour aider l’Étudiant, sans garantir la réussite au test ni l’admission. Elle ne répond pas des décisions des facultés, ni d’un retard causé par des documents transmis hors délai. Elle reste responsable de ses propres manquements.
## Article 11. Données personnelles
11.1 Cap EuroMed utilise les données de l’Étudiant pour exécuter ce contrat : dossier, préparation, installation et facturation. Elle les transmet uniquement aux facultés choisies, aux prestataires techniques nécessaires et, avec l’accord de l’Étudiant, aux personnes utiles à son installation.
11.2 Les données sont conservées pendant la durée du contrat, puis pendant les durées imposées par la loi. L’Étudiant peut demander l’accès, la rectification, l’effacement, la limitation ou la portabilité de ses données, à l’adresse e-mail de Cap EuroMed. Il peut aussi adresser une réclamation à la CNIL (cnil.fr).
## Article 12. Réclamations, médiation et droit applicable
12.1 L’Étudiant adresse d’abord une réclamation écrite à Cap EuroMed, qui cherche une solution amiable. Si le désaccord persiste, il peut saisir gratuitement le médiateur de la consommation[[ : {mediateur}]]. Il peut aussi contacter le Centre européen des consommateurs France.
12.2 Le contrat est soumis au droit français. L’Étudiant conserve la protection des règles impératives du pays où il réside habituellement. Il peut saisir le tribunal de son domicile ou celui du siège de Cap EuroMed.
## Signatures
L’Étudiant reconnaît avoir reçu et lu ce contrat et son annexe avant de signer, notamment les articles 6, 7 et 8. Chaque partie en conserve un exemplaire, sur papier ou en PDF.
@signatures
%## Annexe. Formulaire de rétractation
À compléter et à renvoyer uniquement pour se rétracter du contrat.
À l’attention de Cap EuroMed[[, {adresse_agence}]], {email_agence} :
Je vous notifie par la présente ma rétractation du contrat portant sur la prestation de services ci-dessous : accompagnement Cap EuroMed, contrat n° {ref}.
Commandé le : ……………………………
Nom de l’Étudiant : ……………………………
Adresse de l’Étudiant : ……………………………
Date : ……………………………
Signature (uniquement si le formulaire est envoyé sur papier) :
`;

const esc = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const run = (t, { gras, taille, gris } = {}) => `<w:r><w:rPr>${gras ? '<w:b/>' : ''}${gris ? '<w:color w:val="595959"/>' : ''}${taille ? `<w:sz w:val="${taille}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const par = (t, o = {}) => `<w:p><w:pPr>${o.suivi ? '<w:keepNext/>' : ''}${o.saut ? '<w:pageBreakBefore/>' : ''}<w:spacing w:before="${o.avant ?? 0}" w:after="${o.apres ?? 120}"/>${o.retrait ? '<w:ind w:left="340"/>' : ''}<w:jc w:val="${o.align ?? 'both'}"/></w:pPr>${run(t, o)}</w:p>`;
const tableau = (lignes, largeurs, hauteurFin) => {
  const bords = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((b) => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="A6A6A6"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${largeurs.reduce((a, b) => a + b)}" w:type="dxa"/><w:tblBorders>${bords}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${largeurs.map((l) => `<w:gridCol w:w="${l}"/>`).join('')}</w:tblGrid>${lignes.map((cells, i) => `<w:tr><w:trPr><w:cantSplit/>${hauteurFin && i === lignes.length - 1 ? `<w:trHeight w:val="${hauteurFin}"/>` : ''}</w:trPr>${cells.map((c, j) => `<w:tc><w:tcPr><w:tcW w:w="${largeurs[j]}" w:type="dxa"/></w:tcPr>${par(c, { align: 'left', apres: 0, suivi: i < lignes.length - 1, gras: i === 0 || (!hauteurFin && i === lignes.length - 1) })}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>${hauteurFin ? '' : par('', { apres: 60 })}`;
};

const dateFr = (iso) => iso.split('-').reverse().join('/');

/** d : inscription enregistrée ; reglages : { clé: valeur }. Renvoie { corps, manquants, total }. */
export function remplir(d, reglages) {
  const r = (cle) => (reglages[cle] ?? '').trim();
  const prix = (cle) => {
    if (!/^\d+$/.test(r(cle))) throw new Error(`réglage de prix invalide : ${cle}`);
    return Number(r(cle));
  };
  const mineur = Boolean(d.parent_nom);
  const valeurs = {
    ...d, ref: d.reference, naissance: dateFr(d.naissance),
    filiere: FILIERES[d.filiere], facs: Object.keys(FACS).filter((f) => d.facs.includes(f)).map((f) => FACS[f].nom).join(' et '),
    majorite: mineur
      ? `mineur(e) à la date de signature, représenté(e) par ${d.parent_nom}, son parent ou représentant légal (e-mail : ${d.parent_email}, téléphone : ${d.parent_telephone})`
      : 'majeur(e) à la date de signature',
  };
  const manquants = new Set();
  const lire = (cle) => valeurs[cle] ?? r(cle);
  const poser = (ligne) => ligne
    .replace(/\[\[(.*?\{(\w+)\}.*?)\]\]/g, (_, passage, cle) => {
      if (lire(cle)) return passage;
      manquants.add(cle);
      return '';
    })
    .replace(/\{(\w+)\}/g, (_, cle) => {
      if (!lire(cle)) throw new Error(`réglage obligatoire vide : ${cle}`);
      return lire(cle);
    });

  const examens = Object.keys(FACS).map((f) => [FACS[f].ville, d.facs.includes(f) ? prix(`prix_examen_${f}`) : null]);
  const total = prix('prix_accompagnement') + examens.reduce((s, [, p]) => s + (p ?? 0), 0);
  const etudiant = `${d.prenom} ${d.nom}`;
  const tables = {
    '@prix': () => tableau([
      ['Élément', 'Montant'], ['Accompagnement Cap EuroMed', `${prix('prix_accompagnement')} €`],
      ...examens.map(([v, p]) => [`Participation à l’examen de ${v}`, p === null ? 'non choisi' : `${p} €`]),
      ['Total à payer', `${total} €`],
    ], [6400, 2670]),
    '@signatures': () => (mineur
      ? tableau([['', 'Cap EuroMed', 'L’Étudiant', 'Son représentant légal'], ['Nom', 'Antoine Fontana', etudiant, d.parent_nom], ['Date', '', '', ''], ['Signature', '', '', '']], [1270, 2600, 2600, 2600], 1300)
      : tableau([['', 'Cap EuroMed', 'L’Étudiant'], ['Nom', 'Antoine Fontana', etudiant], ['Date', '', ''], ['Signature', '', '']], [1470, 3800, 3800], 1300)),
  };

  const corps = MODELE.trim().split('\n').map((brut) => {
    if (tables[brut]) return tables[brut]();
    const saut = brut.startsWith('%'), centre = brut.startsWith('^');
    const l = poser(brut.replace(/^[%^]/, ''));
    if (!l) return '';
    if (l.startsWith('# ')) return par(l.slice(2), { align: 'center', gras: true, gris: true, taille: 34 });
    if (l.startsWith('## ')) return par(l.slice(3), { align: 'left', gras: true, gris: true, taille: 25, avant: 260, suivi: true, saut });
    return par(l, { align: centre ? 'center' : 'both', apres: centre ? 320 : 120, retrait: /^([a-d]\)|☐)/.test(l), suivi: l.startsWith('L’Étudiant reconnaît') || / :$/.test(l) && !l.startsWith('Signature') });
  }).join('');
  return { corps, manquants: [...manquants], total };
}

/** Fichier .docx (octets). zipSync vient de fflate. */
export function docx(corps, zipSync) {
  const t = (s) => new TextEncoder().encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${s}`);
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const P = 'http://schemas.openxmlformats.org/package/2006';
  const M = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
  return zipSync({
    '[Content_Types].xml': t(`<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${M}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${M}.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${M}.footer+xml"/></Types>`),
    '_rels/.rels': t(`<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`),
    'word/_rels/document.xml.rels': t(`<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/footer" Target="footer1.xml"/></Relationships>`),
    'word/styles.xml': t(`<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`),
    'word/footer1.xml': t(`<w:ftr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr>${run('Page ', { taille: 18 })}<w:fldSimple w:instr=" PAGE ">${run('1', { taille: 18 })}</w:fldSimple>${run(' sur ', { taille: 18 })}<w:fldSimple w:instr=" NUMPAGES ">${run('1', { taille: 18 })}</w:fldSimple></w:p></w:ftr>`),
    'word/document.xml': t(`<w:document ${W} xmlns:r="${R}"><w:body>${corps}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1418" w:bottom="1200" w:left="1418" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`),
  });
}
