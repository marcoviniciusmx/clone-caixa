// Renderiza a composição do Reels quadro a quadro.
// uso: node tools/render_comp.mjs <pasta> [--from s] [--to s] [--step n]  (step>1 = prévia rápida)
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const OUT = args[0] && !args[0].startsWith('--') ? args[0] : 'video/comp-frames';
const FROM = +opt('from', 0), TO = opt('to'), STEP = +opt('step', 1);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-angle=d3d11', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.goto('http://127.0.0.1:5173/video/comp/index.html', { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
const { TOTAL, FPS } = await page.evaluate(() => ({ TOTAL: window.__comp.TOTAL, FPS: window.__comp.FPS }));
const end = TO ? +TO : TOTAL;
const f0 = Math.round(FROM * FPS), f1 = Math.round(end * FPS);
console.log(`total ${TOTAL.toFixed(2)}s, quadros ${f0}..${f1}`);
const t0 = Date.now();
// --keep-index: numera os arquivos pelo quadro absoluto (para substituir um trecho de um render existente)
let n = args.includes('--keep-index') ? f0 : 0;
for (let f = f0; f < f1; f += STEP) {
  await page.evaluate((t) => window.__comp.renderAt(t), f / FPS);
  await page.screenshot({ path: path.join(OUT, `v_${String(n++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 94 });
  if (n % 240 === 0) console.log(`${n} quadros (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
console.log(`ok ${n} quadros em ${((Date.now() - t0) / 1000).toFixed(0)}s`);
await browser.close();
