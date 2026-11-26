// Grava o site quadro a quadro (relógio virtual), com rolagem coreografada.
// uso: node tools/capture.mjs <pasta-saida> [--fps 60] [--scale 1.5] [--limit N] [--gpu]
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const OUT = args[0] && !args[0].startsWith('--') ? args[0] : 'video/frames';
const FPS = +opt('fps', 60), SCALE = +opt('scale', 1.5), LIMIT = +opt('limit', 0), GPU = !!opt('gpu', false);
const W = 1440, H = 900;

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: GPU ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.clock.install({ time: new Date('2026-11-25T20:00:00') });
// use --url com o servidor de preview (build de produção) para não sofrer recarregamentos do dev server
await page.goto(`${opt('url', 'http://127.0.0.1:5173/')}?capture`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
await page.waitForTimeout(500);
await page.clock.pauseAt(new Date('2026-11-25T20:10:00'));

const S = await page.evaluate(() => ({ sec: window.__cap.sections(), max: window.__cap.max(), anchors: window.__cap.anchors(), vh: innerHeight }));
const { sec, max, anchors, vh } = S;
const clamp = (y) => Math.max(0, Math.min(max, Math.round(y)));
const center = (id, f = 0.5) => clamp(sec[id].top + sec[id].h * f - vh / 2);
const chooseC = (anchors[2] + anchors[3]) / 2; // âncoras chooseIn / chooseOut (ver src/layout.js)
const fanTop = sec.leque.top, fanEnd = sec.leque.top + sec.leque.h - vh;

// [segundos, posição de rolagem] — pausas = dois pontos próximos
const KEYS = [
  [0, 0], [2.3, 0],
  [3.9, chooseC], [5.0, chooseC + 50],
  [6.0, fanTop], [8.9, fanEnd], [9.3, fanEnd + 10],
  [10.6, center('app')], [11.6, center('app') + 70],
  [12.6, sec.jornada.top - vh * 0.05], [14.0, sec.jornada.top + sec.jornada.h - vh * 0.95],
  [15.0, center('numeros')], [15.9, center('numeros') + 30],
  [17.0, center('seguranca')], [17.6, center('seguranca') + 30],
  [18.8, max], [20.0, max],
].map(([t, y]) => [t, clamp(y)]);

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep
function scrollAt(t) {
  if (t <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [t0, y0] = KEYS[i], [t1, y1] = KEYS[i + 1];
    if (t <= t1) return y0 + (y1 - y0) * ease((t - t0) / (t1 - t0));
  }
  return KEYS[KEYS.length - 1][1];
}

const DUR = KEYS[KEYS.length - 1][0];
const TOTAL = LIMIT || Math.round(DUR * FPS);
const frameMs = 1000 / FPS;
fs.writeFileSync(path.join(OUT, 'keys.json'), JSON.stringify({ fps: FPS, keys: KEYS, sections: sec, max }, null, 1));

// animações CSS (marquee, transições) também avançam no tempo virtual
await page.evaluate(() => {
  window.__stepCss = (dt) => {
    for (const a of document.getAnimations()) {
      if (a.__v === undefined) { a.pause(); a.__v = 0; }
      a.__v += dt; a.currentTime = a.__v;
    }
  };
});
await page.evaluate(() => window.__cap.intro());

const t0 = Date.now();
let acc = 0;
for (let f = 0; f < TOTAL; f++) {
  const t = f / FPS;
  await page.evaluate(({ y, dt }) => { window.__cap.scrollTo(y); window.__stepCss(dt); }, { y: scrollAt(t), dt: frameMs });
  acc += frameMs; const step = Math.floor(acc); acc -= step;
  await page.clock.runFor(step);
  await page.screenshot({ path: path.join(OUT, `f_${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 });
  if (f % 60 === 0) console.log(`quadro ${f}/${TOTAL}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
console.log(`ok: ${TOTAL} quadros em ${((Date.now() - t0) / 1000).toFixed(0)}s`);
await browser.close();
