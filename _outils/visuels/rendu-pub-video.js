// Maquette de la pub vidéo (pub-video.html). NODE_PATH=$(npm root -g) node rendu-pub-video.js <sortie.mp4>
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const FPS = 15, DUREE = 28.5;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'pub-video.html'));
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-i', '-', '-i', path.join(__dirname, 'pubs/a-etudiants-voix-off.mp3'),
    '-vf', 'scale=720:1280', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-c:a', 'aac', '-af', 'apad', '-t', DUREE, '-movflags', '+faststart', process.argv[2]], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < DUREE * FPS; i++) {
    await p.evaluate((t) => window.__t(t), i / FPS);
    const im = await p.screenshot({ type: 'jpeg', quality: 90 });
    if (!f.stdin.write(im)) await new Promise((r) => f.stdin.once('drain', r));
  }
  f.stdin.end(); const code = await new Promise((r) => f.on('close', r)); await b.close(); process.exit(code);
})();
