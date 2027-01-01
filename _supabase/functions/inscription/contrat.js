// Contrat d'accompagnement : texte du modèle, remplissage et fichier Word.
// Texte repris du document « Contrat d'accompagnement Cap EuroMed ». S'il change là-bas, le reporter ici.
// Dépôt public : ni RIB ni adresse ici, ils sont dans la table privée « contrat_reglages ».
const FACS = {
  kosice: { ville: 'Košice', nom: 'Université Pavol Jozef Šafárik, Košice' },
  bratislava: { ville: 'Bratislava', nom: 'Université Comenius, Bratislava' },
};
const FILIERES = { medecine: 'Médecine', dentaire: 'Dentaire' };

// Repères de mise en page : ^ en-tête, # et ## titres, | ligne d'un encadré, **gras**, % nouvelle page, @ tableau.
// [[…]] : passage retiré quand son réglage est vide (rien d'inventé, rien « à compléter »).
const MODELE = `
^# Contrat d’accompagnement Cap EuroMed
^Contrat n° {ref}, conclu à distance.
Entre les soussignés :
|**Cap EuroMed**[[, {forme_juridique}]][[, dont l’adresse est {adresse_agence}]][[, numéro d’entreprise {numero_entreprise}]][[, numéro de TVA {numero_tva}]], représentée par Antoine Fontana, e-mail : {email_agence}, téléphone et WhatsApp : +33 7 83 11 91 80,
|ci-après « Cap EuroMed », d’une part,
Et :
|**{prenom} {nom}**, né(e) le {naissance}, {majorite}, demeurant {adresse}, e-mail : {email}, téléphone : {telephone},
|ci-après « l’Étudiant », d’autre part,
Il a été convenu ce qui suit.
## Article 1. Objet du contrat
1.1 Cap EuroMed accompagne l’Étudiant dans sa candidature, sa préparation et son installation pour des études en Europe.
1.2 Le projet de l’Étudiant est le suivant : filière visée : {filiere} ; faculté(s) visée(s) : {facs} ; rentrée visée : {rentree}.
1.3 Cap EuroMed est une agence privée, indépendante des universités. Chaque faculté décide seule des admissions, fixe ses frais de scolarité et organise ses examens.
## Article 2. Prestations comprises
L’accompagnement comprend les prestations suivantes :
2.1 **Dossier de candidature** : conseils pour le choix de la faculté, liste des pièces, relecture, aide à la constitution et au dépôt du dossier dans chaque faculté choisie.
2.2 **Traductions officielles** : Cap EuroMed fait réaliser et paie les traductions officielles exigées par les facultés choisies pour le dossier de candidature.
2.3 **Préparation au test** : conseils de méthode, programme de révision et entraînement adapté au test visé.
2.4 **Espace étudiant** : accès personnel aux ressources de révision, dont des banques de questions à jour, et au suivi de la progression.
2.5 **Visios de suivi** : visios pour faire le point, sans nombre fixé à l’avance. Elles ont lieu aussi souvent que possible, sur rendez-vous, selon les besoins de l’Étudiant et les disponibilités de Cap EuroMed, avec des échanges par WhatsApp entre les visios.
2.6 **Aide au logement** : conseils, orientation dans les recherches et aide aux démarches de réservation.
2.7 **Accueil à l’arrivée** : accueil dans la ville d’études, à une date convenue ensemble.
2.8 **Intégration** : pour des études à Košice, mise en relation avec un groupe de Français sur place, en plus de l’équipe de Cap EuroMed.
2.9 **Démarches sur place** : aide pour l’inscription à la faculté, l’enregistrement du séjour, la banque et l’assurance santé.
## Article 3. Frais non compris
3.1 Restent à la charge de l’Étudiant : la participation aux examens indiquée à l’article 5, les voyages, les frais de scolarité, le logement et la vie sur place.
3.2 Cap EuroMed ne facture aucun autre frais sans l’accord écrit de l’Étudiant.
## Article 4. Durée
L’accompagnement commence dès que Cap EuroMed a reçu le contrat signé et le paiement, sous réserve du choix fait à l’article 8. Il se poursuit jusqu’à la fin de la première année universitaire de l’Étudiant dans la faculté qui l’a admis.
## Article 5. Prix et paiement
@prix
5.1 Ces montants sont toutes taxes comprises. La participation aux examens couvre une candidature par faculté choisie. Cap EuroMed l’encaisse, puis règle les frais d’examen à la faculté pour l’Étudiant. Si la faculté facture un montant plus élevé, Cap EuroMed paie la différence.
5.2 Le total est payable en une fois, par virement, à la signature du contrat :
|[[Titulaire du compte : {titulaire_compte}]]
|[[IBAN : {iban}]]
|[[BIC : {bic}]]
|Libellé : {ref}
## Article 6. Échec au test ou absence d’admission
6.1 Les 250 € financent un travail d’accompagnement, qui démarre dès l’inscription. Ils restent donc acquis à Cap EuroMed quel que soit le résultat du test ou la décision de la faculté, car aucune agence ne peut garantir une admission.
6.2 Si l’Étudiant n’est pas admis, Cap EuroMed reste à ses côtés, sans nouveaux frais d’accompagnement. L’Étudiant peut choisir l’une de ces solutions, ou les deux :
a) préparer une nouvelle session du test ;
b) présenter sa candidature dans une autre faculté.
6.3 Cette aide est disponible jusqu’à la rentrée universitaire qui suit celle indiquée à l’article 1. Seuls les frais d’examen d’une nouvelle candidature sont à la charge de l’Étudiant.
## Article 7. Fin anticipée du contrat et remboursements
7.1 **Changement d’avis.** L’Étudiant peut arrêter l’accompagnement à tout moment, par simple e-mail. Pendant les 14 premiers jours, l’article 8 s’applique. Après ce délai, les 250 € restent acquis à Cap EuroMed, car ils correspondent à un accompagnement engagé et réservé pour l’Étudiant.
7.2 **Frais d’examen.** La participation aux examens est remboursée en totalité tant que Cap EuroMed n’a pas réglé la faculté concernée. Une fois les frais réglés à la faculté, elle n’est plus remboursable, sauf si la faculté rembourse elle-même.
7.3 **Force majeure ou motif sérieux.** Si un événement de force majeure, un problème de santé grave ou un autre motif légitime et impérieux empêche l’Étudiant de poursuivre son projet, il ne paie que les prestations déjà fournies. Le reste des 250 € lui est remboursé sur présentation d’un justificatif.
7.4 **Arrêt par Cap EuroMed.** Si Cap EuroMed met fin au contrat sans faute de l’Étudiant ni force majeure, elle lui rembourse les 250 € et les frais d’examen non encore réglés. Elle lui verse aussi une indemnité de 250 €.
7.5 Les remboursements sont faits par virement, dans les 14 jours suivant la demande.
## Article 8. Droit de rétractation
8.1 L’Étudiant peut se rétracter sans donner de motif pendant 14 jours à compter du lendemain de la signature du contrat. Si le délai se termine un samedi, un dimanche ou un jour férié, il est prolongé jusqu’au premier jour ouvrable suivant.
8.2 Il lui suffit d’envoyer sa décision avant la fin du délai, par e-mail ou par courrier, aux coordonnées de Cap EuroMed. Il peut utiliser le formulaire joint en annexe, sans obligation.
8.3 Cap EuroMed rembourse alors les sommes reçues dans les 14 jours suivant cette information, par virement et sans frais. Deux situations sont possibles :
a) l’accompagnement n’a pas commencé : le remboursement est total ;
b) l’accompagnement a commencé à la demande expresse de l’Étudiant : Cap EuroMed conserve seulement la part du prix qui correspond aux prestations déjà fournies, en proportion du prix total.
8.4 Choix de l’Étudiant (cocher une case) :
|☐ Je demande expressément que l’accompagnement commence tout de suite, avant la fin du délai de 14 jours. Je sais que, si je me rétracte, je paierai la part correspondant aux prestations déjà fournies. Je reconnais aussi que je perdrai mon droit de rétractation une fois le contrat entièrement exécuté.
|☐ Je préfère que l’accompagnement commence après la fin du délai de 14 jours.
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

// ---------- Mise en page ----------
// Couleurs du site, assombries pour rester lisibles une fois imprimées en noir et blanc.
// Georgia et Arial : polices de secours du site, présentes sur tous les ordinateurs.
export const ENCRE = '030302', GRIS = '595957', ACCENT = 'C93600', CREME = 'FFF6EC', FILET = 'DDD3C8';
const LARGEUR = 9354; // largeur utile de la page, en vingtièmes de point
const RETRAIT = 567;  // décalage du texte après « 1.1 », « a) » ou la case à cocher
// Logo du site (marque et nom en Lora), 895 × 160 px.
export const LOGO = 'iVBORw0KGgoAAAANSUhEUgAAA38AAACgBAMAAABOGcjbAAAAMFBMVEX////09PTc3NzFxcWvr6+Tk5J+fn5qampSUlH/RQBFRURwNB4YGBYEAwEDAwIDAgG9RGpFAAAXtElEQVR42u1da5AUVZb+Mqu6G42JtXgrO7uRFA8BIyZ6oAfxsUZO2yIiY/QowwoIU9OBjMqMW4soCD5aB2YcaKGXZWRUVntZH4ioHYSKKBC1Exuu8mhqjaV5tU3G7KwPFKjZ1YWurs7aHzcfNzNvZmVWZVV2a54f0FWZdR/nu+ec79y8eS8QSiihhBJKKKGEMgCFoz9EFo2J17v/bVd3x7vpUIX9B8ArNwtefy7/5slQh/0EQH7l0mIKOD5XCrXYHwDkHk4WV0LPxEyoxuCEV/FbUiR+qHk7FqoxcAvk5m8svoyjN4c2GJhEyH+TXi2hjOFj3ggVGawF8geFUgqR60IiE2wMnCmUVsgLoSIDdaFV75dYyvAPQxMM0gKvKrmYfwk1GSCAfGvJxVwkhKoMDsBLS9c+/1ioyuBY6Oti6eVkLw11GZQFRn3AD9ViqMugAPTHdkIfGhiAt/pS0LhQlwEByCV8Kag6FiozGACr/MkA+MZQmcGw0O+l/Cnpq78OtRmIBSZ8KqkqVGYwAIohgAMawIjgV0lCqM1AAPStqDCVDwTAaAjgwAZwrG9F1YfaDAJA/yIXH2ozCABjPqaUoYQAhhIC+C0DsNa3oiKhNkMSE0qAAIYSCIAILXDAYbb2Rf1DNNTHQBPuF4t6QgAHLHrx+JWGF3ELACgfkijTnRIGzGBlezxu/soZQI7GD/Kh2ox/Q2n04LOnQki8SYP1K2cA+ySjPaZ9MsHI9dObAMj73t0jAQB3J7A9EwJUjCGcdbra2278XNXodPcQt/DduVgbCPLTz0oAdwaI+wngCIeGlnGkjBeVP/an7W+arnS+7588l6+C1XOZSwBPmtoRudUHAIc/LdIfs7engLM+A+i0UmuyVDYAr1MH/M6E/U0dCoAXRhUBoNwdFQwAOidvZp3mfejkhOMG/FC9owmQKuh0YhWo43r7S9ESwtCQIcOmeoqBZZAR6sukXXulwXX1APiWSzZI3zB+66DW6hKLFoIFMPoO+X9Xy2EAmLpCBLDqVFktsGsfzuUz3OjplRslNYJtj9QlEL85VBxpCdYCubUCAGTvVva12D/7oSTAP/NvPtfz6eJT57IfAQCOzld1uerux8vsQj9dfOpcLg0AYpvdPUoAeXMdBiKA1yQAIDtNG5/yaiR9esONli92AH9BqIK+iU3fpszG8nbv5EmALFBP2AJI6E12oU9VVnYGumonAMgzKP8ir06VlayspInYi62V6unYAhzmOAYkgHMBAPcbkhP57nICKBssIb+2UiS3ugCH2TAgAaxqBYCvnzd++3myjFVmjR97UpVJIxCtdTbN1IAE8CYAkH9k/npbGU2hz5TIPlKpvjY6chg5MxABjDQDwNG0xUrayleneerhZKXmCZocOUwOAxHAywQA8i+tFx4qX52y6XNvhVyoHb1XOEx+QALYBADn09YLF8pXpzmflqXyW6DswGKq/a6uggBGkwDwMMtMWivXivbyV5GTYPvK+ViLTxg4AF4KADlmvHuuYhYIqQIutM2exTQiKw1UAJvsveUXlWtFptwVxJBPATYPJLhGwl8GYgyMJAHgXrbT+QYBCOAEYPPKeVTAPgl+voZQOQAvA4AcOwT1SfjGSEwZj9UCayrD9yDMZLsf2w5T9REIN9lzTfUA0GMXNZorZ4Hlj4E5SQDQyKBmdZBT1/lqgSwAT6Zts6pujQt43qArCQB7bS6mKmYgX+6Rym6BZDz+uJXFYXozGV8dHwPAM2kXv+s7/H2PFQkaP2NIt+WbeIFVh0OE7qLC2Sdziow1tR3mb0Zfco7ZxDwZj4wHEnwCvQ5dGnxJh+1FLs6ujTEUzrrq0KliRopsZ2lGFsP/7Y6Og+8dOr3M7O24ldsJIbrnYNee7g+aSuVV2180fzVtO03/J2xPkj+Gt3y5Z78hMZje8uWBPYc+WBRjWWAXANQwlbAPbAvkpu/oOrDny5fZOw1MbzlzYM+h/dbaWAC6G9heifB4wPJsgPLNdFduP7i5XgAQXXnURASuWdYQA3D7gdVxAONbStstn1vVYFbXyLcbqCqrXmogoM043gSM3VKrQ//QtiYAGL92l8goOQsAvMiah2lj6zfy5LZ6APyNO963ghRVahu79kSTCwDdxQivEwqiY7pADQduyVOaDmteonvDz9sJxIA7tBtmvl8CI4nMT5q/GrfLoLffCmQJ0aSXSP3a8/zoAe39hMt3/NhYhoC8wqpFBpGT00y1R19NaFZvOcpo+H6ttmjL0oIx0K1pZbzpLgEA+woPB+MhahM2KksPqpYOJUcbxgynBE048pdFgbcYg4c2GMy7OoEhdZpBcncqN3AARqordibFiPVE91M/5Z8VLE9n8+1JAE3NViX0ZogFxgx2GN1OgT3hrWuMqcduuqErCwLoluF6w49wGFuy2XeD6llmLgVwfFX3H+tWiABmiuQ3NcvVaq8wrGu56LFHiwHwCcs3gwxfcU/o2ohoZsmL7SQSCwB27+j485SrkgC/6rClX6kkK5WPiOgFA0BurQhA/u2pP49ZLAATkzR/5V8RAODdvae4cYsEd3lgGYT4DHt+qyaYVVsBvLUAwP7ZLQmA32raxTK6FcDu16Qxy0lnljzvMi2o+hyPtxbT9JsE06C9Igmgcy6A9/bGEgD/Mn0Cn4A8cBAAqmIZBodhyDUJAMfmScB7rx8DsLKN+uE8EQBWrwfw3tNkXV0QMzFRl+F1LoDOBcStPgAAg0w33CNAXjZ3x8FX6sjDdd7tmSPFTT9yqNoKyL+uU8ABENkKoGcWaeP9EoAay2K3XiaLGQm0qRZI62YngGMzJQA4fS2A6D/oF0nZm9YTR7XpjqAAHAYAuYIEl28F5FlqbtEMIKpF9+59hBnIs58DAHkT4SAThaIAlPdYk1GDechdigECudkt1NC7WQAwV+lK30KAcfZUTp+7MBA5OcVg+fMA5OYpXx+VANyoX1wOAEe0lSBv3xsQgIIjCdUjEYDzWg+3AOp2+Ofr4nUKlPerEedFCQD4fy4CwIbJw243Xv66Ll6nr9WUGyYPu5KYRxuwOKU8CE4rX+C8FvU6JQD8VlNP862sVD6JLKwWWNUK4Cl1hOQXEkalKiQJ4yqGlwMCsNZd6jEbwJPGdIo4377ujNLWI9qiNjL6MbEIADskc8/1Cgw3cJOAN9sBtKrzEFcDwLM61AsBYEKM4oB5KFPW1RYil1O1QAF4k+psFBMEgNXqpwcA4zKifJAWWBhAo9PpkwxcLgYA8gIY+0o5WU8xkMG2hzBuaEbuXjUDupABuFYAOYoNHQeAqJkedenUuwCH4du0npBOtwIYpABsv4qh0gCKrngEJwC4T9d5CkA0ZgDwLSoa9RG8H3fXhMIMipEZVYvYnAGA/05BvgNAjaAgqfGVFABMN40LMufUaJ6MarNa4CjAuM43RfGfSQBwIRU8gGQ/oYIA8oBhy660ZryaHKY/vAKGp3IJIFcIQI5YTY4kmvnZP5+dAjAHMC0BeQQABglGW89JAPD3hgIbmXPBTTA9Jj1IuaJmoMBSyAoByLmzAc7UpIwBwBh7zhHVteVsuurd5FdTALgkYHqockJXNTUuWmFO5blG0l6jBUaSMM0R53T+UyWazbOfA5hnGY1gbyWE7NmuggYQmTJlcjweHz14sMMsgpPIPzVOBwiAaV0S4dY3mHqxz+IbFA5DLmvdqNEiphYYdOo2EgDk9sIJdn+RvNYBCkAn+0olwZx01JO2m0tsUo9x1E3Q0nQd4rYE9IdHqgWeJqk85TNrmKvvZgOmZRayjsutQKFVs/3LAuU2I4Cy1QKNchCAf0dWMEgM3mOQMdO6gnbAsA40r9slTZAnK3PBeUOnkipvMVI3sg1oAgD29B8AC07E4DlYF645AZj1FUCWGI2bnBRmoiIdLD9O3mu7nsFh8ia/CvUZk8XvkGOt2h25V0UBLCydz8m72k0W6CSE7Pm4a20BD0oyO1M0JR71eq2nkm6XUQP2WeuorGZ0M6OaepULv9XPAJSXDZvv6bcSnMPk0cU31MWHDK27MVVCVKY4DEulxOdHWN69RqB/mrMWOVZ3t1buXQereQaVyNvGmBLBT+mRiSkndxzqziDffeAnkh89IPrOsACsNrW219SyagOHUYGttbNAQb1YYAK5Qiw0X66CpYJhUtXywj+4K9ExUDNVmk+JAHjTziJkcai+2UG9OtryNM61AHDxWbZliSZSHqAF5t3q2asQ/xJ3cecxP6qrZY7GNNU7LQbm2/SEnNiibAXQ8fhUTnTBAwY6gF+67oUvy/dFJoBsN5AypPJ8grUmj3cKHBF8CwCUXXOkfKr02mymdDPMQHwCoDY7iGqul7ZARwA5N9GnojGQL1fBHrxtaQCioAVqLlRhMY1pM4cxuFASLp/DOeQz5B/l/3NqbZJnAAXJfV/6CYCuspRM6bVxTgCa9dKXEqFP89XrGTm1sx+5u3MFszZXJ6lEiyX7XLn0rBL2KVPiccFPC0TZAJTZAaJdpBQsGhM6gwsVnGzEuwXGXfmauDcAJQEeDufhbrhL9F37vlmg5LIi8kCCrC3kE/qrdZa9NbkSnBzjpkiti9+5uokejV4C7vjXtokuYfBggUduaPcHQMGJSVEKVR5ImDgMwwK5EuY9WDodx6taMm/KoR3U4/kFzzQA8LWujHvGS8of3ZLLU0FdwXjmjE+mzLtshMJi2hUOs4EOmZwLC4wV6UKBMeofB8xXppSWcAsuAOSWkDUuJ7bskS7+k7+huEzQyWxN51uTUCe566lnGN58udAv8kAl4W50cef8xwHg+OxpWyTXLiUIKuNCoe2AOv8tIpemAeRcp7H9BMA+dRwWkqs3AsCuq/aVxAvLJDb6pulijLKwE4Cy2QFnfjXXjd4zJTiFMgFYmMWMfBMAOud7swa5Qr3Ie5soyGkzNAYOkzGPCEcQRvcnAAsuAOR3AcDRaz26s8qe4cMXsEAdwBQA/AxAjXltGe9igiPjJspXCkCyfowvlN1NEgDk5rsf9qT9KS9NGbG4sdheyE5+RLJJnsaaOIzVAqOeHHYwACrzSAUAJC+J7JK8WkPaS0sufaKxWBIre7NAkspXmTgMvcuBUmDMS20BAUiWvy5yvmmUACD7Uw/Fxr0D6Im5ciyVCiyiqD+nzxhT+Wgta3uRGN0IwSHsRPoJgORh2CDnm5oAw4buhVtXy5pvcJZY8Z3IS3qlZgB7GaUrqTyihrW7Gf0+peWCe4fNBQUgWWbHO4Yfsh+epw3dayndeQMwX0z325n6rtXthRX5m1ANvMFOD9qZI8Jg77X9wwKVpi518lVVAGMluaOvE+105wSgVDSAKaa+a7V4x+x0lZHDGN7wTDlQgz7JRSZfOQD3A1CWprOkZiswQve1bjmMAJheLSgoAm2BHv0pWcN7PWsUtbEcNNl4MmbgMIwCx3gZLkEBSN4IsX0bc/FM0WbJkKPTBWBePV3Y62b0eoRiInmU0Qj2LmJks4N6xhZpMTpKRp2mBn7YTwCUiZp/xb4abeYFt+9h03Zrrzs7ssKJNCHxCGCvBAA1MSuAPXqtVIzrSwHAMqOTkC00pyrmYIHj+gmAIAfPXcT2CDORbXNlgRnDJxev71iGiiHxFuwrYOWIZK2gaVJ+BO3GTVC0KXHjDZvhZcftIgDwOZm+ijkxggoCmE0BAP+PTK22YTdDbwWtMQkom1l4MdqMPr4bGdHRSV4HYHzpCJgMADYbRu0zUDhK5zHDhZ+Zf7cqAXX61Jm5V3JpPdnsZCLLBO+B/HeMFhU6lZe829PmKd+rN1hg3ODGHTMu6EZh3D8koY1OQjloJ6F41pxk17APASh7OVJSnXxCc8BGdL3lgTGgcJ9cC3lZmf+d9cqkZnRmFJVSMw98oeP+BgGWF4gK8dZmA4A0fbjaTRBMAfomEqREkZ59MFmxglyvRasxA7erMSUSK4jzIW29nL4yzROAgq/2qu7r8pjF4b9A3grMAIbNwq8WNUWzZSlA79ni3HgFc0E1kS5TgOFbjTEwYu9G+KR5FKn+gxOYQbPL0rCYIdc3cbtJSTyjT0pVJ8xjOu8WkggrYy1elFnqJSanzq8TcCStQaWZyIidBcqrSsK4Z4u1sRb09dnYHADwunKuFhij1UKpyCsWi6lvloE6UChi5lnEC75haZhW2SvWwBJ9QTnMRnkZfw1F9rzZlGnalhdKA7CPbNXGP2NwGNGWBHIL9LxH3S5APS9ZsvXqcwHgWMZm8DGnNyY0mxj8MvXjyJ0mFspeOJlLAsAgvfBokvYClozuhIXDmDhsT8ocWPjtAjpJrpo0MffqrfBkgZhCQ8ZPQYlylIzH6HZql9sr9yeAzZLuaGpIByNrBda7cct1BKOtULe6sksRzcsSRrykf0mc18WKOqObzS93i+ykZpvJ5U0DkNW8wFRznb0WDlNlMgNS60Rtu7XIQyJkpSn/Tv7bpCKwDR4B5H/wE11uE0oFMD9X0daz92mt3SUA5x+l5jn4LfUAf+OBBDDfaoE1b1LUFcDbNiGSW2YFkJ93TLCkBL8XACC6X0Tn6/QvCNuxAphtBoArVDOKbgTw+wwdRw119qXM04NzTQV+Qkb1LGWaeNirSeBtxSX3EocxiaiLXynigmRsFXcWvskQF/fMUgdarqX7HD+lLi4AkBuU9q5XIlLuD/UAcOSHpwE89a+jh3zWBuAWQgiOzSOYzXwBQHYC24PyM0lFa/4DABcDMJgbo26yfCtRWRXJCbLzuv+3YbkAueHYJwDmDB4y+J00cMdGADifGD3kA+NMT/Q0AOSmpwEgsi4BXBilXBq6JAnIq0bH45u03OaWNuAj3ePyM8hO7V0S+BHXAQBG/Se5tHvLx/8Tn7oaQG682qvqz5TQe08aY5YkgKaFInA+MXj0dx4OBEBFL8ZJtkVqiPjuR4ZwM/W/1FOxNjbrACK3bm8HIg8uBYCmdmYtkxwPplcAxCM0mcSvNtR8qt1w+Rp9BZ25DlJ47q7XgR88KFLjb5a+6+RSDcDv/JH+VPUh5QO+UnYjXmjmYfr9+rWuP4kAOq9VB/n/fbfiiTwA1kng8v2agj6h/aG8XJKZ/CX64J79O75YCgBH2gvMlzlOx7XQX3ZuoD3TSIcVkJ33AkB0y8HtHbtFAGvSTiO4B/SzJCYPfMFo4tjUxrg2VgSQu8PMq3nJN2jczULnV5snTtbop1rL9I7Cv36eNS/6IOkN0e/RvympxeepwdQzy/08+otkTilOXPIm5yfQOcnIYViam2O44S36pGb5Lsl4YyZgACHf9wsDzb6N7n+nzvJ/tx6s5WafU/Mlu64pkVOt0QbT8Zsy7p9k5Z9aT42/Agdj59sLP+LMXSlRDmmB4drpGZJ+KWXddHF9wi8As5e6vXPYYjX76nrGNBOtngqR+7ll/p6Eg6b2YSvI8SW5FaUf/MnfThj6riUZbz+c+gDxAbnlzxe69Xupj8TCDZnzAHGu76xNm68Nf1q0uwRwxkBeivRc5v7eoQ23QT589mPGOoSxc2pxsPsgwzMoAALDbhtc2/Hxa760ui4ev6S7e6/3H46rH42zbhoRqT3jxs3xDd8f2td9IM1Kieomj+nr/pi5aIO7t9kvADUyXS7RAAyFwj3jW1H5UJtBAJj2rai+UJtBANjtW1HdoTaDADDrW1FtoTaDANA/x5cOtRkIgH5l8nIIYCAA+naueW+ozBDAUIoA8LhPJa0PlRkMgL3+BEE5JKEBAeiT5rOZUJnBAKgsDSlVTpa/rbEQLiaAn/lS0KOhLoMCkDo9snhxPOMulLIC6PHtHrY8U4G2hi7UBsDzpfNQshI8lGAAVBZwlyLnM6EFBgeguoC7BPllJdoqhnDZANh7S4ml2C3P9LepAuDLztffPADxfmlRMLegEk2NhGjZAijPLKmQzVIlmjoSgJvDxL9dogzrr86XEGAu/KgiLX1eAIB1o+pqj4a4aaK+9R5Zlyi2iOyMdAUaOu5urYFf/1WImybqWyB9y1AkgtlplfBqkQ9DrBxiIAB5WXEP9I5XBL9QCgIIefVN3qGQ11wV4tcvYiDxU4vGxOvd/7aru+PddKXaSR0VIx8OcQsllFBCCSWUUEIZ2PL/hQieqrKdyxcAAAAASUVORK5CYII=';

const esc = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const GRAS = '\u0001'; // remplace ** une fois le modèle lu : une réponse de l'étudiant ne peut pas changer la mise en forme
const TAB = '<w:r><w:tab/></w:r>';

const run = (t, { gras, taille, couleur, serif } = {}) => `<w:r><w:rPr>${serif ? '<w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/>' : ''}${gras ? '<w:b/>' : ''}${couleur ? `<w:color w:val="${couleur}"/>` : ''}${taille ? `<w:sz w:val="${taille}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const riche = (t, o = {}) => t.split(GRAS).map((m, i) => (m ? run(m, i % 2 ? { ...o, gras: true } : o) : '')).join('');
const par = (contenu, { style, suivi, saut, tabs, avant, apres, retrait, suspendu, align } = {}) => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${suivi ? '<w:keepNext/>' : ''}${saut ? '<w:pageBreakBefore/>' : ''}${tabs ? `<w:tabs>${tabs}</w:tabs>` : ''}${avant === undefined && apres === undefined ? '' : `<w:spacing${avant === undefined ? '' : ` w:before="${avant}"`}${apres === undefined ? '' : ` w:after="${apres}"`}/>`}${retrait ? `<w:ind w:left="${retrait}"${suspendu ? ` w:hanging="${suspendu}"` : ''}/>` : ''}${align ? `<w:jc w:val="${align}"/>` : ''}</w:pPr>${contenu}</w:p>`;
// Petit espace après un tableau (Word exige un paragraphe entre deux tableaux).
const espace = (h = 160) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="${h}" w:lineRule="exact"/></w:pPr></w:p>`;

const bord = (nom, couleur, sz = 4) => `<w:${nom} w:val="${couleur ? 'single' : 'nil'}"${couleur ? ` w:sz="${sz}" w:space="0" w:color="${couleur}"` : ''}/>`;
const cellule = (contenu, largeur, { fond, bords = '', valign } = {}) => `<w:tc><w:tcPr><w:tcW w:w="${largeur}" w:type="dxa"/>${bords ? `<w:tcBorders>${bords}</w:tcBorders>` : ''}${fond ? `<w:shd w:val="clear" w:color="auto" w:fill="${fond}"/>` : ''}${valign ? `<w:vAlign w:val="${valign}"/>` : ''}</w:tcPr>${contenu}</w:tc>`;
const rangee = (cellules, { hauteur, titre } = {}) => `<w:tr><w:trPr><w:cantSplit/>${hauteur ? `<w:trHeight w:val="${hauteur}"/>` : ''}${titre ? '<w:tblHeader/>' : ''}</w:trPr>${cellules.join('')}</w:tr>`;
const table = (rangees, largeurs, { marge = 90, cote = 140 } = {}) => `<w:tbl><w:tblPr><w:tblW w:w="${largeurs.reduce((a, b) => a + b)}" w:type="dxa"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${marge}" w:type="dxa"/><w:left w:w="${cote}" w:type="dxa"/><w:bottom w:w="${marge}" w:type="dxa"/><w:right w:w="${cote}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${largeurs.map((l) => `<w:gridCol w:w="${l}"/>`).join('')}</w:tblGrid>${rangees.join('')}</w:tbl>`;

/** Encadré crème : parties, coordonnées bancaires, cases à cocher. */
function encadre(lignes) {
  const contenu = lignes.map((l, i) => {
    const o = { apres: i === lignes.length - 1 ? 0 : 80, suivi: i < lignes.length - 1 };
    if (l.startsWith('☐')) return par(`${run('☐', { taille: 24 })}${TAB}${riche(l.slice(2))}`, { ...o, retrait: 454, suspendu: 454, tabs: '<w:tab w:val="left" w:pos="454"/>' });
    const champ = l.match(/^(Titulaire du compte|IBAN|BIC|Libellé) : (.*)$/);
    if (champ) return par(`${run(`${champ[1]} :`, { couleur: GRIS })}${TAB}${run(champ[2], { gras: true })}`, { ...o, tabs: '<w:tab w:val="left" w:pos="2300"/>', retrait: 2300, suspendu: 2300 });
    return par(riche(l, l.startsWith('ci-après') ? { couleur: GRIS } : {}), o);
  }).join('');
  const bords = ['top', 'left', 'bottom', 'right'].map((b) => bord(b, FILET)).join('');
  return table([rangee([cellule(contenu, LARGEUR, { fond: CREME, bords })])], [LARGEUR], { marge: 150, cote: 220 }) + espace();
}

function tableauPrix(lignes) {
  const largeurs = [6804, LARGEUR - 6804];
  return table(lignes.map((cells, i) => {
    const tete = i === 0, total = i === lignes.length - 1;
    const bords = bord('top', total ? ENCRE : null, 8) + bord('bottom', tete || total ? ENCRE : FILET, tete || total ? 8 : 4);
    const style = tete ? { couleur: GRIS, taille: 19 } : total ? { gras: true, taille: 23 } : {};
    return rangee(cells.map((c, j) => cellule(
      par(run(c, c === 'non choisi' ? { couleur: GRIS } : style), { apres: 0, suivi: !total, align: j ? 'right' : 'left' }),
      largeurs[j], { bords, fond: total ? CREME : '', valign: 'center' },
    )), { titre: tete });
  }), largeurs, { marge: 100 }) + espace(200);
}

function tableauSignatures(lignes, largeurs) {
  return table(lignes.map((cells, i) => {
    const tete = i === 0, fin = i === lignes.length - 1;
    return rangee(cells.map((c, j) => cellule(
      par(run(c, tete ? { serif: true, taille: 23 } : j === 0 ? { couleur: GRIS, taille: 19 } : { gras: i === 1 }), { apres: 0, suivi: !fin }),
      largeurs[j], { fond: tete ? CREME : '', bords: ['top', 'left', 'bottom', 'right'].map((b) => bord(b, FILET)).join('') },
    )), { hauteur: fin ? 1400 : 420 });
  }), largeurs);
}

const dateFr = (iso) => iso.split('-').reverse().join('/');

/** d : inscription enregistrée ; reglages : { clé: valeur } ; dateSignature : date de signature de Cap EuroMed, si elle signe.
    Renvoie { blocs, corps, manquants, total } : blocs = contenu sans mise en page (pour le PDF), corps = le même en Word. */
export function remplir(d, reglages, dateSignature = '') {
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
  const poser = (ligne) => ligne.replaceAll('**', GRAS)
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
    '@prix': { type: 'prix', lignes: [
      ['Élément', 'Montant'], ['Accompagnement Cap EuroMed', `${prix('prix_accompagnement')} €`],
      ...examens.map(([v, p]) => [`Participation à l’examen de ${v}`, p === null ? 'non choisi' : `${p} €`]),
      ['Total à payer', `${total} €`],
    ] },
    '@signatures': mineur
      ? { type: 'signatures', lignes: [['', 'Cap EuroMed', 'L’Étudiant', 'Son représentant légal'], ['Nom', 'Antoine Fontana', etudiant, d.parent_nom], ['Date', dateSignature, '', ''], ['Signature', '', '', '']], largeurs: [1254, 2700, 2700, 2700] }
      : { type: 'signatures', lignes: [['', 'Cap EuroMed', 'L’Étudiant'], ['Nom', 'Antoine Fontana', etudiant], ['Date', dateSignature, ''], ['Signature', '', '']], largeurs: [1354, 4000, 4000] },
  };

  const blocs = [];
  let boite = null; // encadré en cours
  for (const brut of MODELE.trim().split('\n')) {
    if (brut.startsWith('|')) {
      const l = poser(brut.slice(1));
      if (!boite) blocs.push(boite = { type: 'boite', lignes: [] });
      if (l) boite.lignes.push(l);
      continue;
    }
    boite = null;
    blocs.push(tables[brut] ?? { type: 'par', texte: poser(brut.replace(/^[%^]/, '')), marque: brut[0] });
  }
  const enWord = {
    prix: (b) => tableauPrix(b.lignes), signatures: (b) => tableauSignatures(b.lignes, b.largeurs),
    boite: (b) => (b.lignes.length ? encadre(b.lignes) : ''), par: (b) => paragraphe(b.texte, b.marque),
  };
  const corps = blocs.map((b) => enWord[b.type](b)).join('');
  return { blocs, corps, manquants: [...manquants], total };
}

function paragraphe(l, marque) {
  if (!l) return '';
  if (l.startsWith('# ')) return par(run(l.slice(2)), { style: 'Titre' });
  if (marque === '^') return par(run(l), { style: 'SousTitre' });
  if (l.startsWith('## ')) {
    const [, numero, titre] = l.slice(3).match(/^((?:Article \d+|Annexe)\. )?(.*)$/);
    return par(`${numero ? run(numero, { couleur: ACCENT }) : ''}${run(titre)}`, { style: 'Article', saut: marque === '%' });
  }
  const suivi = l.startsWith('L’Étudiant reconnaît') || / :$/.test(l);
  const clause = l.match(/^(\d+\.\d+|[a-d]\)) (.*)$/s);
  if (clause) {
    const retrait = clause[1].endsWith(')') ? RETRAIT + 397 : RETRAIT, suspendu = clause[1].endsWith(')') ? 397 : RETRAIT;
    return par(`${run(clause[1], { couleur: GRIS })}${TAB}${riche(clause[2])}`, { suivi, retrait, suspendu, tabs: `<w:tab w:val="left" w:pos="${retrait}"/>` });
  }
  // Champ à remplir à la main : une ligne jusqu'à la marge remplace les points de suspension.
  if (/ : …+$/.test(l)) return par(`${run(l.replace(/…+$/, ''))}${TAB}`, { avant: 200, apres: 200, tabs: `<w:tab w:val="right" w:leader="underscore" w:pos="${LARGEUR}"/>` });
  return par(riche(l), { suivi });
}

/** Fichier .docx (octets). zipSync vient de fflate. */
export function docx(corps, zipSync, reference) {
  const t = (s) => new TextEncoder().encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${s}`);
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const P = 'http://schemas.openxmlformats.org/package/2006';
  const M = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
  const D = 'http://schemas.openxmlformats.org/drawingml/2006';
  const cx = 1480000, cy = Math.round(cx * 160 / 895); // logo : 4,1 cm de large
  const logo = `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Logo" descr="Cap EuroMed"/><a:graphic xmlns:a="${D}/main"><a:graphicData uri="${D}/picture"><pic:pic xmlns:pic="${D}/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  const petit = { taille: 17, couleur: GRIS };
  const champ = (nom) => `<w:fldSimple w:instr=" ${nom} ">${run('1', petit)}</w:fldSimple>`;
  const droite = `<w:tabs><w:tab w:val="right" w:pos="${LARGEUR}"/></w:tabs>`;
  const titre = (id, nom, niveau, taille, avant, apres, couleur = ENCRE, serif = true) => `<w:style w:type="paragraph" w:customStyle="1" w:styleId="${id}"><w:name w:val="${nom}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${avant}" w:after="${apres}" w:line="240" w:lineRule="auto"/>${niveau === null ? '' : `<w:outlineLvl w:val="${niveau}"/>`}</w:pPr><w:rPr>${serif ? '<w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/>' : ''}<w:color w:val="${couleur}"/><w:sz w:val="${taille}"/></w:rPr></w:style>`;
  return zipSync({
    '[Content_Types].xml': t(`<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${M}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${M}.styles+xml"/><Override PartName="/word/header1.xml" ContentType="${M}.header+xml"/><Override PartName="/word/footer1.xml" ContentType="${M}.footer+xml"/></Types>`),
    '_rels/.rels': t(`<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`),
    'word/_rels/document.xml.rels': t(`<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/footer" Target="footer1.xml"/><Relationship Id="rId3" Type="${R}/header" Target="header1.xml"/></Relationships>`),
    'word/_rels/header1.xml.rels': t(`<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/image" Target="media/logo.png"/></Relationships>`),
    'word/media/logo.png': Uint8Array.from(atob(LOGO), (c) => c.charCodeAt(0)),
    'word/styles.xml': t(`<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:color w:val="${ENCRE}"/><w:sz w:val="21"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:widowControl/><w:spacing w:before="0" w:after="100" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${titre('Titre', 'Titre du contrat', 0, 46, 120, 100)}${titre('SousTitre', 'Référence du contrat', null, 21, 0, 340, GRIS, false)}${titre('Article', 'Titre d’article', 1, 28, 290, 110)}</w:styles>`),
    'word/header1.xml': t(`<w:hdr ${W} xmlns:r="${R}" xmlns:wp="${D}/wordprocessingDrawing"><w:p><w:pPr><w:pBdr>${bord('bottom', FILET).replace('w:space="0"', 'w:space="8"')}</w:pBdr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>${logo}</w:p></w:hdr>`),
    'word/footer1.xml': t(`<w:ftr ${W}><w:p><w:pPr>${droite}<w:spacing w:after="0"/></w:pPr>${run(`Contrat n° ${reference}`, petit)}${TAB}${run('Page ', petit)}${champ('PAGE')}${run(' sur ', petit)}${champ('NUMPAGES')}</w:p></w:ftr>`),
    'word/document.xml': t(`<w:document ${W} xmlns:r="${R}"><w:body>${corps}<w:sectPr><w:headerReference w:type="default" r:id="rId3"/><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1600" w:right="1276" w:bottom="1150" w:left="1276" w:header="560" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`),
  });
}
