// Rend video.html en MP4 vertical 1080x1920, 30 images/s, image par image (rendu exact, sans saccade).
// Lancer depuis ce dossier :
//   NODE_PATH=$(npm root -g) node rendu-video.js [sortie.mp4]
//   NODE_PATH=$(npm root -g) node rendu-video.js --images 2,6,11,15.8,20.9,25 [dossier]   (images fixes pour vérifier)
// La vidéo n'a pas de musique : une piste audio muette est ajoutée pour la compatibilité des applis,
// le son se choisit dans TikTok ou Instagram au moment de publier.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const FPS = 30;
const DUREE = 27; // secondes

(async () => {
  const args = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const erreurs = [];
  p.on('pageerror', (e) => erreurs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'video.html'));
  const info = await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    window.__fit();
    return { polices: [...document.fonts].filter((f) => f.status === 'loaded').length,
             images: [...document.images].every((i) => i.naturalWidth > 0),
             animations: document.getAnimations().length };
  });
  if (!info.images) throw new Error('Image non chargée');
  console.log('polices chargées :', info.polices, '· animations :', info.animations);
  const regler = (ms) => p.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }, ms);

  if (args[0] === '--images') {
    const dossier = args[2] || path.join(__dirname, 'images-video');
    fs.mkdirSync(dossier, { recursive: true });
    for (const t of args[1].split(',').map(Number)) {
      await regler(t * 1000);
      const f = path.join(dossier, `t${String(t).replace('.', '_')}.png`);
      await p.screenshot({ path: f });
      console.log('OK', f);
    }
  } else {
    const sortie = args[0] || path.join(__dirname, 'presentation-etudes-etranger.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(FPS * DUREE);
    for (let i = 0; i < total; i++) {
      await regler((i * 1000) / FPS);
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
