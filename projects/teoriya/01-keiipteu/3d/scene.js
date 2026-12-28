// «Кейіптеу» видеосының барлық сахнасы. render(T) — таза функция, T видеоның уақыты.
import * as THREE from 'three';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { PAUSES, LEAD, END, E } from './time.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 1280, H = 720, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(+(new URLSearchParams(location.search).get('s') || 1)); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; document.getElementById('c').append(R.domElement);
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W / H, .1, 200);
S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
const sun = new THREE.DirectionalLight('#ffe2c4', 2.6); sun.position.set(-7, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -8, far: 45 }); S.add(sun, new THREE.HemisphereLight('#dff2f3', '#e9b48f', .75));

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .72, sheen: .35, sheenRoughness: .6, ...o });
const M = { snow: mat('#ffffff', { roughness: .85, emissive: '#cfe6ee', emissiveIntensity: .16 }), teal: mat('#1f6b66', { roughness: .5 }), peach: mat('#e58a5a', { roughness: .5 }), ink: mat('#18302f', { roughness: .3 }), wood: mat('#a8683f'), leaf: mat('#4f9a80'), sea: mat('#4fa3a8', { roughness: .45 }), cream: mat('#fff1e2'), cheek: mat('#f4b8a0'), brass: mat('#d9a35c', { roughness: .32, metalness: .55 }) };
const mesh = (g, m, p, x = 0, y = 0, z = 0, s = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const G = (p = S, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const ball = new THREE.SphereGeometry(1, 48, 32);

// еден мен аспан: қарлы дала, таңғы шапақ
const sky = document.createElement('canvas'); sky.width = 8; sky.height = 512; { const c = sky.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#9fcfd0'); g.addColorStop(.45, '#d9ebe6'); g.addColorStop(.68, '#fbe3cf'); g.addColorStop(1, '#fdeee0'); c.fillStyle = g; c.fillRect(0, 0, 8, 512); }
S.background = new THREE.CanvasTexture(sky); S.background.colorSpace = THREE.SRGBColorSpace; S.fog = new THREE.Fog('#f3e6da', 26, 62);
{ const g = new THREE.PlaneGeometry(120, 90, 160, 120); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.max(0, Math.min(1, (-z - 5) / 14)); a.setY(i, d * (Math.sin(x * .16 + 1) * 1.1 + Math.sin(x * .37 + z * .2) * .5 + 1.1) + Math.sin(x * .8 + z * .5) * .03); } g.computeVertexNormals(); const m = mesh(g, mat('#cfe3e9', { roughness: .95 }), S); m.castShadow = false; S.userData.floor = m; }

// қозғалыс құралдары
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), out = x => 1 - Math.pow(1 - x, 3);
const pop = (t, a, d = .55) => { const x = seg(t, a, d); if (!x) return 0.0001; const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const mix = (a, b, k) => a + (b - a) * k;

// көз, ауыз, қол: «жан біту» бөлшектері
function face(p, y, z, s = 1) {
  const g = G(p, 0, y, z), eyes = [-1, 1].map(k => { const e = G(g, k * .3 * s, 0, 0); mesh(ball, M.ink, e, 0, 0, 0, [.095 * s, .13 * s, .07 * s]); mesh(ball, M.snow, e, -.03 * s, .045 * s, .06 * s, .03 * s); return e; });
  const mo = mesh(ball, mat('#8d3b32'), g, 0, -.3 * s, 0, .1), ck = [-1, 1].map(k => mesh(ball, M.cheek, g, k * .52 * s, -.2 * s, -.04, [.13 * s, .085 * s, .05]));
  return (t, a, talk = 0) => { const b = (t % 2.3) > 2.18 ? .12 : 1; eyes.forEach((e, i) => { const k = pop(t, a + i * .08, .4); e.scale.set(k, k * b, k); }); ck.forEach(c => c.visible = t > a + .25); const q = pop(t, a + .15, .4); mo.scale.set(.17 * s * q, (.075 + .09 * talk) * s * q, .06 * q); };
}
function arm(p, m, side, len = 1.1, r = .13) {
  const g = G(p), n = Math.max(16, Math.round(len / r * 3)), segs = [...Array(n)].map(() => mesh(ball, m, g, 0, 0, 0, r)), hand = mesh(ball, m, g, 0, 0, 0, r * 1.75);
  return (ox, oy, oz, ang, bend, k, ez = oz) => { let x = ox, y = oy, a = ang; g.visible = k > .01; segs.forEach((s, i) => { s.position.set(x, y, mix(oz, ez, (i / n) ** 2)); x += side * Math.cos(a) * len / n * k; y += Math.sin(a) * len / n * k; a += bend / n; }); hand.position.set(x, y, ez); hand.scale.setScalar(r * 1.75 * cl(k)); };
}

const api = window.K = { ready: false };
new TTFLoader().load('nunito900.ttf', j => {
  const font = new Font(j);
  const word = (txt, size, m, p, depth = .42) => { const g = G(p), L = []; let x = 0; for (const ch of txt) { const q = new TextGeometry(ch, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: .07, bevelSize: .045, bevelSegments: 5 }); q.computeBoundingBox(); const w = q.boundingBox.max.x - q.boundingBox.min.x; q.translate(-q.boundingBox.min.x - w / 2, 0, -depth / 2); const o = G(g, x + w / 2, 0, 0); mesh(q, m, o); L.push(o); x += w + size * .1; } L.forEach(o => o.position.x -= (x - size * .1) / 2); return L; };

  // ---------- A: анықтама ----------
  const A = G();
  const cloud = G(A, -3.3, 2.5, 0); [[0, 0, 0, .95], [-.95, -.15, 0, .68], [.95, -.12, 0, .72], [.45, .42, -.1, .68], [-.42, .36, -.1, .62]].forEach(a => mesh(ball, M.snow, cloud, a[0], a[1], a[2], a[3]));
  const flakes = [...Array(16)].map((_, i) => mesh(new THREE.OctahedronGeometry(.075), M.snow, A, 0, 0, 0)), cf = face(cloud, .02, .9), cL = arm(cloud, M.snow, -1), cR = arm(cloud, M.snow, 1);
  const tree = G(A, 3.3, 0, 0); mesh(new THREE.CylinderGeometry(.2, .32, 1.5, 24), M.wood, tree, 0, .75); const crown = G(tree, 0, 1.2, 0); [[0, .75, 0, 1.12], [-.6, .3, .1, .78], [.62, .32, .1, .8], [.05, 1.35, .0, .84]].forEach(a => mesh(ball, M.leaf, crown, ...a)); const tf = face(crown, .72, 1.08), tL = arm(crown, M.leaf, -1), tR = arm(crown, M.leaf, 1);
  const bub = G(A, -1.35, 3.75, .3); mesh(ball, M.peach, bub, 0, 0, 0, [.62, .42, .2]); mesh(new THREE.ConeGeometry(.16, .4, 20), M.peach, bub, -.42, -.36, 0).rotation.z = 2.45; const dots = [-1, 0, 1].map(k => mesh(ball, M.cream, bub, k * .25, 0, .19, .075));
  const KW = G(A, 0, .02, 3.1), kl = word('КЕЙІПТЕУ', 1.0, M.teal, KW);

  // ---------- B: теңеу ----------
  const B = G();
  mesh(new THREE.CylinderGeometry(1.0, 1.2, .28, 48), M.teal, B, 0, .14); mesh(new THREE.CylinderGeometry(.13, .17, 3.1, 24), M.teal, B, 0, 1.75); mesh(ball, M.brass, B, 0, 3.4, 0, .24);
  const beam = G(B, 0, 3.25, 0); mesh(new THREE.CapsuleGeometry(.1, 5.3, 8, 20), M.brass, beam).rotation.z = Math.PI / 2;
  const pan = s => { const g = G(B); mesh(new THREE.CylinderGeometry(1.15, .8, .2, 48), M.brass, g, 0, -1.55); [-1, 0, 1].forEach(k => { const c = mesh(new THREE.CylinderGeometry(.022, .022, 1.8, 8), M.brass, g, k * .5, -.68, k ? 0 : -.5); c.rotation.z = k * .58; c.rotation.x = k ? 0 : -.55; }); return g; };
  const pL = pan(), pR = pan(), snow = G(pL, 0, -1.4, 0), cot = G(pR, 0, -1.4, 0);
  [[0, .42, 0, .55], [-.48, .28, .1, .36], [.48, .27, .1, .38], [.1, .8, 0, .34], [-.2, .32, .45, .3]].forEach(a => mesh(new THREE.IcosahedronGeometry(1, 3), M.snow, snow, ...a));
  [[-.34, .62, .1, .4], [.34, .62, .1, .4], [0, .92, 0, .42], [0, .5, .36, .36]].forEach(a => mesh(ball, mat('#fffaf2', { roughness: 1, sheen: 1 }), cot, ...a)); [-2, -1, 0, 1, 2].forEach(k => { const l = mesh(new THREE.ConeGeometry(.2, .75, 16), M.wood, cot, k * .27, .26, .15 - Math.abs(k) * .06, [1, 1, .4]); l.rotation.z = -k * .42; });
  const eq = G(B, 0, 4.45, 0); [-.16, .16].forEach(y => mesh(new THREE.CapsuleGeometry(.09, .75, 6, 16), M.peach, eq, 0, y).rotation.z = Math.PI / 2);
  const TW = G(B, 0, .3, 3.1), tl = word('ТЕҢЕУ', 1.0, M.peach, TW);

  // ---------- C: қар жерді құшақтады ----------
  const C = G(), globe = G(C, 0, 2.05, 0); const gl = G(globe); mesh(ball, M.sea, gl, 0, 0, 0, 1.55);
  { const rnd = (s => () => (s = Math.sin(s * 91.7) * 43758.5, s - Math.floor(s)))(3.1); const land = [[.4, .1, 1], [-.75, -.35, .7], [.9, -.4, .1], [-.2, -.75, .75], [-.9, .3, -.2], [.2, .3, -1], [.7, -.55, .75]]; land.forEach(d => { const v = new THREE.Vector3(...d).normalize(); for (let i = 0; i < 5; i++) { const q = v.clone().add(new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.5)).normalize().multiplyScalar(1.38); mesh(ball, M.leaf, gl, q.x, q.y, q.z, .24 + rnd() * .12); } }); }
  const sn = G(C, 0, 2.05, 0), body = G(sn, 0, 1.55, 0); [[0, .35, .15, .95], [-.75, .02, .2, .62], [.75, .02, .2, .62], [0, .95, .05, .62]].forEach(a => mesh(ball, M.snow, body, ...a)); const sf = face(body, .5, 1.08, 1.1), sL = arm(sn, M.snow, -1, 3.5, .27), sR = arm(sn, M.snow, 1, 3.5, .27);
  const heart = (() => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.9, .1, -.5, .75, 0, .35); s.bezierCurveTo(.5, .75, .9, .1, 0, -.5); const g = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }); return [0, 1, 2].map(() => mesh(g, M.peach, C)); })();
  const CW = G(C, 0, .02, 3.1), cw = word('КЕЙІПТЕУ', .86, M.teal, CW);

  const drop = (L, t, a, st = .05) => L.forEach((o, i) => { const x = seg(t, a + i * st, .5), b = x < .55 ? Math.pow(x / .55, 2) : 1; o.visible = x > 0; o.position.y = (1 - b) * 5; const q = x > .55 ? Math.sin((x - .55) / .45 * Math.PI) * .16 : 0; o.scale.set(1 + q * .5, 1 - q, 1); });
  const cap = document.getElementById('cap');
  const scene3d = (t, w) => {
    A.visible = w === 'A'; B.visible = w === 'B'; C.visible = w === 'C';
    let cx = 0, cy = 3.2, cz = 14, ly = 2.15;
    if (A.visible) {
      const k = pop(t, 30.98), tk = pop(t, 32.24); cloud.scale.setScalar(k); cloud.position.y = 2.75 + Math.sin(t * 1.6) * .1; tree.scale.setScalar(tk);
      flakes.forEach((f, i) => { const u = (t * .55 + i * .37) % 1; f.visible = t > 31.4; f.position.set(-4.4 + (i * .61 % 2.3), mix(2.2, .05, u), Math.sin(i * 7) * .5); f.rotation.set(t * 2 + i, t + i, 0); });
      const g = out(seg(t, 33.2, .6)), w = Math.sin((t - 33.2) * 7), talk = t > 34.6 && t < 35.9 ? Math.abs(Math.sin(t * 13)) : 0; cL(-1.45, -.1, .35, .25 + w * .28, .7, g); cR(1.5, -.1, .35, .25 - w * .28, .7, g); tL(-1.2, .3, .55, .35 - w * .28, .6, g); tR(1.2, .3, .55, .35 + w * .28, .6, g);
      cf(t, 33.3, talk); tf(t, 33.45, t > 35.2 ? Math.abs(Math.sin(t * 12 + 1)) * (t < 36) : 0); cloud.rotation.z = g * Math.sin(t * 3.4) * .05; crown.rotation.z = g * Math.sin(t * 3) * .05;
      bub.scale.setScalar(pop(t, 34.68, .45)); dots.forEach((d, i) => d.position.y = Math.max(0, Math.sin(t * 9 - i * .8)) * .09); drop(kl, t, 35.85);
      const z = io(seg(t, 35.4, 1.1)); cz = mix(13.1, 14.6, z) - (t - 31) * .06; cy = mix(3.0, 3.6, z); ly = mix(2.3, 1.95, z); cx = Math.sin((t - 31) * .25) * .7;
    } else if (B.visible) {
      const a = seg(t, 39.92, .45), b = seg(t, 40.3, .45), dl = a >= 1 ? 1 : 0, dr = b >= 1 ? 1 : 0, sp = (u, f = 7, d = 2.6) => u < 0 ? 0 : 1 - Math.exp(-d * u) * Math.cos(f * u);
      const th = .2 * sp(t - 40.37) - .2 * sp(t - 40.75); beam.rotation.z = th; pL.position.set(-2.65 * Math.cos(th), 3.25 - 2.65 * Math.sin(th), 0); pR.position.set(2.65 * Math.cos(th), 3.25 + 2.65 * Math.sin(th), 0);
      snow.visible = a > 0; cot.visible = b > 0; snow.position.y = -1.42 + (1 - a * a) * 5; cot.position.y = -1.42 + (1 - b * b) * 5; const f = t > 43.6 ? Math.sin(seg(t, 43.6, .7) * Math.PI) * .12 : 0; snow.scale.setScalar(1.12 + f); cot.scale.setScalar(1.12 + f);
      eq.scale.setScalar(pop(t, 43.6, .5)); eq.rotation.y = (1 - out(seg(t, 43.6, .8))) * 4; drop(tl, t, 41.45);
      const z = out(seg(t, 37.95, 1.2)); cz = 14.6 - (t - 38) * .1; cy = mix(5.5, 3.5, z); ly = 2.35; cx = -1.2 + (t - 38) * .33;
    } else {
      const fall = seg(t, 45.02, .5), hug = io(seg(t, 45.55, .7)), sq = Math.sin(seg(t, 46.2, .5) * Math.PI) * .05 + (t > 48.4 ? Math.sin(seg(t, 48.4, .7) * Math.PI) * .06 : 0);
      sn.position.y = 2.05 + (1 - fall * fall) * 5; globe.scale.set(1 - sq, 1 + sq * .6, 1 - sq); gl.rotation.y = -.4 + t * .1; body.rotation.z = Math.sin((t - 46) * 2.2) * .07 * hug; body.scale.set(1 + sq, 1 - sq, 1 + sq);
      for (const f of [sL, sR]) f(f === sL ? -.95 : .95, 1.55, .5, mix(.8, -.3, hug), mix(.3, -2.75, hug), out(seg(t, 45.25, .4)), mix(.5, 1.5, hug));
      sf(t, 45.5, 0); heart.forEach((h, i) => { const u = seg(t, 48.4 + i * .28, 1.7); h.visible = u > 0 && u < 1; h.position.set((i - 1) * 1.7 + Math.sin(u * 6 + i) * .2, 4.3 + u * 1.5, .4); h.scale.setScalar(.55 * Math.min(1, u * 6) * (1 - Math.pow(u, 4))); }); drop(cw, t, 46.95);
      cz = 14.8 - (t - 45) * .12; cy = 3.1; ly = 2.45; cx = 1.2 - (t - 45) * .35;
    }
    cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0);
    const c = w === 'A' ? (t > 36.75 ? 'Жансыз зат <b>+</b> адамның ісі' : '') : w === 'B' ? (t > 39.85 ? 'Қар <b>мақтадай</b>' : '') : 'Қар жерді <b>құшақтады</b>'; if (cap.dataset.c !== c) { cap.innerHTML = c; cap.dataset.c = c; } const q = out(seg(t, { A: 36.75, B: 39.9, C: 45.05 }[w], .4)); cap.style.opacity = c ? q : 0; cap.style.transform = `translate(-50%,${(1 - q) * -14}px)`;
  };
  // ---------- СУРЕТТІ САХНАЛАР: әр сурет тереңдігі бар қабат ----------
  const VH = d => 2 * d * Math.tan(16 * Math.PI / 180), loader = new THREE.TextureLoader(), waits = [];
  const tex = f => { let ok; waits.push(new Promise(r => ok = r)); const x = loader.load('../assets/img/' + f, ok); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };
  const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, fog: false, ...o });
  const P = G(), full = (f, z = -5) => { const h = VH(10 - z), m = new THREE.Mesh(new THREE.PlaneGeometry(h * 16 / 9, h), flat(tex(f))); m.position.z = z; P.add(m); return m; };
  const dala = full('dala.jpg'), bet = full('bet.jpg'), etik = full('etik.jpg'), agash = full('agash.jpg'), bgs = [dala, bet, etik, agash];
  const qys = new THREE.Mesh(new THREE.PlaneGeometry(894 / 1403, 1), flat(tex('qys.png'), { transparent: true, depthWrite: false })); qys.material.color = new THREE.Color(); P.add(qys);
  const shade = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(40,80,92,.55)'); g.addColorStop(1, 'rgba(40,80,92,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flat(new THREE.CanvasTexture(c), { transparent: true, depthWrite: false })); P.add(m); return m; })();
  const texReady = Promise.all(waits);
  // қар: екі қабат, орны тек уақытқа байланысты
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const flk = [[420, .055, 1.5], [90, .13, 6]].map(([n, size, z]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size, transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: .9 })); m.frustumCulled = false; m.renderOrder = 9; P.add(m); return { m, n, z }; });
  const snowfall = (T, drift, amt) => flk.forEach(({ m, n, z }, L) => { const a = m.geometry.attributes.position, w = VH(10 - z) * 1.9, h = VH(10 - z) * 1.15; for (let i = 0; i < n; i++) { const sp = .5 + h1(i + 9), x = (h1(i) * w + drift * sp * (L ? 1.5 : 1) + Math.sin(T * 1.3 + i) * .12) % w, y = (h1(i + 3.3) * h - T * (.45 + .5 * h1(i + 5)) * (L ? 1.2 : 1)) % h; a.setXYZ(i, x - w / 2, (y + h) % h - h / 2, z + h1(i + 7) * .8); } a.needsUpdate = true; m.material.opacity = amt; });
  // сұрақ белгісі, сақалымен
  const Q = G(P), qm = word('?', 2.6, M.teal, Q, .7)[0], beard = G(Q, .05, .98, .55); [[0, 0, 0, .42], [-.38, .12, -.05, .3], [.38, .12, -.05, .3], [-.2, -.34, 0, .33], [.2, -.34, 0, .33], [0, -.68, 0, .28], [0, -.95, 0, .17]].forEach(a => mesh(ball, M.snow, beard, ...a));
  const cape = G(Q, 0, .02, 0); [[-.62, .05, 0, .42], [.62, .05, 0, .42], [0, -.05, -.1, .6], [-.35, -.1, .25, .4], [.35, -.1, .25, .4]].forEach(a => mesh(ball, M.snow, cape, ...a));
  // қар кесегі, қырау түйіршіктері, жүрек
  const puff = G(P); [[0, 0, 0, .34], [-.3, -.06, 0, .24], [.3, -.06, 0, .25], [.05, .24, 0, .22]].forEach(a => mesh(ball, M.snow, puff, ...a));
  const ice = new THREE.MeshPhysicalMaterial({ color: '#e8fbff', roughness: .15, emissive: '#9fd6e2', emissiveIntensity: .35 }), cry = [...Array(16)].map((_, i) => mesh(new THREE.OctahedronGeometry(.1 + h1(i) * .08), ice, P)), chip = [...Array(34)].map((_, i) => mesh(new THREE.IcosahedronGeometry(.05 + h1(i + 40) * .09, 1), ice, P));
  const hs = new THREE.Shape(); hs.moveTo(0, -.5); hs.bezierCurveTo(-.9, .1, -.5, .75, 0, .35); hs.bezierCurveTo(.5, .75, .9, .1, 0, -.5); const life = mesh(new THREE.ExtrudeGeometry(hs, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }), M.peach, P);
  // жапырақ
  const leafM = mat('#e39a3f', { roughness: .55, side: THREE.DoubleSide }), leaf = G(P), lb = G(leaf); { const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-1.05, -.45, -.85, .5, 0, 1.15); s.bezierCurveTo(.85, .5, 1.05, -.45, 0, -1); mesh(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 5, curveSegments: 24 }), leafM, lb, 0, 0, -.06); const v = mesh(new THREE.CylinderGeometry(.035, .05, 2.5, 10), M.wood, lb, 0, -.2, .1); v.scale.z = .6; }
  const lf = face(lb, .12, .22, .95), aL = arm(lb, leafM, -1, .9, .075), aR = arm(lb, leafM, 1, .9, .075);
  const T3 = [Q, puff, ...cry, ...chip, life, leaf];
  P.traverse(o => { if (o.isMesh && !bgs.includes(o)) o.receiveShadow = false; });

  // мәтін: өлең жолдары дауыспен бірге сөзбе-сөз шығады
  const $ = id => document.getElementById(id), LN = [
    ['p1', 8.0, 11.1, 'Ақ|8|киімді,|8.24|денелі,|9.16|<b>ақ|10.08|сақалды,</b>|10.32'], ['p2', 11.28, 14.3, 'Соқыр,|11.28|мылқау,|12.08|танымас|12.92|тірі|13.4|жанды.|13.64'],
    ['p3', 14.56, 17.26, 'Үсті-басы|14.56|ақ|15.28|қырау,|15.56|түсі|16.16|суық,|16.56'], ['p4', 17.32, 19.85, 'Басқан|17.32|жері|17.76|<b>сықырлап,</b>|18.08|келіп|18.84|қалды.|19.16']];
  const br = { p1: [1, 2], p2: [1], p3: [2], p4: [] };
  LN.forEach(([id, , , s]) => { const a = s.replace(/<\/?b>/g, '').split('|'), hot = s.split('|'); let on = false, h = ''; for (let i = 0; i < a.length; i += 2) { if (hot[i].includes('<b>')) on = true; h += `<span data-v="${a[i + 1]}" class="${on ? 'hot' : ''}">${a[i]}</span>${br[id].includes(i / 2) ? '<br>' : ' '}`; if (hot[i].includes('</b>')) on = false; } $(id).innerHTML = h; });
  const show = (el, k, dy = 14) => { el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * dy}px)`; }, vis = (id, v) => { $(id).style.display = v ? '' : 'none'; };
  const e = E, cuts = { s2: e(4.6) - .2, s3: e(7.95) - .3, s4: e(11.2) - .15, s5: e(14.45) - .12, s6: e(17.3) - .1, s7: e(20.1) - .35, A: e(30.9) - .25, B: e(37.5) - .35, C: e(44.95) - .2, s8: e(50.2) - .35, end: e(63.4) + .25 };
  const pose = (h, x, feet, k = 0) => { qys.visible = shade.visible = true; qys.scale.set(h, h, 1); qys.position.set(x, feet + h / 2, 0); qys.material.color.setRGB(1 - k * .52, 1 - k * .36, 1 - k * .32); shade.position.set(x, feet + h * .02, -.05); shade.scale.set(h * .85, h * .14, 1); };

  api.render = T => {
    const w3 = T >= cuts.A && T < cuts.B ? 'A' : T >= cuts.B && T < cuts.C ? 'B' : T >= cuts.C && T < cuts.s8 ? 'C' : '';
    P.visible = !w3; S.userData.floor.visible = !!w3; sun.position.set(-7, 12, 9);
    vis('film', !w3 && T < cuts.end); vis('end', T >= cuts.end); cap.style.display = w3 ? '' : 'none';
    let white = 0;
    if (w3) scene3d(T - { A: e(33) - 33, B: e(40) - 40, C: e(47) - 47 }[w3], w3);
    else {
      A.visible = B.visible = C.visible = false; bgs.forEach(b => b.visible = false); qys.visible = shade.visible = false; T3.forEach(o => o.visible = false);
      cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0); ['abai', 'p1', 'p2', 'p3', 'p4', 'l1', 'l2', 'l3', 'l4', 'quiz'].forEach(i => vis(i, false));
      const pan = (b, z, x, y) => { b.visible = true; b.scale.setScalar(z); b.position.x = x; b.position.y = y; };
      const line = id => { vis(id, true); $(id).querySelectorAll('span').forEach(s => show(s, out(seg(T, e(+s.dataset.v) - .06, .38)))); };
      let drift = T * .5, amt = .85;
      if (T < cuts.s2) {
        const u = T / cuts.s2; pan(dala, 1.04 + u * .05, -.1 - u * .2, 0);
        Q.visible = true; const up = pop(T, .1, .7), hop = seg(T, e(2.84), 1.5), j = Math.abs(Math.sin(hop * Math.PI * 3)); Q.position.set(1.7 - hop * 2.2, -2.05 + j * .35 - (1 - Math.min(1, up)) * 2.2, 1); Q.scale.setScalar(.92); Q.rotation.set(0, -.3 + Math.sin(T * 1.7) * .2, Math.sin(hop * Math.PI * 3) * .1);
        beard.scale.setScalar(.82 * pop(T, e(.26), .5)); cape.scale.setScalar(pop(T, e(2.04), .5));
      } else if (T < cuts.s3) {
        const u = (T - cuts.s2) / (cuts.s3 - cuts.s2); pan(dala, 1.12 + u * .1, -.35, .1); drift = T * .5 + u * u * 9; amt = .95; const k = io(u); pose(mix(1.5, 3.3, k), 1.9, mix(-.35, -1.0, k), mix(1, .75, k)); qys.material.opacity = mix(.0, .9, io(seg(u, .05, .5)));
        vis('abai', true); show($('abai'), out(seg(T, e(4.72), .5)) * (1 - seg(T, cuts.s3 - .25, .2)));
      } else if (T < cuts.s4) {
        const c = io(seg(T, e(8.95), .75)), d = io(seg(T, e(9.98), .7)), z = 1 + (T - cuts.s3) * .012; pan(dala, 1.2 + c * -.06 + d * .1, -.5, .15); drift = T * .5 + 9; qys.material.opacity = 1;
        const h = mix(mix(9.2, 5.3, c), 9.6, d) * z; pose(h, 2.35, mix(mix(-4.6, -2.65, c), -6.3, d), 0); line('p1');
      } else if (T < cuts.s5) { const u = T - cuts.s4; pan(bet, 1.03 + u * .022, -.1 - u * .05, -u * .02); drift = T * 1.6; line('p2'); }
      else if (T < cuts.s6) { const u = T - cuts.s5; pan(bet, 1.32 + u * .03, -1.35 - u * .02, 1.15 + u * .06); drift = T * 1.6; line('p3'); white = seg(T, e(15.3), 1.8) * .95; }
      else if (T < cuts.s7) {
        const hit = e(18.12), a = seg(T, cuts.s6, hit - cuts.s6), post = T - hit, sh = post > 0 ? Math.exp(-post * 6) : 0; pan(etik, mix(1.6, 1.16, a * a) + (post > 0 ? post * .012 : 0), Math.sin(T * 71) * sh * .16, mix(-2.4, .3, a * a) + Math.sin(T * 93) * sh * .2); drift = T * .8; line('p4');
        chip.forEach((o, i) => { const q = post / (.7 + h1(i) * .7); o.visible = post > 0 && q < 1; const an = (h1(i + 1) - .5) * 2.6; o.position.set(.35 + Math.sin(an) * (1.3 + h1(i + 2) * 3) * q * 1.3, -1.75 + (3.1 + h1(i + 3) * 2.4) * q - 5.2 * q * q, 1 + h1(i + 4) * 2); o.rotation.set(T * 6 + i, T * 5, 0); });
      } else if (T < cuts.A) {
        const u = T - cuts.s7, br2 = seg(T, e(29.4), .5), bre = br2 ? Math.sin((T - e(29.4)) * 3.2) * .012 : 0; pan(dala, 1.1 + u * .006, .15, .05); drift = T * .5 + 9; pose(4.9 * (1 + u * .003), 0, -2.6); qys.scale.y *= 1 + bre; qys.scale.x *= 1 - bre * .5;
        const fly = (a, b) => io(seg(T, a, b - a)); { const q = fly(e(21.84), e(22.35)); puff.visible = T > e(21.2) && q < 1; puff.scale.setScalar(Math.max(.001, pop(T, e(21.24), .45) * (1.25 - q * .9))); puff.position.set(mix(-3.1, -.75, q), mix(1.15, -.1, q) + Math.sin(q * Math.PI) * .5, 1); }
        cry.forEach((o, i) => { const q = fly(e(23.2) + i * .02, e(23.95) + i * .03); o.visible = T > e(22.9) && q < 1; const an = i / 16 * 6.283; o.position.set(mix(3.05 + Math.cos(an) * .5, (h1(i) - .5) * .5, q), mix(1.2 + Math.sin(an) * .42, 1.0 - h1(i + 2) * .6, q), 1); o.scale.setScalar(pop(T, e(22.92) + i * .012, .35) * (1 - q * .5)); o.rotation.set(T * 2 + i, T * 1.5, 0); });
        chip.forEach((o, i) => { let on = false, q = 0; [25.2, 26.2].forEach((v, k) => { const z = (T - e(v)) / .8; if (z > 0 && z < 1 && i % 2 === k) { on = true; q = z; } }); o.visible = on; const s = i % 2 ? 1 : -1; o.position.set(s * .42 + (h1(i) - .5) * 2.2 * q, -2.5 + 2.4 * h1(i + 1) * q - 1.9 * q * q, 1); o.scale.setScalar(.65); o.rotation.set(T * 5 + i, i, 0); });
        [['l1', 21.24], ['l2', 22.92], ['l3', 24.68], ['l4', 28.4]].forEach(([i, v]) => { vis(i, true); show($(i), out(seg(T, e(v) - .05, .4))); const m = $(i).querySelector('b'), w = { l1: 21.84, l2: 23.28, l3: 25.68, l4: 29.44 }[i]; m.style.opacity = out(seg(T, e(w) - .05, .35)); });
        life.visible = br2 > 0; const beat = 1 + Math.pow(Math.max(0, Math.sin((T - e(29.4)) * 6)), 4) * .18; life.position.set(0, .15, 1); life.scale.setScalar(.62 * pop(T, e(29.4), .5) * beat); life.rotation.y = Math.sin(T * 1.5) * .3;
      } else if (T < cuts.end) {
        const u = T - cuts.s8; pan(agash, 1.03 + u * .0022, .1, 0); amt = 0; leaf.visible = true;
        const one = e(51.5), two = e(54.15), ans = e(59.04), f = seg(T, e(52.5), 1.5), sw = Math.sin(f * 9) * (1 - f) * .7; let k = pop(T, cuts.s8 + .1, .5), wave = 0;
        if (T < two) { leaf.position.set(mix(-.55, .25, f) + sw, mix(.15, -2.15, io(f)), 1.2); lb.rotation.set(-1.15 * io(f), sw * 1.2, .5 + sw); leaf.scale.setScalar(.42 * k); }
        else { const g = out(seg(T, two, .6)); wave = out(seg(T, e(55.3), .5)); leaf.position.set(mix(.25, -.72, g), mix(-2.15, -1.05, g) + Math.sin(T * 2.4) * .07, 1.2); lb.rotation.set(mix(-1.15, 0, g), mix(0, -.3, g), Math.sin(T * 2.2) * .1); leaf.scale.setScalar(mix(.42, .66, g) * (1 + (T > ans ? Math.abs(Math.sin((T - ans) * 5)) * .08 * (1 - seg(T, ans, 2)) : 0))); }
        lf(T, two + .4, T > ans ? .5 : 0); const wv = Math.sin(T * 8); aL(-.62, .0, .1, .75 + wv * .4, .6, wave); aR(.62, 0, .1, -.35, -.5, wave);
        vis('quiz', true); show($('qh'), out(seg(T, e(50.2), .45))); show($('c1'), out(seg(T, one, .45))); show($('c2'), out(seg(T, two, .45)));
        const th = e(58.6) - 3.2 + .15; const left = 3 - (T - th); $('ring').style.opacity = T > th && left > 0 ? 1 : 0; $('rn').textContent = Math.max(1, Math.ceil(left)); $('rc').style.strokeDashoffset = 283 * (1 - cl(left / 3));
        const a = seg(T, ans, .35); $('c1').style.opacity = Math.min($('c1').style.opacity, 1 - a * .55); $('c2').className = 'card' + (T > ans ? ' ok' : ''); $('tick').style.opacity = a; $('tick').style.transform = `scale(${pop(T, ans, .45)})`; $('hw').style.color = T > e(61.4) ? '#ffd9b8' : ''; show($('why'), out(seg(T, e(61.44), .45)));
      } else { const u = T - cuts.end; pan(dala, 1.15 + u * .012, -.3, 0); $('end').style.opacity = 1; const q = out(seg(u, .05, .6)); show($('elogo'), q); show($('eurl'), out(seg(u, .4, .6))); show($('etag'), out(seg(u, .7, .6))); }
      snowfall(T, drift, amt); flk.forEach(f => f.m.visible = amt > 0);
    }
    $('frost').style.opacity = white; $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .5, .45), ...Object.values(cuts).map(c => 0));
    R.render(S, cam);
  };
  Promise.all([texReady, document.fonts.load('700 50px Onest', 'Қарқұңі'), document.fonts.load('500 50px Onest', 'Қарқұңі')]).then(() => api.ready = true);
});
