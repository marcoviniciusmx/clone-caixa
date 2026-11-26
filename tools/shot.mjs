import { chromium } from 'playwright-core';
const [,, w='1440', h='900', out='shots', ...fr] = process.argv;
const fracs = fr.length ? fr.map(Number) : [0, 0.07, 0.14, 0.22, 0.3, 0.4, 0.5, 0.62, 0.75, 0.88, 1];
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const logs = [];
page.on('console', m => logs.push(m.type() + ': ' + m.text()));
page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'load' });
await page.waitForTimeout(3500);
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
console.log('scrollHeight', total);
import fs from 'fs'; fs.mkdirSync(out, { recursive: true });
for (const f of fracs) {
  await page.evaluate(y => window.scrollTo(0, y), Math.round(total * f));
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}/s_${String(Math.round(f*100)).padStart(3,'0')}.png` });
}
console.log(logs.join('\n'));
await browser.close();
