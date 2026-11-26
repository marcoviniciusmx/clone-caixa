import * as THREE from 'three';
import { LOGO_VB, LOGO_BLUE, LOGO_ORANGE } from './brand.js';

const RATIO = 1.586;
export const ORANGE = '#FF8916';

// símbolo X da marca 2026 (4 partes), em unidades 0..100
const X_A = [[[0, 0], [13, 0], [50, 30], [25.5, 49.5], [0, 29.5]], [[50, 30], [100, 70.5], [100, 100], [87, 100], [50, 70]]];
const X_B = [[[50, 30], [87, 0], [100, 0], [100, 29.5], [74.5, 49.5]], [[0, 70.5], [50, 30], [50, 70], [13, 100], [0, 100]]];

function drawX(g, x, y, size, colA, colB) {
  const k = size / 100;
  const poly = (pts) => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(x + px * k, y + py * k) : g.moveTo(x + px * k, y + py * k))); g.closePath(); g.fill(); };
  g.fillStyle = colA; X_A.forEach(poly);
  g.fillStyle = colB; X_B.forEach(poly);
}

const logoBlue = new Path2D(LOGO_BLUE), logoOrange = new Path2D(LOGO_ORANGE);
function drawLogo(g, x, y, width, col, colX = ORANGE) {
  const s = width / LOGO_VB[2];
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col; g.fill(logoBlue, 'evenodd');
  g.fillStyle = colX; g.fill(logoOrange, 'evenodd');
  g.restore();
}

function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function drawChip(g, x, y, w, h, tone) {
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, tone[0]); gr.addColorStop(0.5, tone[1]); gr.addColorStop(1, tone[0]);
  g.fillStyle = gr; rr(g, x, y, w, h, h * 0.2); g.fill();
  g.strokeStyle = tone[2]; g.lineWidth = Math.max(1.5, h * 0.025);
  g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2);
  g.moveTo(x + w * 0.36, y); g.lineTo(x + w * 0.36, y + h); g.moveTo(x + w * 0.64, y); g.lineTo(x + w * 0.64, y + h);
  g.stroke(); rr(g, x, y, w, h, h * 0.2); g.stroke();
}

function drawContactless(g, x, y, s, col) {
  g.strokeStyle = col; g.lineWidth = s * 0.09; g.lineCap = 'round';
  for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(x - s * 0.5, y, s * 0.28 * i, -0.7, 0.7); g.stroke(); }
}

/** Facetas triangulares sutis (linguagem gráfica da marca 2026). */
function drawFacets(g, w, h, a) {
  if (!a) return;
  g.save();
  g.fillStyle = `rgba(255,255,255,${a})`;
  g.beginPath(); g.moveTo(w * 0.52, h); g.lineTo(w, h * 0.12); g.lineTo(w, h); g.closePath(); g.fill();
  g.fillStyle = `rgba(0,0,0,${a * 0.9})`;
  g.beginPath(); g.moveTo(w * 0.76, h); g.lineTo(w, h * 0.55); g.lineTo(w, h); g.closePath(); g.fill();
  g.restore();
}

/**
 * Textura da frente do cartão.
 * @param {{stops:[number,string][], xA:string, xB:string, ink:string, logo:string, chip:[string,string,string], sheen?:number, facets?:number}} o
 */
export function cardTexture(o, w = 1024, renderer) {
  const h = Math.round(w / RATIO);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, w, h);
  o.stops.forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  drawFacets(g, w, h, o.facets ?? 0.06);

  // brilho diagonal e vinheta
  const sh = g.createLinearGradient(0, h, w, 0);
  const a = o.sheen ?? 0.14;
  sh.addColorStop(0.28, 'rgba(255,255,255,0)'); sh.addColorStop(0.45, `rgba(255,255,255,${a})`); sh.addColorStop(0.62, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.fillRect(0, 0, w, h);
  const rad = g.createRadialGradient(w * 0.2, h * 0.1, 0, w * 0.2, h * 0.1, w * 0.9);
  rad.addColorStop(0, 'rgba(255,255,255,0.14)'); rad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rad; g.fillRect(0, 0, w, h);
  const vg = g.createRadialGradient(w / 2, h / 2, h * 0.5, w / 2, h / 2, w * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.2)');
  g.fillStyle = vg; g.fillRect(0, 0, w, h);

  drawChip(g, w * 0.085, h * 0.37, w * 0.14, h * 0.2, o.chip);
  drawContactless(g, w * 0.3, h * 0.47, w * 0.06, o.ink);
  const xs = w * 0.15;
  drawX(g, w - xs - w * 0.075, h * 0.11, xs, o.xA, o.xB);
  drawLogo(g, w * 0.085, h * 0.76, w * 0.25, o.logo);
  return finish(c, renderer);
}

