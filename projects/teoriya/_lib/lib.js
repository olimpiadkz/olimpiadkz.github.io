// «Теория» видеоларының ортақ 3D құралдары. Әр видео тек өз сахнасын жазады.
import * as THREE from 'three';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { THREE, RoundedBoxGeometry };

export const W = 1280, H = 720, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(+(new URLSearchParams(location.search).get('s') || 1)); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; document.getElementById('c').append(R.domElement);
export const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W / H, .1, 200);
S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
export const sun = new THREE.DirectionalLight('#ffe2c4', 2.6); sun.position.set(-7, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -8, far: 45 }); S.add(sun, new THREE.HemisphereLight('#dff2f3', '#e9b48f', .75));

export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .72, sheen: .35, sheenRoughness: .6, ...o });
export const M = { snow: mat('#ffffff', { roughness: .85, emissive: '#cfe6ee', emissiveIntensity: .16 }), teal: mat('#1f6b66', { roughness: .5 }), peach: mat('#e58a5a', { roughness: .5 }), ink: mat('#18302f', { roughness: .3 }), wood: mat('#a8683f'), leaf: mat('#4f9a80'), sea: mat('#4fa3a8', { roughness: .45 }), cream: mat('#fff1e2'), cheek: mat('#f4b8a0'), brass: mat('#d9a35c', { roughness: .32, metalness: .55 }), silver: new THREE.MeshPhysicalMaterial({ color: '#eef3f5', metalness: .85, roughness: .24, envMapIntensity: 3 }), moon: mat('#ffb946', { emissive: '#f0a02c', emissiveIntensity: .3, roughness: .55 }) };
export const mesh = (g, m, p, x = 0, y = 0, z = 0, s = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
export const G = (p = S, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const ball = new THREE.SphereGeometry(1, 48, 32);
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// 3D сахнаның аспаны мен жері
export function stage(floor, stops, fog) {
  S.background = canvasTex(8, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); stops.forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.fillRect(0, 0, 8, 512); }); S.fog = new THREE.Fog(fog, 26, 62);
  const g = new THREE.PlaneGeometry(120, 90, 160, 120); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.max(0, Math.min(1, (-z - 5) / 14)); a.setY(i, d * (Math.sin(x * .16 + 1) * 1.1 + Math.sin(x * .37 + z * .2) * .5 + 1.1) + Math.sin(x * .8 + z * .5) * .03); } g.computeVertexNormals(); const m = mesh(g, mat(floor, { roughness: .95 }), S); m.castShadow = false; return m;
}

// қозғалыс
export const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), out = x => 1 - Math.pow(1 - x, 3), mix = (a, b, k) => a + (b - a) * k;
export const pop = (t, a, d = .55) => { const x = seg(t, a, d); if (!x) return 0.0001; const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const drop = (L, t, a, st = .05) => L.forEach((o, i) => { const x = seg(t, a + i * st, .5), b = x < .55 ? Math.pow(x / .55, 2) : 1; o.visible = x > 0; o.position.y = (1 - b) * 5; const q = x > .55 ? Math.sin((x - .55) / .45 * Math.PI) * .16 : 0; o.scale.set(1 + q * .5, 1 - q, 1); });

// көз, ауыз, қол: «жан біту» бөлшектері
export function face(p, y, z, s = 1) {
  const g = G(p, 0, y, z), eyes = [-1, 1].map(k => { const e = G(g, k * .3 * s, 0, 0); mesh(ball, M.ink, e, 0, 0, 0, [.095 * s, .13 * s, .07 * s]); mesh(ball, M.snow, e, -.03 * s, .045 * s, .06 * s, .03 * s); return e; });
  const mo = mesh(ball, mat('#8d3b32'), g, 0, -.3 * s, 0, .1), ck = [-1, 1].map(k => mesh(ball, M.cheek, g, k * .52 * s, -.2 * s, -.04, [.13 * s, .085 * s, .05]));
  return (t, a, talk = 0) => { const b = (t % 2.3) > 2.18 ? .12 : 1; eyes.forEach((e, i) => { const k = pop(t, a + i * .08, .4); e.scale.set(k, k * b, k); }); ck.forEach(c => c.visible = t > a + .25); const q = pop(t, a + .15, .4); mo.scale.set(.17 * s * q, (.075 + .09 * talk) * s * q, .06 * q); };
}
export function arm(p, m, side, len = 1.1, r = .13) {
  const g = G(p), n = Math.max(16, Math.round(len / r * 3)), segs = [...Array(n)].map(() => mesh(ball, m, g, 0, 0, 0, r)), hand = mesh(ball, m, g, 0, 0, 0, r * 1.75);
  return (ox, oy, oz, ang, bend, k, ez = oz) => { let x = ox, y = oy, a = ang; g.visible = k > .01; segs.forEach((s, i) => { s.position.set(x, y, mix(oz, ez, (i / n) ** 2)); x += side * Math.cos(a) * len / n * k; y += Math.sin(a) * len / n * k; a += bend / n; }); hand.position.set(x, y, ez); hand.scale.setScalar(r * 1.75 * cl(k)); };
}


export let font; export const fontReady = new Promise(r => new TTFLoader().load('/_lib/nunito900.ttf', j => { font = new Font(j); r(); }));
export const word = (txt, size, m, p, depth = .42) => { const g = G(p), L = []; let x = 0; for (const ch of txt) { if (ch === ' ') { x += size * .4; continue; } const q = new TextGeometry(ch, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: .07, bevelSize: .045, bevelSegments: 5 }); q.computeBoundingBox(); const w = q.boundingBox.max.x - q.boundingBox.min.x; q.translate(-q.boundingBox.min.x - w / 2, 0, -depth / 2); const o = G(g, x + w / 2, 0, 0); mesh(q, m, o); L.push(o); x += w + size * .1; } L.forEach(o => o.position.x -= (x - size * .1) / 2); return L; };

