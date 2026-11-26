import { N } from './scene.js';

const TAU = Math.PI * 2;

/** Caixa do elemento relativa ao documento (ignora transforms de animação). */
function docBox(el, stop = document.body) {
  let x = 0, y = 0, n = el;
  while (n && n !== stop) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

const base = (o = {}) => ({ x: 0, y: 0, z: 0, s: 0, rx: 0, ry: 0, rz: 0, ...o });

/**
 * Âncoras da coreografia: em cada posição de rolagem (`at`) define a pose de cada cartão.
 * `lin: true` = o trecho até a próxima âncora é linear (cartões "grudados" no conteúdo).
 */
export function buildAnchors() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const maxScroll = document.documentElement.scrollHeight - vh;
  const mobile = vw <= 960;
  const $ = (s) => document.querySelector(s);

  // pose de um slot (posição no documento) quando a rolagem está em S
  const at = (box, S) => ({
    x: (box.x + box.w / 2 - vw / 2) / (vw / 2),
    y: -(box.y - S + box.h / 2 - vh / 2) / (vh / 2),
    s: box.w / vw,
  });
  const centerScroll = (box) => Math.min(Math.max(box.y + box.h / 2 - vh / 2, 0), maxScroll);

  const heroBox = docBox($('#slot-hero'));
  const slotBox = { grafite: docBox($('[data-slot=grafite]')), azul: docBox($('[data-slot=azul]')), navy: docBox($('[data-slot=navy]')) };
  const fanSec = $('#leque'), sticky = $('.fan-sticky');
  const finalBox = docBox($('#slot-final'));

  /* ---------- 0. hero: pilha de três cartões ---------- */
  const hero = (S) => {
    const p = at(heroBox, S), hs = p.s;
    const out = Array.from({ length: N }, () => base());
    out[0] = base({ ...p, s: hs, rx: 0.1, ry: -0.38, rz: 0.1 });
    out[1] = base({ x: p.x - hs * 0.2, y: p.y + hs * 0.2, z: -0.5, s: hs * 0.95, rx: 0.1, ry: -0.3, rz: 0.22 });
    out[2] = base({ x: p.x + hs * 0.24, y: p.y - hs * 0.22, z: -0.9, s: hs * 0.93, rx: 0.1, ry: -0.46, rz: -0.02 });
    for (let i = 3; i < N; i++) out[i] = base({ ...out[0], z: -1.4 - i * 0.05, s: hs * 0.88 });
    return out;
  };

  /* ---------- 1. escolha: três cartões nas colunas ---------- */
  const choose = (S) => {
    const pg = at(slotBox.grafite, S), pa = at(slotBox.azul, S), pn = at(slotBox.navy, S);
    const out = Array.from({ length: N }, () => base());
    out[1] = base({ ...pg, rx: 0.08, ry: mobile ? -0.25 : 0.28, rz: mobile ? 0.03 : 0.03 });
    out[0] = base({ ...pa, rx: 0.08, ry: TAU + (mobile ? -0.25 : 0), rz: 0 });
    out[2] = base({ ...pn, rx: 0.08, ry: mobile ? -0.25 : -0.28, rz: mobile ? -0.03 : -0.03 });
    for (let i = 3; i < N; i++) out[i] = base({ ...out[0], z: -0.8 - i * 0.05, s: out[0].s * 0.9 });
    return out;
  };
  const chooseC = centerScroll(slotBox.azul);

  /* ---------- 2. leque (seção fixa) ---------- */
  const fanTop = docBox(fanSec).y;
  const fanEnd = fanTop + fanSec.offsetHeight - vh;
  const fb = docBox($('#slot-fan'), sticky); // relativo ao sticky => posição enquanto fixo
  const fanP = at(fb, 0);
  // azul na frente, rastro em degradê até o laranja; grafite e navy saem de cena
  const ORDER = [0, 3, 4, 5, 6, 7, 8];
  const fs = fanP.s * (mobile ? 0.78 : 0.66);
  const fan = (t) => {
    const out = Array.from({ length: N }, () => base());
    const cw = fs * 2; // largura do cartão em unidades de meia-tela
    const gap = cw * (mobile ? 0.075 : 0.095) * (0.05 + 0.95 * t);
    const startX = fanP.x - gap * 3 * (mobile ? 1 : 1.15);
    ORDER.forEach((idx, p) => {
      out[idx] = base({
        x: startX + p * gap,
        y: fanP.y + p * gap * 0.32 * (vw / vh) + (mobile ? 0 : 0.02),
        z: (ORDER.length - p) * 0.09,
        s: fs,
        rx: 0.12,
        ry: TAU - 0.5,
        rz: 0.06 - p * 0.07 * t,
      });
    });
    // grafite e navy se recolhem atrás do principal
    [1, 2].forEach((idx) => (out[idx] = base({ ...out[0], z: -0.6, s: 0 })));
    return out;
  };

  /* ---------- 3. saída, queda brilhante na jornada e retorno no CTA ---------- */
  const exitCards = fan(1).map((c) => ({ ...c, y: c.y + 3.2, rz: c.rz + 0.35 }));

  // Jornada: o cartão azul cai ao lado da linha do tempo, com um rastro de 3 cartões,
  // passando pela luz laranja (brilho). Entra pelo topo e sai por baixo.
  const jb = docBox($('#jornada'));
  const jStart = jb.y - vh * 0.55, jEnd = jb.y + jb.h - vh * 0.35, jMid = (jStart + jEnd) / 2;
  const TRAIL = [3, 4, 5];
  const fall = (y, ph) => {
    // cartões fora do rastro ficam invisíveis ACIMA da tela (de onde saíram), sem atravessar o conteúdo
    const out = Array.from({ length: N }, () => base({ y: 3.4, s: 0 }));
    const jx = mobile ? 0.62 : 0.64, js = mobile ? 0.36 : 0.2;
    out[0] = base({ x: jx, y, z: 0.4, s: js, rx: 0.25 - ph * 0.4, ry: TAU - 0.9 + ph * 1.8, rz: 0.35 - ph * 0.65 });
    TRAIL.forEach((idx, k) => {
      const lag = (k + 1) * 0.12;
      out[idx] = base({ x: jx - (k + 1) * 0.025, y: y + (k + 1) * 0.32, z: 0.4 - (k + 1) * 0.3, s: js * (1 - (k + 1) * 0.08),
        rx: 0.25 - (ph - lag) * 0.4, ry: TAU - 0.9 + (ph - lag) * 1.8, rz: 0.35 - (ph - lag) * 0.65 });
    });
    return out;
  };
  const finalC = centerScroll(finalBox);
  const cta = (S, enter = 1) => {
    const p = at(finalBox, S);
    return Array.from({ length: N }, (_, i) => (i === 0
      ? base({ ...p, y: p.y - (1 - enter) * 0.5, s: p.s * (0.75 + 0.25 * enter), rx: 0.12, ry: TAU - 0.35 + (1 - enter) * 1.6, rz: 0.08 - (1 - enter) * 0.25 })
      : base({ x: p.x, y: p.y - 3, s: 0 })));
  };
  // antes do CTA: o principal espera escondido abaixo da tela
  const waitCta = cta(finalC - vh * 0.95, 0).map((c, i) => (i === 0 ? { ...c, y: -3.2 } : c));

  // Regra: enquanto há texto por perto, os cartões acompanham o conteúdo (lin) — nunca "param" sobre o texto.
  const heroFollow = vh * 0.2;
  const chooseIn = chooseC - vh * 0.3, chooseOut = chooseC + vh * 0.3;
  const chooseLeave = Math.max(chooseOut + 1, Math.min(chooseC + vh * 0.6, fanTop - vh * 0.2));
  const exitAt = fanEnd + vh * 0.85, waitAt = finalC - vh * 0.95;
  const A = [
    { at: 0, dark: 0, cards: hero(0), lin: true },
    { at: heroFollow, dark: 0, cards: hero(heroFollow) },
    { at: chooseIn, dark: 0, cards: choose(chooseIn), lin: true },
    { at: chooseOut, dark: 0, cards: choose(chooseOut), lin: true },
    { at: chooseLeave, dark: 0.3, cards: choose(chooseLeave) },
    { at: fanTop, dark: 1, cards: fan(0) },
    { at: fanEnd, dark: 1, cards: fan(1) },
    { at: exitAt, dark: 1, cards: exitCards },
    // jornada: queda com rastro (entra por cima, sai por baixo)
    { at: Math.max(exitAt + 1, jStart), dark: 1, cards: fall(1.5, 0), lin: true },
    { at: jMid, dark: 1, cards: fall(0, 0.5), lin: true },
    { at: jEnd, dark: 1, cards: fall(-2.3, 1) },
    // já abaixo da tela, espera o CTA e sobe para dentro da caixa
    { at: waitAt, dark: 1, cards: waitCta },
    { at: finalC - vh * 0.25, dark: 1, cards: cta(finalC - vh * 0.25), lin: true },
    { at: maxScroll + 1, dark: 1, cards: cta(maxScroll + 1) },
  ];

  for (let i = 1; i < A.length; i++) if (A[i].at <= A[i - 1].at) A[i].at = A[i - 1].at + 1;
  return A;
}