export function backTexture(base, w = 1024, renderer) {
  const h = Math.round(w / RATIO);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.78)'; g.fillRect(0, h * 0.14, w, h * 0.17);
  g.fillStyle = 'rgba(255,255,255,0.88)'; rr(g, w * 0.08, h * 0.45, w * 0.62, h * 0.13, 8); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 16; i++) g.fillRect(w * 0.1 + i * w * 0.036, h * 0.49, w * 0.016, h * 0.05);
  drawLogo(g, w * 0.66, h * 0.8, w * 0.22, 'rgba(255,255,255,0.9)');
  return finish(c, renderer);
}

function finish(c, renderer) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 8;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

const mix = (a, b, t) => {
  const pa = new THREE.Color(a), pb = new THREE.Color(b);
  return '#' + pa.lerp(pb, t).getHexString();
};

const GOLD = ['#e9d9a8', '#f7ecc4', 'rgba(90,70,20,.55)'];
export const DESIGNS = {
  azul: { stops: [[0, '#3a63ff'], [0.5, '#0033ff'], [1, '#0018a8']], xA: '#ffffff', xB: ORANGE, ink: 'rgba(255,255,255,0.9)', logo: '#ffffff', chip: GOLD, facets: 0.07, back: ['#0a2fd6', '#001a99'] },
  grafite: { stops: [[0, '#e6e9ee'], [0.5, '#c2c8d1'], [1, '#98a0ac']], xA: '#0033ff', xB: ORANGE, ink: 'rgba(45,52,60,0.8)', logo: '#0033ff', chip: ['#c9ccd2', '#eceef1', 'rgba(60,60,70,.45)'], sheen: 0.22, facets: 0.05, back: ['#b9c0c8', '#8b939e'] },
  navy: { stops: [[0, '#16237f'], [0.55, '#0a1460'], [1, '#040b3a']], xA: '#ffffff', xB: ORANGE, ink: 'rgba(214,224,255,0.85)', logo: '#ffffff', chip: ['#b9c0cc', '#e6eaf1', 'rgba(255,255,255,.3)'], facets: 0.05, back: ['#0e1a6b', '#040b3a'] },
};

/** Cartões extras do leque: do azul elétrico ao laranja da marca. */
// rampa azul → azul-claro → pêssego → laranja (evita o roxo da mistura direta azul+laranja)
const RAMP = [['#3a63ff', '#0033ff', '#0018a8'], ['#7a95ff', '#3d62ff', '#1335c9'], ['#c4d0ff', '#8ea4ff', '#4d6af0'], ['#ffe0bd', '#ffbe80', '#f59a45'], ['#ffc078', '#ffa043', '#f07a12'], ['#ffb04d', '#ff8916', '#d9530a']];
export function trailDesign(t) {
  const f = t * (RAMP.length - 1), i = Math.min(Math.floor(f), RAMP.length - 2), u = f - i;
  return {
    stops: [0, 0.5, 1].map((p, k) => [p, mix(RAMP[i][k], RAMP[i + 1][k], u)]),
    ...((t > 0.4 && t < 0.75)
      ? { xA: '#0033ff', xB: ORANGE, ink: 'rgba(0,30,140,0.7)', logo: '#0033ff' }
      : { xA: '#ffffff', xB: t >= 0.75 ? '#0033ff' : ORANGE, ink: 'rgba(255,255,255,0.92)', logo: '#ffffff' }),
    chip: GOLD, facets: 0.06, back: ['#0a2fd6', '#001a99'],
  };
}
