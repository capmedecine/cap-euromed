// Rend video.html en MP4 vertical 1080x1920, 30 images/s, image par image (rendu exact, sans saccade).
// Lancer depuis ce dossier :
//   NODE_PATH=$(npm root -g) node rendu-video.js [--page video.html] [--sortie fichier.mp4]
//   NODE_PATH=$(npm root -g) node rendu-video.js --images 2,6,11,15.8,20.9,25 [--dossier images-video]
// Avec une voix off (fichier audio) calée sur les écrans :
//   node rendu-video.js --voix voix.mp3 --ancres "0:0,1.3:2.75,4:4.54,...,27:27.6" [--retard 0.25]
//   ancres = « ancien temps:nouveau temps » en secondes (début de chaque écran, fin) ; la dernière donne la durée.
//   Repérer les débuts de phrase avec : ffmpeg -i voix.mp3 -af silencedetect=noise=-38dB:d=0.18 -f null -
// Sans voix, une piste audio muette est ajoutée pour la compatibilité des applis.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const FPS = 30;

const opt = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else opt.sortie = argv[i];
}
const VIT = parseFloat(opt.vitesse || '1'); // --vitesse 1.18 : accélère toute la vidéo, voix comprise (sans changer sa hauteur)
const ancres = opt.ancres ? opt.ancres.split(',').map((a) => a.split(':').map(Number)) : null;
let DUREE = ancres ? ancres[ancres.length - 1][1] : 27; // secondes (sinon window.__duree de la page)

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(e.message));
  await p.goto('file://' + path.join(__dirname, opt.page || 'video.html'));
  const info = await p.evaluate(async (ancres) => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    if (window.__pret) await window.__pret; // images 3D de video-coeur.html
    window.__fit();
    if (ancres) window.__caler(ancres);
    return { duree: window.__duree, polices: [...document.fonts].filter((f) => f.status === 'loaded').length,
             images: [...document.images].every((i) => i.naturalWidth > 0),
             animations: document.getAnimations().length };
  }, ancres);
  if (!info.images) throw new Error('Image non chargée');
  if (!ancres && info.duree) DUREE = info.duree;
  DUREE /= VIT;
  console.log('polices chargées :', info.polices, '· animations :', info.animations, '· durée :', DUREE, 's');
  const regler = (ms) => p.evaluate((ms) => {
    for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; }
    if (window.__tick) window.__tick(ms); // compteurs
  }, ms);

  if (opt.images) {
    const dossier = opt.dossier || path.join(__dirname, 'images-video');
    fs.mkdirSync(dossier, { recursive: true });
    for (const t of opt.images.split(',').map(Number)) {
      await regler(t * 1000);
      const f = path.join(dossier, `t${String(t).replace('.', '_')}.png`);
      await p.screenshot({ path: f });
      console.log('OK', f);
    }
  } else {
    const sortie = opt.sortie || path.join(__dirname, 'presentation-etudes-etranger.mp4');
    const audio = opt.voix
      ? ['-i', opt.voix, '-filter_complex',
         `[1:a]adelay=${Math.round(parseFloat(opt.retard || '0') * 1000)}:all=1,atempo=${VIT},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,apad[a]`,
         '-map', '0:v', '-map', '[a]', '-ac', '2']
      : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100'];
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      ...audio, '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(FPS * DUREE);
    for (let i = 0; i < total; i++) {
      await regler((i * 1000 * VIT) / FPS);
      const img = await p.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`image ${i}/${total}`);
    }
    ff.stdin.end();
    const code = await new Promise((r) => ff.on('close', r));
    if (code !== 0) throw new Error('ffmpeg a échoué (' + code + ')');
    console.log('OK', sortie);
  }
  if (erreurs.length) console.log('Erreurs JS :', erreurs.join(' | '));
  await b.close();
})();
