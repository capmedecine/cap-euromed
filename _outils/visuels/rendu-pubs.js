// Visuels des pubs Facebook / Instagram (pubs.html). Non publié sur le site.
// Lancer depuis ce dossier : NODE_PATH=$(npm root -g) node rendu-pubs.js
// Écrit pubs/ : 4:5 (fil d'actualité, 1080 x 1350) et 9:16 (Stories et Reels, 1080 x 1920).
// Prix et dates à revérifier avant chaque réutilisation (voir _data/inscription.yml et etudes-dentaires/).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const sortie = path.join(__dirname, 'pubs');
fs.mkdirSync(sortie, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const [pub, nom] of [['a', 'a-etudiants'], ['b', 'b-parents'], ['c', 'c-dentaire'], ['d', 'd-etudiant-blouse'], ['e', 'e-affiche'], ['f', 'f-mosaique']]) {
    for (const [fmt, h, suffixe] of [['p', 1350, 'fil-4x5'], ['s', 1920, 'story-9x16']]) {
      const p = await b.newPage({ viewport: { width: 1080, height: h } });
      await p.goto('file://' + path.join(__dirname, 'ef'.includes(pub) ? 'affiches.html' : 'pubs.html') + `?pub=${pub}&fmt=${fmt}`);
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => i.decode()));
      });
      await p.screenshot({ path: path.join(sortie, `${nom}-${suffixe}.png`) });
      await p.close();
    }
  }
  await b.close();
})();
