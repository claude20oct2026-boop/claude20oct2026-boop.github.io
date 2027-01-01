// The five agents on the home page. Source file: build with esbuild into landing.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const root = document.documentElement, canvas = document.getElementById('stage');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const sections = [...document.querySelectorAll('.agent')], tags = [...document.querySelectorAll('.tags a')];
const panels = sections.map(x => x.firstElementChild), pager = document.querySelector('.pager'), dots = [...pager.querySelectorAll('[data-go]')];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { /* the page works without 3D */ }
if (renderer) start();

function start() {
  root.classList.add('gl');
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .1, 100);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .62;
  const sun = new THREE.DirectionalLight('#fff6e6', 2.3);
  sun.position.set(4.5, 9, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 26 });
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#1a1040', opacity: .26 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // ---------- parts
  const INK = '#17123d';
  const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .38, clearcoat: .7, clearcoatRoughness: .22, ...o });
  const ink = mat(INK), white = mat('#ffffff', { roughness: .25 });
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 6, r);
  const ball = r => new THREE.SphereGeometry(r, 40, 28);
  const pill = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 32);
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const extrude = (shape, depth = .12) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4, curveSegments: 24 }); g.center(); return g; };

  function face(parent, y, z, k = 1, gap = .27) {
    const f = group(parent, 0, y, z), eyes = [];
    for (const side of [-1, 1]) {
      const e = group(f, side * gap * k, 0, 0), b = add(e, ball(.2 * k), white); b.scale.set(1, 1.12, .55); b.castShadow = false;
      const look = group(e), p = add(look, ball(.105 * k), ink, 0, 0, .085 * k); p.scale.z = .5; p.castShadow = false;
      const s = add(look, ball(.032 * k), white, .035 * k, .045 * k, .135 * k); s.castShadow = false;
      eyes.push({ e, look, k });
    }
    const m = add(f, new THREE.TorusGeometry(.115 * k, .03 * k, 12, 24, Math.PI), ink, 0, -.25 * k, .05 * k); m.rotation.z = Math.PI; m.castShadow = false;
    return eyes;
  }
  function limb(parent, m, x, y, z, rz, len = .42) { const a = group(parent, x, y, z); a.rotation.z = rz; add(a, pill(.095, len), m, 0, -len / 2, 0); const h = add(a, ball(.15), m, 0, -len - .06, 0); a.hand = h; return a; }
  function legs(parent, m, gap = .34) { for (const s of [-1, 1]) { add(parent, pill(.1, .2), m, s * gap, .28, 0); const shoe = add(parent, ball(.19), ink, s * gap, .11, .07); shoe.scale.set(1, .6, 1.35); } }
  function gearShape(r, teeth) {
    const s = new THREE.Shape(), n = teeth * 4;
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = i % 4 < 2 ? r : r * .76; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    const h = new THREE.Path(); h.absarc(0, 0, r * .32, 0, Math.PI * 2, true); s.holes.push(h); return s;
  }
  function envelope(parent, k = 1) {
    const g = group(parent); add(g, box(.72 * k, .48 * k, .07 * k, .03 * k), white);
    const t = new THREE.Shape(); t.moveTo(-.31 * k, .2 * k); t.lineTo(.31 * k, .2 * k); t.lineTo(0, -.05 * k); t.closePath();
    const flap = add(g, extrude(t, .01), mat('#cfd8ff'), 0, .07 * k, .045 * k); flap.castShadow = false;
    const seal = add(g, ball(.055 * k), mat('#ff4b33'), 0, -.02 * k, .07 * k); seal.scale.z = .5; seal.castShadow = false; return g;
  }

  const makers = [
    // 1: a mailbox that answers customers
    g => {
      const red = mat('#ff4327'), b = group(g, 0, 0, 0); legs(g, red, .42);
      const body = group(b, 0, 1.15, 0); add(body, box(1.75, 1.4, 1.15, .36), red);
      add(body, box(1.05, .1, .2, .05), ink, 0, .69, .12);
      const eyes = face(body, .13, .57, 1.15);
      const flag = group(body, -.93, .2, 0); add(flag, pill(.045, .6), ink, 0, .3, 0); add(flag, box(.34, .25, .07, .03), mat('#3159ff'), -.15, .53, 0);
      const arm = limb(body, red, .88, .02, .12, .9), held = envelope(arm, 1); held.position.set(.02, -.62, .2); held.rotation.z = -.75; limb(body, red, -.88, -.05, .12, -.5);
      const fly = [0, 1, 2].map(() => envelope(g, .62));
      return { eyes, body, tick(t) {
        arm.rotation.z = 1.1 + Math.sin(t * 2.4) * .22;
        flag.rotation.z = Math.sin(t * 1.3) * .12;
        fly.forEach((e, i) => { const p = (t * .22 + i / 3) % 1, a = p * 5 + i; e.position.set(Math.sin(a) * .85 * p, 1.9 + p * 1.35, .1 + Math.cos(a) * .25); e.rotation.set(Math.sin(a) * .4, a * .7, Math.cos(a) * .35); e.scale.setScalar(smooth(p, 0, .18) * (1 - smooth(p, .78, 1)) + .001); });
      } };
    },
    // 2: a team that passes the work along
    g => {
      const eyes = [], team = [[-.72, .34, 1.02, '#ff8a1f', .9], [.02, .46, 1.3, '#ffc414', 1.1], [.8, .33, .66, '#fff0c9', .84]].map(([x, r, l, c, k], i) => {
        const m = mat(c), p = group(g, x, 0, i === 1 ? -.16 : .2), body = group(p);
        add(body, pill(r, l), m, 0, r + l / 2 + .08, 0); const top = r * 2 + l + .08;
        eyes.push(...face(body, top - r * 1.02, r * .93, k * .82, .22));
        for (const s of [-1, 1]) { const shoe = add(p, ball(.15), ink, s * r * .5, .08, .1); shoe.scale.set(1, .6, 1.3); }
        return { p, body, top, x, z: p.position.z };
      });
      const job = add(g, ball(.2), mat('#ff4fa0'));
      return { eyes, body: group(g), tick(t) {
        const order = [0, 1, 2, 1], q = t * .85, n = Math.floor(q), f = q - n, a = team[order[n % 4]], b = team[order[(n + 1) % 4]];
        job.position.set(mix(a.x, b.x, f), mix(a.top, b.top, f) + .2 + Math.sin(f * Math.PI) * .6, mix(a.z, b.z, f));
        team.forEach(m => { const hit = (m === a ? 1 - smooth(f, 0, .3) : 0) + (m === b ? smooth(f, .85, 1) : 0); m.body.scale.set(1 + hit * .07, 1 - hit * .09, 1 + hit * .07); });
      } };
    },
    // 3: asks for the tool it is missing
    g => {
      const mint = mat('#12cf9a'), b = group(g); legs(g, mint, .28);
      const body = group(b, 0, 1.32, 0); add(body, pill(.62, .85), mint);
      const belt = add(body, new THREE.TorusGeometry(.63, .075, 16, 60), ink, 0, -.42, 0); belt.rotation.x = Math.PI / 2;
      add(body, box(.24, .2, .08, .04), mat('#ffd23f'), 0, -.42, .68);
      const eyes = face(body, .42, .56, 1.1);
      const arm = limb(body, mint, .6, .1, .15, 2.35), w = new THREE.Shape();
      w.absarc(0, .42, .19, -.9, Math.PI + .9, false); w.lineTo(-.075, .3); w.lineTo(-.075, -.45); w.absarc(0, -.45, .075, Math.PI, 0, false); w.lineTo(.075, .3); w.closePath();
      const notch = new THREE.Path(); notch.absarc(0, .46, .085, 0, Math.PI * 2, true); w.holes.push(notch);
      const wrench = add(arm, extrude(w, .07), mat('#dfe5ff', { metalness: .75, roughness: .22 }), 0, -.78, .05); wrench.rotation.z = Math.PI;
      limb(body, mint, -.6, .02, .15, -.55);
      const gear = group(g); add(gear, extrude(gearShape(.27, 8), .1), mat('#ffd23f'));
      const glass = group(g); add(glass, new THREE.TorusGeometry(.19, .045, 14, 40), ink); const lens = add(glass, new THREE.CircleGeometry(.18, 32), mat('#bfe9ff', { transparent: true, opacity: .75 })); lens.castShadow = false; const stick = add(glass, pill(.045, .26), ink, .23, -.23, 0); stick.rotation.z = Math.PI / 4;
      const doc = group(g); add(doc, box(.4, .5, .05, .025), white); [.12, .02, -.08].forEach((y, i) => { add(doc, box(.26 - i * .05, .035, .02, .009), mat('#6c4df6'), 0, y, .035).castShadow = false; });
      const orbit = [gear, glass, doc];
      return { eyes, body, tick(t) {
        arm.rotation.z = 2.3 + Math.sin(t * 2) * .16;
        orbit.forEach((o, i) => { const a = t * .7 + i * Math.PI * 2 / 3; o.position.set(Math.sin(a) * 1.12, 1.75 + Math.sin(t * 1.4 + i * 2) * .16, Math.cos(a) * .95); o.rotation.y = Math.sin(a) * .5; });
        gear.rotation.z = t * 1.2;
      } };
    },
    // 4: the work goes round without anyone pushing it
    g => {
      const violet = mat('#7443ff'), body = group(g, 0, 1.25, 0); add(body, ball(.86), violet);
      for (const s of [-1, 1]) { const ear = add(body, extrude(gearShape(.34, 9), .16), mat('#ff5aa8'), s * .9, .12, 0); ear.rotation.y = Math.PI / 2; ear.userData.s = s; }
      const ears = body.children.filter(o => o.userData.s);
      add(body, pill(.035, .3), ink, 0, 1, 0); const bulb = add(body, ball(.12), mat('#ffd23f', { emissive: '#ffb800', emissiveIntensity: .4 }), 0, 1.25, 0);
      const eyes = face(body, .14, .8, 1.25);
      const ring = group(g, 0, .36, 0), belt = add(ring, new THREE.TorusGeometry(1.2, .15, 20, 90), ink); belt.rotation.x = Math.PI / 2; belt.scale.z = .6;
      const jobs = ['#ff4327', '#12cf9a', '#ffc414', '#3159ff', '#ff5aa8', '#ffffff'].map(c => add(ring, box(.3, .3, .3, .07), mat(c)));
      return { eyes, body, tick(t) {
        jobs.forEach((j, i) => { const a = t * .55 + i * Math.PI / 3, s = smooth(Math.cos(a * 1 + .4), .82, 1); j.position.set(Math.sin(a) * 1.2, .24 + s * .2, Math.cos(a) * 1.2); j.rotation.set(0, a + s * Math.PI, 0); });
        ears.forEach(e => { e.rotation.x = t * e.userData.s; }); bulb.scale.setScalar(1 + Math.sin(t * 5) * .12);
      } };
    },
    // 5: lives in the phone
    g => {
      const pink = mat('#ff3f98'), body = group(g, 0, 1.42, 0); legs(g, pink, .3);
      add(body, box(1.38, 2.15, .32, .15), pink); add(body, box(1.16, 1.86, .06, .028), mat('#fff3f9'), 0, 0, .15); add(body, pill(.035, .2), ink, 0, .83, .19).rotation.z = Math.PI / 2;
      const eyes = face(body, .2, .2, 1.15);
      const arm = limb(body, pink, .72, .1, .05, 2.4); limb(body, pink, -.72, 0, .05, -.5);
      const bubble = (c, dots) => { const b = group(g); add(b, box(.78, .5, .16, .078), mat(c)); const tl = new THREE.Shape(); tl.moveTo(-.1, .1); tl.lineTo(.12, .1); tl.lineTo(-.14, -.14); tl.closePath(); add(b, extrude(tl, .06), mat(c), -.2, -.27, 0); [-.18, 0, .18].forEach(x => { const d = add(b, ball(.058), dots, x, 0, .09); d.scale.z = .5; d.castShadow = false; }); return b; };
      const chat = [[bubble('#22d366', white), -1.02, 2.35, .35], [bubble('#ffffff', ink), 1.1, 2.5, .2], [bubble('#35a8ff', white), -1.12, 1.35, .45]];
      return { eyes, body, tick(t) {
        arm.rotation.z = 2.45 + Math.sin(t * 5) * .22 * (Math.sin(t * .9) > 0 ? 1 : .15);
        chat.forEach(([b, x, y, z], i) => { const p = (t * .24 + i / 3) % 1, s = smooth(p, 0, .09); b.position.set(x, y + p * .22, z); b.scale.setScalar(Math.max(.001, (s + Math.sin(s * Math.PI) * .25) * (1 - smooth(p, .88, 1)))); b.rotation.set(0, x > 0 ? -.25 : .25, Math.sin(t * 1.6 + i) * .05); });
      } };
    },
  ];

  const agents = makers.map((make, i) => {
    const g = group(scene), inner = group(g), a = make(inner);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(2, 2.9, 1.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.35; hit.userData.i = i; g.add(hit);
    return { ...a, g, inner, hit, y: still ? 0 : 7 + i * 1.3, v: 0, blink: 1 + i * .7, home: new THREE.Vector3(), gaze: new THREE.Vector2() };
  });

  // ---------- layout
  const front = document.querySelector('.front'), rect = q => (typeof q === 'string' ? document.querySelector(q) : q).getBoundingClientRect();
  let W = 1, H = 1, tall = false, team = { d: 10, x: 0, y: 0 }, solo = team, tops = [], widths = [];
  // place the characters inside a free area of the screen (in pixels), so they never cover the text
  const fit = (top, bottom, cx, width, unitsW, unitsH, low) => { const px = Math.max(8, Math.min((bottom - top) / unitsH, width / unitsW)); return { d: H / (2 * half * px), x: (W / 2 - cx) / px, y: low + (bottom - Math.max(0, (bottom - top - px * unitsH) * .35) - H / 2) / px }; };
  const half = Math.tan(THREE.MathUtils.degToRad(12));
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; tall = W / H < .85;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const spots = tall ? [[1.95, .7], [1.08, -1.9], [0, .9], [-1.08, -1.9], [-1.95, .7]] : [[4.5, .2], [2.25, -.35], [0, .25], [-2.25, -.35], [-4.5, .2]];
    agents.forEach((a, i) => a.home.set(spots[i][0], 0, spots[i][1]));
    widths = tags.map(t => t.offsetWidth);
    const more = rect('.more'), label = tags[0].offsetHeight, floorY = more.height ? more.top - 10 : front.offsetHeight - 10, text = rect('.hero p').bottom;
    team = tall ? fit(text + label + 16, floorY - label - 10, W / 2, W, 6.5, 4.15, -.4) : fit(text + 8, floorY - label - 22, W / 2, W, 12.3, 3.25, -.1);
    const line = Math.min(...panels.map(p => rect(p.firstElementChild).top)), nav = front.offsetHeight - 84;
    solo = tall ? fit(10, line - 20, W / 2, W, 5.1, 4.25, -.1) : fit(16, nav - 6, W * .27, W * .5, 5.1, 4.35, -.1);
    tops = sections.map(s => [s.offsetTop, s.offsetTop + s.offsetHeight - H]);
    dirty = true;
  }
  // 0 = the whole team, 1 to 5 = one agent
  function where() {
    const y = scrollY; let prev = 0;
    for (let i = 0; i < tops.length; i++) { const [a, b] = tops[i]; if (y < a) return i + clamp((y - prev) / (a - prev)); if (y <= b) return i + 1; prev = b; }
    return 5;
  }

  // ---------- pointer
  const mouse = new THREE.Vector2(0, .1), ray = new THREE.Raycaster(); let over = -1, pointerIn = false, dirty = true;
  const pick = () => { ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(agents.filter(a => a.v > .6).map(a => a.hit))[0]; return h ? h.object.userData.i : -1; };
  const aim = e => { mouse.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); };
  const free = e => !e.target.closest('a,button,.basics');
  // keep the labels of one row next to each other, never on top of each other, and inside the screen
  const spots = [], placeTags = () => {
    for (const row of tall ? [[4, 2, 0], [3, 1]] : [[4, 3, 2, 1, 0]]) {
      const w = row.map(i => widths[i]), gap = Math.max(2, Math.min(8, (W - 8 - w.reduce((a, b) => a + b, 0)) / (row.length - 1)));
      let edge = 4; row.forEach((i, k) => { spots[i].x = Math.max(spots[i].x, edge + w[k] / 2); edge = spots[i].x + w[k] / 2 + gap; });
      edge = W - 4; for (let k = row.length - 1; k >= 0; k--) { const q = spots[row[k]]; q.x = Math.min(q.x, edge - w[k] / 2); edge = q.x - w[k] / 2 - gap; }
    }
    tags.forEach((t, i) => { const q = spots[i]; t.style.transform = `translate(-50%,${q.up ? '-100%' : '0'}) translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; });
  };
  const wake = i => { if (i !== over) { over = i; if (i >= 0 && !still) agents[i].v0 = 4.6; tags.forEach((t, k) => t.classList.toggle('on', k === i)); } };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; aim(e); pointerIn = free(e); dirty = true; });
  addEventListener('click', e => { if (!free(e) || getSelection().toString()) return; aim(e); const i = pick(); if (i >= 0) location.href = tags[i].href; });
  tags.forEach((t, i) => { t.addEventListener('pointerenter', () => wake(i)); t.addEventListener('focus', () => wake(i)); t.addEventListener('blur', () => wake(-1)); });
  addEventListener('scroll', () => { dirty = true; }, { passive: true });

  // ---------- sliding: arrow keys, swipe and buttons. The page reads right to left, so next is on the left
  const go = n => scrollTo({ top: n < 1 ? 0 : tops[Math.min(n, 5) - 1][0] + 2, behavior: still ? 'instant' : 'smooth' });
  let aimAt = 0, aimTime = 0;
  const step = by => { const from = performance.now() - aimTime < 900 ? aimAt : Math.round(where()); aimAt = clamp(from + by, 0, 5); aimTime = performance.now(); go(aimAt); };
  const atSlides = () => scrollY < tops[4][1] + H * .5;
  addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || !atSlides()) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? 1 : -1); } });
  let sx = 0, sy = 0;
  addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (atSlides() && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx > 0 ? 1 : -1); }, { passive: true });
  pager.firstElementChild.onclick = () => step(-1); pager.lastElementChild.onclick = () => step(1); dots.forEach((b, i) => { b.onclick = () => go(i + 1); });
  document.querySelector('.more').onclick = e => { e.preventDefault(); go(1); };

  // ---------- colours
  const shades = ['#bcd4ff', ...sections.map(s => s.dataset.bg)];
  const v3 = new THREE.Vector3(), target = new THREE.Vector3(); let s = 0, last = performance.now(), t = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (document.hidden || scrollY > tops[4][1] + H) return;
    if (still && !dirty) return; dirty = false;
    if (!still) t += dt;
    const goal = where(); s = still ? goal : mix(s, goal, 1 - Math.exp(-dt * 9)); if (Math.abs(s - goal) < .0005) s = goal;
    const n = Math.min(4, Math.floor(s)), k = smooth(s - n, .32, .68);
    root.style.setProperty('--bg', k ? `color-mix(in oklab, ${shades[n + 1]} ${(k * 100).toFixed(1)}%, ${shades[n]})` : shades[n]);

    const hero = 1 - smooth(s, .12, .62), f = smooth(s, .1, .9);
    const d = mix(team.d, solo.d, f), vw = 2 * half * d * camera.aspect;
    target.set(mix(team.x, solo.x, f), mix(team.y, solo.y, f), 0);
    camera.position.set(target.x + (still ? 0 : mouse.x * .35), target.y + d * mix(tall ? .3 : .13, .16, f), d); camera.lookAt(target);
    if (pointerIn && !tags.some(x => x.matches(':hover,:focus-visible'))) wake(pick());
    document.body.style.cursor = over >= 0 && pointerIn ? 'pointer' : '';

    agents.forEach((a, i) => {
      // the team sinks away, then the agents slide past one after the other
      const away = s - i - 1, near = Math.abs(away) < .98, home = i > 0 && s < .62, toMid = i === 0 ? smooth(s, .1, .9) : home ? 0 : 1;
      const slide = home || (i === 0 && s < 1) ? 0 : away * vw * 1.02;
      a.v = i === 0 ? (s < 1.98 ? 1 : 0) : home ? hero : near && s > .98 ? 1 : 0;
      const size = mix(1, 1.28, toMid) * mix(.02, 1, a.v);
      a.g.visible = a.v > .06; if (!a.g.visible) return;
      a.g.position.set(mix(a.home.x, 0, toMid) + slide, (a.v - 1) * 1.1, mix(a.home.z, 0, toMid)); a.g.scale.setScalar(size);
      // drop in once, then only jump when someone points at it
      if (a.y > 0 || a.v0) { a.v0 = (a.v0 || 0) - 17 * dt; a.y += a.v0 * dt; if (a.y <= 0) { a.land = Math.min(1, -a.v0 / 9); a.y = 0; a.v0 = a.v0 < -5.5 ? -a.v0 * .3 : 0; } }
      a.land = (a.land || 0) * Math.exp(-dt * 7);
      const sq = a.land * .28 * Math.cos(t * 22) + Math.sin(t * 2.1 + i) * .012 - clamp((a.v0 || 0) * .012, -.08, .08);
      a.inner.position.y = a.y; a.inner.scale.set(1 + sq * .6, 1 - sq, 1 + sq * .6);
      // everyone looks at the one you point at, otherwise at your mouse
      let gx, gy; v3.set(a.g.position.x, 1.5, 0).project(camera);
      if (over >= 0 && over !== i && agents[over].v > .6) { gx = Math.sign(agents[over].g.position.x - a.g.position.x) * .9; gy = .1; }
      else { gx = clamp((mouse.x - v3.x) * 1.5, -1, 1); gy = clamp((mouse.y - v3.y) * 1.2, -1, 1); }
      a.gaze.lerp(v3.set(gx, gy, 0), still ? 1 : 1 - Math.exp(-dt * 8));
      a.inner.rotation.y = a.gaze.x * .28 + (slide ? clamp(slide * .12, -.7, .7) : 0); if (a.body.position.y) a.body.rotation.x = -a.gaze.y * .08;
      a.blink -= dt; if (a.blink < -.16) a.blink = 1.8 + Math.random() * 3.5;
      const lid = a.blink < 0 ? Math.max(.08, Math.abs(a.blink + .08) / .08) : 1;
      a.eyes.forEach(({ e, look, k }) => { e.scale.y = lid; look.position.set(a.gaze.x * .075 * k, a.gaze.y * .07 * k, 0); });
      a.tick(t + i * 1.7 + (still ? 1.2 : 0));
      if (hero > .02) { const up = tall && i % 2; v3.set(a.home.x, up ? 3.05 : 0, a.home.z + (up ? 0 : .55)).project(camera); spots[i] = { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H + (up ? 0 : 12), up }; }
    });
    panels.forEach((p, i) => { const away = s - i - 1, o = 1 - smooth(Math.abs(away), .06, tall ? .4 : .27); p.style.transform = `translateX(${(away * W).toFixed(1)}px)`; p.style.opacity = o; p.style.visibility = o > .04 ? 'visible' : 'hidden'; });
    const now5 = Math.round(s); pager.classList.toggle('on', s > .5); pager.classList.toggle('light', now5 > 0 && sections[now5 - 1].classList.contains('light'));
    dots.forEach((b, i) => b.toggleAttribute('aria-current', i + 1 === now5)); pager.lastElementChild.disabled = now5 === 5;
    const shown = 1 - smooth(s, .06, .4); front.style.opacity = shown; front.style.visibility = shown > .04 ? 'visible' : 'hidden';
    if (hero > .02) placeTags();
    const tagsOn = shown * (still ? 1 : smooth(t, 1.3, 1.9)); tags[0].parentNode.style.opacity = tagsOn; tags[0].parentNode.style.visibility = tagsOn > .05 ? '' : 'hidden';
    renderer.render(scene, camera);
    root.dataset.ready = '1';
  }
  new ResizeObserver(resize).observe(canvas); document.fonts.ready.then(resize); resize(); s = where(); requestAnimationFrame(frame);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('gl'));
}
