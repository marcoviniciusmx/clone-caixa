// Composição do Reels (1080x1920). Tudo é função do tempo t => render determinístico quadro a quadro.
import '@fontsource-variable/outfit';

export const FPS = 60;
const CAM_IN = 0.25;          // corta o começo do seu vídeo
const CAM_FRAMES = 613;
const T_DROP = 9.75;          // cartão cobre a lente => drop / glitch / site
const SITE_FRAMES = 1200;     // 20 s @ 60 fps
const T_OUT = T_DROP + 19.5;  // início da tela final
export const TOTAL = T_OUT + 3.4;

const $ = (id) => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (t, a, b) => clamp((t - a) / (b - a));
const eOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const eInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const eOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eIn = (t) => t * t * t;
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

const pad = (n) => String(n).padStart(5, '0');
const camImg = $('camimg'), siteImg = $('siteimg');
async function setSrc(img, src) {
  if (img.dataset.src === src) return;
  img.dataset.src = src; img.src = src;
  try { await img.decode(); } catch { /* quadro ausente: mantém o anterior */ }
}

// zooms de impacto no site (tempo do site, em s). Desligados a pedido: a moldura fica fixa.
// Formato, se quiser reativar: { a, b (entra), c, d (sai), s: escala, ox, oy: origem em % }
const ZOOMS = [];
function zoomAt(st) {
  let best = { k: 0, s: 1, ox: 50, oy: 50 };
  for (const z of ZOOMS) {
    const k = eInOut(range(st, z.a, z.b)) * (1 - eInOut(range(st, z.c, z.d)));
    if (k > best.k) best = { k, s: 1 + (z.s - 1) * k, ox: z.ox, oy: z.oy };
  }
  return best;
}

/* ---------- glitch (canvas) ---------- */
const fxC = $('fx'), fx = fxC.getContext('2d');
const off = document.createElement('canvas'); off.width = 1080; off.height = 1920;
const og = off.getContext('2d');
function drawCam(ctx, scale) {
  const w = 1080 * scale, h = 1920 * scale;
  ctx.drawImage(camImg, (1080 - w) / 2, (1920 - h) * 0.25, w, h); // mesma origem do CSS (50% 25%)
}
function rgbSplit(amt, scale) {
  fx.globalCompositeOperation = 'source-over'; fx.fillStyle = '#000'; fx.fillRect(0, 0, 1080, 1920);
  for (const [col, dx] of [['#ff0000', -amt], ['#00ff00', 0], ['#0000ff', amt]]) {
    og.globalCompositeOperation = 'source-over'; drawCam(og, scale);
    og.globalCompositeOperation = 'multiply'; og.fillStyle = col; og.fillRect(0, 0, 1080, 1920);
    fx.globalCompositeOperation = 'lighter'; fx.drawImage(off, dx, 0);
  }
  fx.globalCompositeOperation = 'source-over';
}
function slices(r, n, maxShift) {
  for (let k = 0; k < n; k++) {
    const y = r() * 1920, h = 20 + r() * 160, dx = (r() - 0.5) * 2 * maxShift;
    fx.drawImage(fxC, 0, y, 1080, h, dx, y, 1080, h);
  }
}
const BAR = ['#0033FF', '#FF8916', '#FFFFFF', '#000000', '#7d97ff', '#0033FF'];
function renderFx(t, camScale) {
  fx.clearRect(0, 0, 1080, 1920);
  const fno = Math.round(t * FPS);
  let shake = 0;
  // pré-drop: RGB split crescendo na câmera
  if (t >= T_DROP - 0.3 && t < T_DROP) {
    const i = eIn(range(t, T_DROP - 0.3, T_DROP));
    rgbSplit(4 + 30 * i, camScale);
    slices(rng(fno * 7 + 3), Math.floor(i * 6), 80 * i);
  }
  // drop: flash + barras + flicker câmera/site
  if (t >= T_DROP && t < T_DROP + 0.42) {
    const p = range(t, T_DROP, T_DROP + 0.42), inten = 1 - p * 0.85;
    const r = rng(Math.floor(fno / 2) * 99 + 1);
    if (fno === Math.round(T_DROP * FPS)) {
      fx.fillStyle = 'rgba(255,255,255,0.95)'; fx.fillRect(0, 0, 1080, 1920);
    } else {
      if (r() < 0.5 * inten) { rgbSplit(30 + 50 * inten, camScale); slices(r, 8, 260 * inten); }
      const n = Math.floor(4 + 11 * inten * r());
      for (let k = 0; k < n; k++) {
        const y = r() * 1920, h = 8 + r() * 150 * inten;
        const full = r() < 0.6, x = full ? 0 : r() * 600, w = full ? 1080 : 200 + r() * 700;
        fx.globalAlpha = 0.9; fx.fillStyle = BAR[Math.floor(r() * BAR.length)]; fx.fillRect(x, y, w, h);
      }
      fx.globalAlpha = 1;
      shake = (r() - 0.5) * 70 * inten;
    }
  }
  return shake;
}

