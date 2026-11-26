import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'load' });
await page.waitForTimeout(3000);
const r = await page.evaluate(() => {
  const A = window.__scene.state.anchors;
  const el = document.querySelector('#slot-final'); const b = el.getBoundingClientRect();
  return { anchors: A.map(a => ({ at: Math.round(a.at), c0: Object.fromEntries(Object.entries(a.cards[0]).map(([k,v])=>[k,+v.toFixed(2)])) })), slot: { w: b.width, h: b.height, top: b.top + scrollY }, max: document.documentElement.scrollHeight - innerHeight };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
