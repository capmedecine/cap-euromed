// Pub vidéo « étudiants » en 9:16 : recadre la vidéo source 16:9 plan par plan, ajoute l'habillage, la voix et la musique.
// NODE_PATH=$(npm root -g) node rendu-pub-video.js <source.mp4> <musique.mp3> <sortie.mp4>
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const path = require('path');
const FPS = 24, DUREE = 21.2;
const [src, musique, sortie] = process.argv.slice(2);
// [début source, durée source, durée voulue, x du recadrage au début, x à la fin]
const PLANS = [[0, 2.95, 2.95, 845, 850], [3.62, 3.05, 3.05, 610, 720], [7.87, 3.55, 3.55, 1250, 1225], [11.57, 1.29, 1.95, 600, 580], [12.92, 1.5, 1.5, 490, 470]];
const fc = PLANS.map(([d, l, v, a, z], i) => `[0:v]trim=${d}:${d + l},setpts=(PTS-STARTPTS)*${v / l}${v > l ? ',minterpolate=fps=24:mi_mode=mci' : ''},fps=24,crop=608:1080:x='${a}+(${z - a})*t/${v}':y=0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,setsar=1[${i === 3 ? 'w' : 'v' + i}]`);
// Faux texte illisible en haut de l'écran de l'amphi : flouté.
fc.push('[w]split[w1][w2]', '[w2]crop=700:70:380:280,gblur=sigma=16[w3]', '[w1][w3]overlay=380:280[v3]');
fc.push(PLANS.map((_, i) => `[v${i}]`).join('') + `concat=n=${PLANS.length}:v=1,tpad=stop_mode=clone:stop_duration=9[f]`, '[f][1:v]overlay=format=auto,format=yuv420p[v]');
// Son mixé à part, avant la vidéo : dans la même commande, ffmpeg sautait 2,9 s de voix.
const son = path.join(require('os').tmpdir(), 'pub-video-son.wav');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(__dirname, 'pubs/a-etudiants-voix-off.mp3'), '-i', musique, '-filter_complex',
  [`[0:a]adelay=80:all=1,loudnorm=I=-15:TP=-1.5,aresample=48000,apad=whole_dur=${DUREE},asplit[vx][sc]`, `[1:a]aresample=48000,volume=0.3,afade=t=out:st=${DUREE - 1.3}:d=1.3[m]`,
    '[m][sc]sidechaincompress=threshold=0.05:ratio=5:attack=20:release=350[md]', '[vx][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]'].join(';'),
  '-map', '[a]', '-t', DUREE, son]);
// --son en dernier argument : ne refait que le son d'une vidéo déjà rendue.
if (process.argv.includes('--son')) {
  const tmp = sortie.replace(/\.mp4$/, '-tmp.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', sortie, '-i', son, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp]);
  require('fs').renameSync(tmp, sortie);
  process.exit(0);
}
(async () => {
  const b = await chromium.launch();
  const pages = await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.goto('file://' + path.join(__dirname, 'pub-video.html'));
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
    return p;
  }));
  const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-f', 'image2pipe', '-c:v', 'png', '-framerate', FPS, '-i', '-', '-i', son,
    '-filter_complex', fc.join(';'), '-map', '[v]', '-map', '2:a', '-t', DUREE, '-r', FPS, '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
  const cache = {}; // images identiques (texte immobile) : une seule capture
  for (let i = 0; i < DUREE * FPS; i += pages.length) {
    const lot = await Promise.all(pages.map(async (p, k) => {
      const cle = await p.evaluate((t) => { window.__t(t); return window.__k; }, (i + k) / FPS);
      if (cle && cache[cle]) return cache[cle];
      const im = await p.screenshot({ type: 'png', omitBackground: true });
      if (cle) cache[cle] = im;
      return im;
    }));
    for (const im of lot) if (!f.stdin.write(im)) await new Promise((r) => f.stdin.once('drain', r));
  }
  f.stdin.end(); const code = await new Promise((r) => f.on('close', r)); await b.close(); process.exit(code);
})();
