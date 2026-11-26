import { chromium } from 'playwright-core';
const [,, html, out, w = '1200', h = '600'] = process.argv;
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.setContent(html, { waitUntil: 'load' });
await p.screenshot({ path: out });
await b.close();
