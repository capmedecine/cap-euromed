// Contrat en PDF, à partir des mêmes blocs que la version Word (../inscription/contrat.js).
// Un PDF ne se modifie pas par mégarde : c'est lui qui part à l'étudiant une fois signé par Cap EuroMed.
import { PDFDocument, rgb } from 'npm:pdf-lib@1.17.1';
import fontkit from 'npm:@pdf-lib/fontkit@1.1.1';
import { GRAS, LOGO } from '../inscription/contrat.js';
import * as polices from './polices.js';

const hex = (h) => rgb(...[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
const ENCRE = hex('030302'), GRIS = hex('595957'), ACCENT = hex('C93600'), CREME = hex('FFF6EC'), FILET = hex('DDD3C8');
const PAGE = [595.28, 841.89], MARGE = 62, HAUT = 762, BAS = 62, LARGE = PAGE[0] - 2 * MARGE;
const octets = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

/** blocs : voir remplir() ; images : { colonne du tableau de signatures: PNG en base64 } ; essai : mention « test » sur chaque page.
    Renvoie les octets du PDF. */
export async function pdf(blocs, reference, images = {}, essai = false) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const police = (b64) => doc.embedFont(octets(b64), { features: { liga: false } });
  const [texte, gras, titre] = await Promise.all([polices.TEXTE, polices.GRAS, polices.TITRE].map(police));
  const logo = await doc.embedPng(octets(LOGO));
  const signees = {};
  for (const [j, png] of Object.entries(images)) signees[j] = await doc.embedPng(octets(png));
  doc.setTitle(`Contrat ${reference}`);
  doc.setAuthor('Cap EuroMed');
  doc.setLanguage('fr-FR');

  let page, y;
  const nouvellePage = () => {
    page = doc.addPage(PAGE);
    page.drawImage(logo, { x: MARGE, y: 790, width: 104, height: 104 * 160 / 895 });
    page.drawLine({ start: { x: MARGE, y: 780 }, end: { x: MARGE + LARGE, y: 780 }, thickness: 0.6, color: FILET });
    y = HAUT;
  };
  const place = (h) => { if (y - h < BAS) nouvellePage(); };

  /** Découpe en lignes de mots [{ t, f }], en suivant les passages en gras. */
  function lignes(t, largeur, { taille = 10, f = texte } = {}) {
    const mots = [];
    t.replace(/ (?=[:;?!»])/g, '\u00a0').split(GRAS).forEach((m, i) => m.split(/( )/).forEach((x) => { if (x) mots.push({ t: x, f: i % 2 ? gras : f }); }));
    const sortie = [[]];
    let l = 0;
    for (const m of mots) {
      // Mot plus long que la ligne (adresse e-mail…) : coupé
      while (m.f.widthOfTextAtSize(m.t, taille) > largeur) {
        let n = m.t.length - 1;
        while (n > 1 && m.f.widthOfTextAtSize(m.t.slice(0, n), taille) > largeur) n--;
        if (l) sortie.push([]);
        sortie.at(-1).push({ t: m.t.slice(0, n), f: m.f });
        m.t = m.t.slice(n);
        sortie.push([]);
        l = 0;
      }
      const w = m.f.widthOfTextAtSize(m.t, taille);
      if (l + w > largeur && m.t !== ' ') { sortie.push([]); l = 0; }
      if (m.t === ' ' && !l) continue;
      sortie.at(-1).push(m);
      l += w;
    }
    return sortie.filter((x) => x.length);
  }
  function ecrire(ligne, x, base, taille, color) {
    for (const m of ligne) {
      page.drawText(m.t, { x, y: base, size: taille, font: m.f, color });
      x += m.f.widthOfTextAtSize(m.t, taille);
    }
  }
  function paragraphe(t, { taille = 10, inter = 14.2, f, color = ENCRE, x = 0, avant = 0, apres = 5, devant, suivi = 0 } = {}) {
    const ls = lignes(t, LARGE - x, { taille, f });
    y -= avant;
    place(Math.min(ls.length, 2) * inter + suivi);
    ls.forEach((l, i) => {
      place(inter);
      const base = y - inter + (inter - taille) / 2 + taille * 0.2;
      if (!i && devant) page.drawText(devant.t, { x: MARGE + devant.x, y: base, size: taille, font: texte, color: GRIS });
      ecrire(l, MARGE + x, base, taille, color);
      y -= inter;
    });
    y -= apres;
  }

  function par({ texte: t, marque }) {
    if (!t) return;
    if (t.startsWith('# ')) return paragraphe(t.slice(2), { taille: 22, inter: 28, f: titre, avant: 4, apres: 3 });
    if (marque === '^') return paragraphe(t, { color: GRIS, apres: 14 });
    if (t.startsWith('## ')) {
      if (marque === '%') nouvellePage();
      const [, numero, nom] = t.slice(3).match(/^((?:Article \d+|Annexe)\. )?(.*)$/);
      y -= marque === '%' ? 0 : 12;
      place(nom === 'Signatures' ? 250 : 56); // jamais un titre seul en bas de page
      const base = y - 15;
      if (numero) page.drawText(numero, { x: MARGE, y: base, size: 13.5, font: titre, color: ACCENT });
      const decale = numero ? titre.widthOfTextAtSize(numero, 13.5) : 0;
      page.drawText(nom, { x: MARGE + decale, y: base, size: 13.5, font: titre, color: ENCRE });
      y -= 25;
      return;
    }
    const suivi = / :$/.test(t) ? 30 : t.startsWith('L’Étudiant reconnaît') ? 170 : 0;
    const clause = t.match(/^(\d+\.\d+|[a-d]\)) (.*)$/s);
    if (clause) {
      const sous = clause[1].endsWith(')');
      return paragraphe(clause[2], { x: sous ? 46 : 28, devant: { t: clause[1], x: sous ? 28 : 0 }, suivi });
    }
    if (/ : …+$/.test(t)) {
      const debut = t.replace(/…+$/, '');
      place(30);
      y -= 24;
      page.drawText(debut, { x: MARGE, y, size: 10, font: texte, color: ENCRE });
      page.drawLine({ start: { x: MARGE + texte.widthOfTextAtSize(debut, 10) + 4, y: y - 2 }, end: { x: MARGE + LARGE, y: y - 2 }, thickness: 0.5, color: GRIS });
      y -= 6;
      return;
    }
    paragraphe(t, { suivi, avant: t.startsWith('Signature (') ? 14 : 0 });
  }

  function boite({ lignes: ls }) {
    if (!ls.length) return;
    const blocs = ls.map((l) => {
      const champ = l.match(/^(Titulaire du compte|IBAN|BIC|Libellé) : (.*)$/);
      if (champ) return { nom: `${champ[1]} :`, x: 115, l: lignes(champ[2], LARGE - 24 - 115, { f: gras }) };
      if (/^[☐☒]/.test(l)) return { coche: true, choisie: l.startsWith('☒'), x: 20, l: lignes(l.slice(2), LARGE - 24 - 20) };
      return { x: 0, color: l.startsWith('ci-après') ? GRIS : ENCRE, l: lignes(l, LARGE - 24) };
    });
    const h = blocs.reduce((s, b) => s + b.l.length * 14.2 + 4, 0) + 16;
    place(h);
    page.drawRectangle({ x: MARGE, y: y - h, width: LARGE, height: h, color: CREME, borderColor: FILET, borderWidth: 0.6 });
    let yy = y - 10;
    for (const b of blocs) {
      if (b.nom) page.drawText(b.nom, { x: MARGE + 12, y: yy - 10, size: 10, font: texte, color: GRIS });
      if (b.coche) page.drawRectangle({ x: MARGE + 12, y: yy - 11.5, width: 10, height: 10, borderColor: ENCRE, borderWidth: 0.9 });
      if (b.choisie) for (const [y1, y2] of [[yy - 9.5, yy - 3.5], [yy - 3.5, yy - 9.5]]) page.drawLine({ start: { x: MARGE + 14, y: y1 }, end: { x: MARGE + 20, y: y2 }, thickness: 1.6, color: ENCRE });
      for (const l of b.l) { ecrire(l, MARGE + 12 + b.x, yy - 10, 10, b.color ?? ENCRE); yy -= 14.2; }
      yy -= 4;
    }
    y -= h + 10;
  }

  function prix({ lignes: ls }) {
    const h = 23;
    place(h * ls.length + 8);
    ls.forEach(([nom, montant], i) => {
      const tete = !i, total = i === ls.length - 1, f = total ? gras : texte, taille = tete ? 9 : 10.5;
      if (total) page.drawRectangle({ x: MARGE, y: y - h, width: LARGE, height: h, color: CREME });
      const color = tete || montant === 'non choisi' ? GRIS : ENCRE;
      page.drawText(nom, { x: MARGE + 8, y: y - 15, size: taille, font: f, color: tete ? GRIS : ENCRE });
      page.drawText(montant, { x: MARGE + LARGE - 8 - f.widthOfTextAtSize(montant, taille), y: y - 15, size: taille, font: f, color });
      page.drawLine({ start: { x: MARGE, y: y - h }, end: { x: MARGE + LARGE, y: y - h }, thickness: tete || total ? 1 : 0.5, color: tete || total ? ENCRE : FILET });
      y -= h;
    });
    y -= 12;
  }

  function signatures({ lignes: ls, largeurs }) {
    const somme = largeurs.reduce((a, b) => a + b), w = largeurs.map((l) => l / somme * LARGE);
    const rangs = ls.map((cells, i) => {
      const c = cells.map((t, j) => lignes(t, w[j] - 14, i === 0 ? { taille: 11, f: titre } : j === 0 ? { taille: 9 } : { f: i === 1 ? gras : texte }));
      return { c, h: i === ls.length - 1 ? 82 : Math.max(24, Math.max(...c.map((x) => x.length)) * 13 + 11) };
    });
    place(rangs.reduce((s, r) => s + r.h, 0));
    rangs.forEach(({ c, h }, i) => {
      let x = MARGE;
      c.forEach((cell, j) => {
        page.drawRectangle({ x, y: y - h, width: w[j], height: h, borderColor: FILET, borderWidth: 0.6, ...(i ? {} : { color: CREME }) });
        cell.forEach((l, k) => ecrire(l, x + 7, y - 16 - k * 13, i === 0 ? 11 : j === 0 ? 9 : 10, i && !j ? GRIS : ENCRE));
        const image = signees[j];
        if (image && i === rangs.length - 1) {
          const e = Math.min((w[j] - 16) / image.width, (h - 12) / image.height);
          page.drawImage(image, { x: x + (w[j] - image.width * e) / 2, y: y - h + (h - image.height * e) / 2, width: image.width * e, height: image.height * e });
        }
        x += w[j];
      });
      y -= h;
    });
    y -= 10;
  }

  nouvellePage();
  const dessin = { par, boite, prix, signatures };
  for (const b of blocs) dessin[b.type](b);

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    if (essai) p.drawText('TEST, sans valeur', { x: MARGE + LARGE - gras.widthOfTextAtSize('TEST, sans valeur', 11), y: 795, size: 11, font: gras, color: ACCENT });
    const n = `Page ${i + 1} sur ${pages.length}`;
    p.drawText(`Contrat n° ${reference}`, { x: MARGE, y: 34, size: 8.5, font: texte, color: GRIS });
    p.drawText(n, { x: MARGE + LARGE - texte.widthOfTextAtSize(n, 8.5), y: 34, size: 8.5, font: texte, color: GRIS });
  });
  return doc.save();
}
