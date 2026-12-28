// 3D сахналар: анықтама (S6) және теңеумен салыстыру (S7). render(t) — таза функция, t дауыстың уақыты.
import * as THREE from 'three';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 1280, H = 720, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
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
{ const g = new THREE.PlaneGeometry(120, 90, 160, 120); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.max(0, Math.min(1, (-z - 5) / 14)); a.setY(i, d * (Math.sin(x * .16 + 1) * 1.1 + Math.sin(x * .37 + z * .2) * .5 + 1.1) + Math.sin(x * .8 + z * .5) * .03); } g.computeVertexNormals(); const m = mesh(g, mat('#dfeaec', { roughness: .95 }), S); m.castShadow = false; }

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
  api.render = t => {
    A.visible = t < 37.95; B.visible = t >= 37.95 && t < 44.98; C.visible = t >= 44.98;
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
    const c = t > 39.85 && t < 44.95 ? 'Қар <b>мақтадай</b>' : t > 45 ? 'Қар жерді <b>құшақтады</b>' : ''; if (cap.dataset.c !== c) { cap.innerHTML = c; cap.dataset.c = c; } const q = out(seg(t, t > 45 ? 45.05 : 39.9, .4)); cap.style.opacity = c ? q : 0; cap.style.transform = `translate(-50%,${(1 - q) * -14}px)`;
    R.render(S, cam);
  };
  document.fonts.load('700 50px Onest', 'Қарқұңі').then(() => api.ready = true);
});
