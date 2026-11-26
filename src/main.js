import './style.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initScene } from './scene.js';
import { buildAnchors } from './layout.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// ?capture => modo de gravação do vídeo (rolagem controlada de fora, quadro a quadro)
const capture = new URLSearchParams(location.search).has('capture');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- rolagem suave ---------- */
let lenis = null;
if (!reduced && !capture) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- cena 3D ---------- */
let scene = null;
function startScene() {
  scene = initScene($('#stage'));
  if (!scene) {
    $('#stage').remove();
    document.documentElement.classList.add('no-webgl');
  } else {
    scene.state.reduced = reduced;
  }
}

function rebuild() {
  if (!scene) return;
  scene.resize();
  scene.setAnchors(buildAnchors());
  scene.setScroll(window.scrollY);
}
const onScroll = () => scene && scene.setScroll(window.scrollY);
window.addEventListener('scroll', onScroll, { passive: true });
let rz;
window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { rebuild(); ScrollTrigger.refresh(); }, 120); });

/* ---------- menu mobile ---------- */
const burger = $('#burger'), mmenu = $('#mmenu');
burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') !== 'true';
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  mmenu.hidden = !open;
  lenis && (open ? lenis.stop() : lenis.start());
});
$$('a', mmenu).forEach((a) => a.addEventListener('click', () => { burger.click(); }));

/* âncoras internas com Lenis */
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const t = $(id); if (!t) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(t, { offset: id === '#cartoes' ? 0 : 0, duration: 1.6 });
  else t.scrollIntoView();
}));

/* ---------- tema do nav ---------- */
ScrollTrigger.create({ trigger: '.dark-zone', start: 'top 40px', end: 'bottom 40px', toggleClass: { targets: document.body, className: 'is-dark' } });

/* ---------- intro do hero ---------- */
function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if (!reduced) {
    tl.from('.hero .w', { yPercent: 115, duration: 1.3, stagger: 0.12 }, 0.15)
      .from('[data-hero]', { y: 28, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
      .from('.nav', { y: -40, opacity: 0, duration: 1 }, 0.2);
    if (scene) tl.to(scene.state, { intro: 1, duration: 2.2, ease: 'power3.out' }, 0.1);
  } else if (scene) scene.state.intro = 1;
}

/* ---------- reveals ---------- */
function reveals() {
  if (reduced) return;
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 46, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  // flutuantes do app: parallax
  $$('.float').forEach((el) => {
    gsap.to(el, { y: parseFloat(el.dataset.speed), ease: 'none', scrollTrigger: { trigger: '.app', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
  // linha do tempo
  gsap.to('#tl-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 60%', end: 'bottom 70%', scrub: 0.4 } });
  $$('.tl-n').forEach((n) => ScrollTrigger.create({ trigger: n, start: 'top 62%', onEnter: () => gsap.to(n, { backgroundColor: '#ff8916', color: '#1a0d00', duration: 0.5 }), onLeaveBack: () => gsap.to(n, { backgroundColor: '#040b3a', color: '#ff8916', duration: 0.4 }) }));
}

/* contadores */
$$('[data-count]').forEach((el) => {
  const end = +el.dataset.count;
  if (reduced) { el.textContent = end; return; }
  const o = { v: 0 }; el.textContent = '0';
  ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2.2, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) }) });
});

/* chips do leque acendem com a rolagem */
const chips = $$('#chips li');
ScrollTrigger.create({
  trigger: '#leque', start: 'top top', end: 'bottom bottom',
  onUpdate: (self) => { const n = Math.floor(self.progress * 5.2); chips.forEach((c, i) => c.classList.toggle('on', i < n)); },
});

/* ---------- boot ---------- */
async function boot() {
  try { await document.fonts.load("800 48px 'Outfit Variable'"); await document.fonts.ready; } catch {}
  startScene();
  if (import.meta.env.DEV) window.__scene = scene;
  rebuild();
  ScrollTrigger.refresh();
  reveals();
  if (capture) {
    // o gravador dispara a intro no quadro 0 e controla a rolagem
    window.__cap = {
      intro,
      scrollTo(y) { window.scrollTo(0, y); scene && scene.setScroll(y); ScrollTrigger.update(); },
      anchors: () => scene && scene.state.anchors.map((a) => a.at),
      sections: () => Object.fromEntries(['hero', 'cartoes', 'leque', 'app', 'jornada', 'numeros', 'seguranca', 'final']
        .map((id) => { const el = document.getElementById(id); const r = el.getBoundingClientRect(); return [id, { top: r.top + scrollY, h: r.height }]; })),
      max: () => document.documentElement.scrollHeight - innerHeight,
    };
    rebuild();
    window.__ready = true;
  } else {
    intro();
    requestAnimationFrame(() => { rebuild(); });
  }
}
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
