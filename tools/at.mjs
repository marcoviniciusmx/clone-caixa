// screenshot numa posição de rolagem, esperando N ms
import { chromium } from 'playwright-core';
const [,, y, wait, out, w = '1440', h = '900'] = process.argv;
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-angle=d3d11', '--enable-gpu'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto('http://127.0.0.1:5173/', { waitUntil: 'load' });
await p.waitForTimeout(2500);
const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
await p.evaluate((yy) => window.scrollTo(0, yy), y === 'max' ? max : +y);
await p.waitForTimeout(+wait);
console.log(await p.evaluate(() => ({ sy: scrollY, st: window.__scene?.state.scroll })));
await p.screenshot({ path: out });
await b.close();
