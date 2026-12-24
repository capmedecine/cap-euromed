/* Cadre de signature au doigt ou à la souris, partagé par les réglages admin (eleves.js) et la page /signer/ (signer.js). */
const ENCRE = 'rgb(15,20,60)';

/** Pose une image dans le cadre ; photo : le fond clair devient transparent. */
export function dessinerImage(c, src, photo = false) {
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
/** Dessin au pointeur ; change() est appelé à chaque trait. */
export function brancherSignature(c, change) {
  const x = c.getContext('2d');
  let avant = null;
  const ici = (ev) => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) * c.width / r.width, (ev.clientY - r.top) * c.height / r.height]; };
  c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); c.setPointerCapture(ev.pointerId); avant = ici(ev); });
  c.addEventListener('pointermove', (ev) => {
    if (!avant) return;
    const p = ici(ev);
    Object.assign(x, { lineWidth: 6, lineCap: 'round', lineJoin: 'round', strokeStyle: ENCRE });
    x.beginPath(); x.moveTo(...avant); x.lineTo(...p); x.stroke();
    avant = p;
    change();
  });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { avant = null; });
}
/** Signature recadrée au plus près, en PNG base64 ; chaîne vide si le cadre est vide. */
export function lireSignature(c) {
  const { width: w, height: h } = c, p = c.getContext('2d').getImageData(0, 0, w, h).data;
  let g = w, d = -1, t = h, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 40) { g = Math.min(g, x); d = Math.max(d, x); t = Math.min(t, y); b = Math.max(b, y); }
  if (d < 0) return '';
  const o = document.createElement('canvas');
  o.width = d - g + 13; o.height = b - t + 13;
  o.getContext('2d').drawImage(c, 6 - g, 6 - t);
  return o.toDataURL('image/png').split(',')[1];
}
export const effacer = (c) => c.getContext('2d').clearRect(0, 0, c.width, c.height);
/** Nom écrit en italique à la place d'un dessin. */
export async function ecrireNom(c, nom) {
  await document.fonts.load('italic 90px Lora').catch(() => {});
  const x = c.getContext('2d');
  effacer(c);
  let t = 110;
  do { x.font = `italic ${t}px Lora, Georgia, serif`; t -= 4; } while (x.measureText(nom).width > c.width - 60 && t > 20);
  Object.assign(x, { fillStyle: ENCRE, textAlign: 'center', textBaseline: 'middle' });
  x.fillText(nom, c.width / 2, c.height / 2);
}