/* ---------- render ---------- */
export async function renderAt(t) {
  const st = t - T_DROP; // tempo do site
  // câmera
  const camScale = 1.02 + 0.05 * range(t, 0, 9) + 0.12 * eIn(range(t, T_DROP - 0.7, T_DROP));
  const loads = [];
  if (t < T_DROP + 0.45) loads.push(setSrc(camImg, `../cam-frames/c_${pad(clamp(Math.round((CAM_IN + t) * FPS) + 1, 1, CAM_FRAMES))}.jpg`));
  if (st > -0.1) loads.push(setSrc(siteImg, `../site-frames/f_${pad(clamp(Math.round(Math.max(st, 0) * FPS), 0, SITE_FRAMES - 1))}.jpg`));
  await Promise.all(loads);

  $('cam').style.visibility = t < T_DROP + 0.45 ? 'visible' : 'hidden';
  camImg.style.transform = `scale(${camScale})`;

  // comentário
  const cm = $('comment');
  const ca = eOutBack(range(t, 0.35, 0.8));
  cm.style.opacity = t < T_DROP ? range(t, 0.35, 0.55) : 0;
  cm.style.transform = `translateY(${(1 - ca) * -40 + Math.sin(t * 1.4) * 3}px) scale(${0.9 + 0.1 * ca})`;

  // cena do site
  const scene = $('scene');
  scene.style.opacity = t >= T_DROP ? 1 : 0;
  const shake = renderFx(t, camScale);
  scene.style.transform = shake ? `translateX(${shake}px)` : '';

  const ent = eOutExpo(range(t, T_DROP + 0.02, T_DROP + 1.15));
  const out = eInOut(range(t, T_OUT, T_OUT + 0.7));
  const z = zoomAt(st);
  const free = 1 - z.k;
  const rx = (7 + Math.sin(t * 0.6) * 1.4) * free + (1 - ent) * 48;
  const ry = Math.sin(t * 0.37) * 4 * free;
  const by = (1 - ent) * 950 + Math.sin(t * 0.8) * 6 * free - out * 90;
  const bs = (0.7 + 0.3 * ent) * z.s * (1 - 0.15 * out);
  const br = $('browser');
  br.style.transformOrigin = `${z.ox}% ${z.oy}%`;
  br.style.transform = `translateY(${by}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${bs})`;
  br.style.opacity = 1 - out;
  $('glow').style.opacity = (0.6 + 0.4 * ent) * (1 - out);

  const e1 = eOutCubic(range(t, T_DROP + 0.25, T_DROP + 0.95)), e2 = eOutCubic(range(t, T_DROP + 0.35, T_DROP + 1.05));
  const tl = $('title');
  tl.children[0].style.transform = `translateY(${(1 - e1) * 70}px)`; tl.children[0].style.opacity = e1;
  tl.children[1].style.transform = `translateY(${(1 - e2) * 70}px)`; tl.children[1].style.opacity = e2;
  tl.style.opacity = 1 - out;
  [...$('badges').children].forEach((b, i) => {
    const e = eOutBack(range(t, T_DROP + 0.6 + i * 0.07, T_DROP + 1.0 + i * 0.07));
    b.style.transform = `translateY(${(1 - e) * 60}px) scale(${0.6 + 0.4 * e})`;
    b.style.opacity = range(t, T_DROP + 0.6 + i * 0.07, T_DROP + 0.8 + i * 0.07) * (1 - out);
  });

  // triângulos da marca: entram e respiram
  const te = eOutExpo(range(t, T_DROP, T_DROP + 1.2));
  const tri = (id, dx, dy, s = 1) => ($(id).style.transform = `translate(${dx}px, ${dy}px) scale(${s})`);
  tri('t1', -400 * (1 - te) + Math.sin(t * 0.3) * 20, -300 * (1 - te));
  tri('t2', 400 * (1 - te), 400 * (1 - te) + Math.sin(t * 0.25) * 15);
  tri('t3', 360 * (1 - te), 360 * (1 - te));
  tri('t4', -300 * (1 - te), -300 * (1 - te));
  tri('t5', 360 * (1 - te) + Math.sin(t * 0.5) * 8, 360 * (1 - te));

  // tela final
  const oo = eOutCubic(range(t, T_OUT + 0.35, T_OUT + 0.95));
  const ot = $('outro');
  ot.style.opacity = oo;
  const n1 = eOutCubic(range(t, T_OUT + 0.5, T_OUT + 1.3)), n2 = eOutCubic(range(t, T_OUT + 0.65, T_OUT + 1.4)), n3 = eOutCubic(range(t, T_OUT + 1.0, T_OUT + 1.6));
  ot.children[0].style.cssText = `opacity:${n1};letter-spacing:${0.22 - 0.14 * n1}em`;
  ot.children[1].style.cssText = `opacity:${n2};transform:translateY(${(1 - n2) * 50}px)`;
  ot.children[2].style.cssText = `opacity:${n3};transform:translateY(${(1 - n3) * 30}px)`;
  $('black').style.opacity = range(t, TOTAL - 0.5, TOTAL);
}

(async () => {
  try {
    await Promise.all([document.fonts.load("800 72px 'Outfit Variable'"), document.fonts.load("300 64px 'Outfit Variable'")]);
  } catch {}
  window.__comp = { renderAt, TOTAL, FPS, T_DROP };
  await renderAt(0);
  window.__ready = true;
})();
