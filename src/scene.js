import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cardTexture, backTexture, DESIGNS, trailDesign } from './cards.js';

const W = 1.6, H = W / 1.586, R = 0.095, D = 0.02;
export const N = 9;

function roundedShape() {
  const s = new THREE.Shape(), x = -W / 2, y = -H / 2;
  s.moveTo(x + R, y); s.lineTo(x + W - R, y); s.absarc(x + W - R, y + R, R, -Math.PI / 2, 0, false);
  s.lineTo(x + W, y + H - R); s.absarc(x + W - R, y + H - R, R, 0, Math.PI / 2, false);
  s.lineTo(x + R, y + H); s.absarc(x + R, y + H - R, R, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + R); s.absarc(x + R, y + R, R, Math.PI, Math.PI * 1.5, false);
  return s;
}

function makeCard(front, back, bodyColor) {
  const shape = roundedShape();
  const g = new THREE.Group();
  const bt = 0.004;
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelThickness: bt, bevelSize: bt, bevelSegments: 2, curveSegments: 20 });
  bodyGeo.translate(0, 0, -D / 2);
  g.add(new THREE.Mesh(bodyGeo, new THREE.MeshPhysicalMaterial({ color: bodyColor, metalness: 0.5, roughness: 0.4 })));

  const faceGeo = new THREE.ShapeGeometry(shape, 24);
  const pos = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  const mat = (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1 });
  const f = new THREE.Mesh(faceGeo, mat(front)); f.position.z = D / 2 + bt + 0.0006;
  const b = new THREE.Mesh(faceGeo, mat(back)); b.rotation.y = Math.PI; b.position.z = -(D / 2 + bt + 0.0006);
  g.add(f, b);
  return g;
}

const lerp = (a, b, t) => a + (b - a) * t;
const FIELDS = ['x', 'y', 'z', 's', 'rx', 'ry', 'rz'];

export function initScene(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.z = 10;

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 4, 6);
  const rim = new THREE.PointLight(0xff8916, 0, 30); rim.position.set(5, -1, 3);
  const blue = new THREE.PointLight(0x2a55ff, 0, 30); blue.position.set(-5, 2, 3);
  scene.add(key, rim, blue, new THREE.AmbientLight(0xffffff, 0.25));

  // ordem: 0 azul (principal) | 1 grafite | 2 navy | 3..8 degradê azul → laranja
  const designs = [DESIGNS.azul, DESIGNS.grafite, DESIGNS.navy];
  const bodies = ['#0018a8', '#8d949d', '#040b3a'];
  for (let i = 0; i < 6; i++) { const t = (i + 1) / 6; designs.push(trailDesign(t)); bodies.push(t > 0.5 ? '#9a3412' : '#0a2a9c'); }

  const cards = designs.map((d, i) => {
    const size = i < 3 ? 1024 : 640;
    const m = makeCard(cardTexture(d, size, renderer), backTexture(d.back, size, renderer), bodies[i]);
    scene.add(m);
    return { obj: m, cur: null };
  });

  let hw = 1, hh = 1, vw = 1, vh = 1;
  function resize() {
    vw = window.innerWidth; vh = window.innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z; hw = hh * camera.aspect;
  }
  resize();

  const state = { anchors: [], scroll: 0, intro: 0, px: 0, py: 0, dark: 0, reduced: false };

  function sample(scroll) {
    const A = state.anchors;
    if (!A.length) return null;
    if (scroll <= A[0].at) return A[0];
    if (scroll >= A[A.length - 1].at) return A[A.length - 1];
    let i = 0; while (i < A.length - 1 && scroll > A[i + 1].at) i++;
    const a = A[i], b = A[i + 1];
    let t = (scroll - a.at) / (b.at - a.at);
    if (a.cut) return t < 0.5 ? a : b;
    if (!a.lin) t = t * t * (3 - 2 * t);
    return {
      dark: lerp(a.dark, b.dark, t),
      cards: a.cards.map((ca, k) => { const cb = b.cards[k], o = {}; FIELDS.forEach((f) => (o[f] = lerp(ca[f], cb[f], t))); return o; }),
    };
  }

  let last = performance.now(), time = 0;
  let running = true;
  function frame(now = performance.now()) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now; time += dt;
    const s = sample(state.scroll);
    if (s) {
      const k = 1 - Math.exp(-dt * 8);
      let anyVisible = false;
      cards.forEach((c, i) => {
        const p = s.cards[i];
        const off = (q) => Math.abs(q.y) > 2.2 || q.s < 0.004;
        if (!c.cur || (off(c.cur) && off(p))) c.cur = { ...p }; // fora da tela: teletransporta
        else FIELDS.forEach((f) => (c.cur[f] += (p[f] - c.cur[f]) * k));
        const q = c.cur, intro = state.intro;
        const bob = state.reduced ? 0 : Math.sin(time * 0.9 + i) * 0.012;
        const sc = Math.max(q.s * (0.7 + 0.3 * intro), 0.0001) * 2 * hw / W;
        c.obj.visible = q.s > 0.004 && Math.abs(q.y) < 2.6;
        if (c.obj.visible) anyVisible = true;
        c.obj.scale.setScalar(sc);
        c.obj.position.set(q.x * hw, (q.y + bob) * hh, q.z);
        const par = i === 0 || (q.s > 0.02) ? 1 : 0;
        c.obj.rotation.set(
          q.rx + state.py * 0.12 * par,
          q.ry + (1 - intro) * -1.4 + state.px * 0.25 * par + (state.reduced ? 0 : Math.sin(time * 0.6 + i) * 0.03),
          q.rz,
        );
      });
      state.dark += (s.dark - state.dark) * k;
      rim.intensity = state.dark * 60; blue.intensity = state.dark * 40;
      renderer.toneMappingExposure = lerp(0.98, 0.92, state.dark);
      scene.environmentIntensity = lerp(0.8, 0.55, state.dark);
      canvas.style.visibility = anyVisible ? 'visible' : 'hidden';
      if (anyVisible) renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener('pointermove', (e) => {
    state.px = (e.clientX / window.innerWidth - 0.5) * 2; state.py = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });

  return {
    state, resize, get units() { return { hw, hh, vw, vh }; },
    setAnchors(a) { state.anchors = a; },
    setScroll(y) { state.scroll = y; },
  };
}