// суретті сахна: кадрды толық жабатын қабат
export const VH = d => 2 * d * Math.tan(16 * Math.PI / 180), waits = [], P = G();
const loader = new THREE.TextureLoader();
export const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, fog: false, ...o });
export const pic = f => { let ok; waits.push(new Promise(r => ok = r)); const x = loader.load('../assets/img/' + f, ok); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; const h = VH(15), m = new THREE.Mesh(new THREE.PlaneGeometry(h * 16 / 9, h), flat(x)); m.position.z = -5; P.add(m); m.visible = false; return m; };
// суреттің (0..1) нүктесі → қабаттың жергілікті координаты
export const at = (x, y) => [(x - .5) * VH(15) * 16 / 9, (.5 - y) * VH(15), .02];
export const pan = (b, z, x, y) => { b.visible = true; b.scale.setScalar(z); b.position.x = x; b.position.y = y; };
export const star = canvasTex(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.75)'); g.addColorStop(.35, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); for (const [w, h] of [[62, 2.6], [2.6, 62]]) { x.beginPath(); x.fillStyle = 'rgba(255,255,255,.95)'; x.moveTo(64 - w, 64); x.quadraticCurveTo(64, 64, 64, 64 - h); x.quadraticCurveTo(64, 64, 64 + w, 64); x.quadraticCurveTo(64, 64, 64, 64 + h); x.quadraticCurveTo(64, 64, 64 - w, 64); x.fill(); } });
export const soft = canvasTex(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 63); g.addColorStop(0, 'rgba(255,240,205,.9)'); g.addColorStop(.45, 'rgba(255,236,195,.35)'); g.addColorStop(1, 'rgba(255,236,195,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const glint = p => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flat(star, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.add(m); m.renderOrder = 8; m.visible = false; return m; };
export const flash = (m, t, a, s = 1, d = .9) => { const u = (t - a) / d; m.visible = u > 0 && u < 1; if (m.visible) { m.scale.setScalar(s * Math.sin(u * Math.PI) + .001); m.rotation.z = u * 1.2; } };

// уақыт: дауыс → видео, сөз бойынша іздеу
export function clock(T) {
  const E = v => T.LEAD + v + T.PAUSES.reduce((a, p) => a + (v > p[0] ? p[1] : 0), 0);
  const w = (s, k = 1) => { const q = T.WORDS.filter(x => x[0] === s)[k - 1]; if (!q) throw Error('сөз жоқ: ' + s + ' ' + k); return E(q[1] + .001); };
  return { E, w, END: T.LEAD + T.VOICE + T.PAUSES.reduce((a, p) => a + p[1], 0) + T.TAIL };
}
// мәтін
export const $ = id => document.getElementById(id), show = (el, k, dy = 14) => { el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * dy}px)`; }, vis = (id, v) => { $(id).style.display = v ? '' : 'none'; };
