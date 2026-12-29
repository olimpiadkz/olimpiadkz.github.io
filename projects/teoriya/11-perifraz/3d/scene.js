// «Перифраз» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, R, S, cam, M, mat, mesh, G, ball, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, lion, capt, quiz, poem, line, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
fontReady.then(() => {
  // ---------- суретті сахналар ----------
  const ary = pic('arystan.jpg'), jer = pic('jer.jpg'), k1 = pic('kesene1.jpg'), k2 = pic('kesene2.jpg'), ai = pic('ai.jpg'), kok = pic('kokshe.jpg'), bgs = [ary, jer, k1, k2, ai, kok]; k2.material.transparent = true; k2.position.z = -4.98; k2.renderOrder = -1;
  const gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама — аты жазылған тақтай құлап, орнына сипаты шығады ----------
  const A = G(), L = lion(G(A)), pN = plank(A, 'АРЫСТАН', M.teal, 4.4, .44, 1.1), pD = plank(A, 'АҢ ПАТШАСЫ', M.peach, 6.1, .42, 1.1), W1 = G(A, 0, .1, 3.0), l1 = word('ПЕРИФРАЗ', .82, M.teal, W1);
  const crown = G(L.hd, -.08, .5, 0); mesh(new THREE.CylinderGeometry(.34, .32, .22, 40, 1, true), mat('#f0b43c', { roughness: .3, metalness: .5, side: THREE.DoubleSide }), crown); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, c = mesh(new THREE.ConeGeometry(.12, .3, 4), mat('#f0b43c', { roughness: .3, metalness: .5 }), crown, Math.cos(a) * .32, .22, Math.sin(a) * .32); mesh(ball, mat('#c2502a'), c, 0, .17, 0, .05); }
  // ---------- E: мақта мен газ ----------
  const E = G(), col = (x, a, b, m) => { const g = G(E, x, 0, 0), top = plank(g, a, m, 5.8, .34, 1.0), low = plank(g, b, M.teal, 3.4, .42, 1.0), o = G(g); top.position.set(0, 4.75, 0); low.position.set(0, .75, 1.2); return { top, low, o }; };
  const e1 = col(-3.1, 'АҚ АЛТЫН', 'МАҚТА', M.peach), e2 = col(3.1, 'КӨГІЛДІР ОТЫН', 'ГАЗ', M.sea);
  const stem = mat('#7a5a38'), leaf = mat('#5f8f4e'); mesh(new THREE.CylinderGeometry(.06, .09, 1.7, 14), stem, e1.o, 0, 2.05, 0);
  [[0, 3.15, .62], [-.95, 2.5, .46], [.95, 2.6, .48]].forEach(([x, y, r], j) => { const b = G(e1.o, x, y, 0); for (let i = 0; i < 7; i++) { const a = i * 2.4; mesh(ball, M.snow, b, Math.cos(a) * r * .55, Math.sin(a) * r * .5 + .08, Math.sin(i * 1.7) * r * .4, r * .62); } [-1, 0, 1].forEach(k => { const l = mesh(ball, stem, b, k * r * .55, -r * .72, .2, [r * .22, r * .5, r * .12]); l.rotation.z = -k * .7; }); if (j) { const s = mesh(new THREE.CylinderGeometry(.045, .055, 1.05, 12), stem, e1.o, x * .5, y - .62, 0); s.rotation.z = x > 0 ? -1.05 : 1.05; } });
  [-1, 1].forEach(k => { const l = mesh(ball, leaf, e1.o, k * .5, 1.65, .2, [.5, .2, .07]); l.rotation.z = k * .45; });
  mesh(new THREE.CylinderGeometry(1.15, 1.3, .3, 48), M.ink, e2.o, 0, 1.75, 0); mesh(new THREE.TorusGeometry(.85, .1, 14, 56), mat('#5b6b6c', { roughness: .35, metalness: .6 }), e2.o, 0, 1.94, 0).rotation.x = Math.PI / 2;
  const fire = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false }), fl = [...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2, g = G(e2.o, Math.cos(a) * .85, 1.98, Math.sin(a) * .85); [['#2f9fd0', .6, .24, 1.15], ['#bff0ff', .85, .12, .62]].forEach(([c, o, r, h]) => { const m = mesh(new THREE.ConeGeometry(r, h, 20), fire(c, o), g, 0, h / 2, 0); m.castShadow = m.receiveShadow = false; }); return g; });
  // ---------- N: шатастырма ----------
  const N = G(), n1 = plank(N, 'МЕТАФОРА', M.peach, 5.5, .45, 1.25), n2 = plank(N, 'ПЕРИФРАЗ', M.teal, 5.5, .45, 1.25);
  // ---------- U: ереже ----------
  const U = G(), ur = [['АТЫ ҚАТАР', 'МЕТАФОРА', M.peach], ['АТЫНЫҢ ОРНЫНА', 'ПЕРИФРАЗ', M.sea]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 6.4, .335, 1.12), r = plank(g, b, m, 4.8, .4, 1.12); l.position.x = -2.5; r.position.x = 3.25; return { l, r }; });

  const V = poem(w, [[['Түркістан –', 'түркістан', 2, 1]], [['ер', 'ер'], ['түріктің', 'түріктің']], [['бесігі', 'бесігі', 1, 1], ['ғой', 'ғой', 1, 1]]]);
  const c = { A: w('заттың') - .35, E: w('мысалы') - .35, k: w('арқаның') - .25, s: w('жүніс') - .4, s1: w('жазушы') - .2, s2: w('бұл') - .2, N: w('метафорамен') - .3, m: w('мағжан') - .4, mq: w('түркістан', 2) - .25, m1: w('мұнда') - .2, m2: w('бұл', 2) - .2, m3: w('ал') - .2, m4: w('аты', 2) - .15, m5: w('бұл', 3) - .2, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.E ? 'A' : T < c.k ? 'E' : T < c.N ? '' : T < c.m ? 'N' : T < c.U ? '' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, E, N, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); k2.material.opacity = 1; gl.forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = '';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const ta = w('атын', 2) - .1, td = w('белгісімен') - .15, tp = w('перифраз') - .1, up = io(seg(T, tp - .35, .5)), f = io(seg(T, ta + .15, .6));
      kx(L.g, 1.2 * pop(T, c.A + .05)); L.g.position.set(-.35, up * .55, 0); L.g.rotation.y = -.75 + Math.sin(T * .9) * .08; L.hd.rotation.z = Math.sin(T * 1.6) * .05; L.tl.rotation.z = Math.sin(T * 3) * .2;
      crown.visible = T > td; crown.scale.setScalar(Math.max(.001, pop(T, td, .5))); crown.position.y = .5 + (1 - io(seg(T, td, .4))) * .8;
      pN.visible = f < 1; kx(pN, pop(T, c.A + .2)); pN.position.set(f * 4.5, 4.55 - f * f * 5, .5); pN.rotation.z = -f * 1.3;
      pD.visible = T > td; kx(pD, pop(T, td)); pD.position.set(0, 4.6 + up * .35 + Math.sin(T * 1.7) * .03, .5);
      W1.visible = T > tp; drop(l1, T, tp, .05);
      if (T < td) capt(T, 'Атын <b>айтпай</b>', ta); else if (T < tp) capt(T, 'Белгісімен <b>суреттеп</b> атау', td);
      cz = 14.6; cy = 3.4; ly = 2.75; cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'E') {
      [[e1, w('ақ'), w('мақта')], [e2, w('көгілдір'), w('газ')]].forEach(([e, a, b], i) => { const y = Math.sin(T * 1.6 + i) * .03; e.top.visible = T > a - .12; kx(e.top, pop(T, a - .12, .45)); e.top.position.y = 4.75 + y; e.o.visible = T > b - .15; kx(e.o, pop(T, b - .15, .5)); e.low.visible = T > b - .05; kx(e.low, pop(T, b - .05, .45)); });
      e1.o.rotation.z = Math.sin(T * 1.5) * .03; fl.forEach((g, i) => g.scale.set(1, .85 + Math.sin(T * 11 + i * 2.1) * .13 + Math.sin(T * 17 + i) * .08, 1));
      if (T < w('ақ')) capt(T, 'Мысалы', c.E + .1);
      cz = 14.6; cy = 3.3; ly = 2.7; cx = Math.sin((T - c.E) * .3) * .5;
    } else if (w3 === 'N') {
      const k = io(seg(T, w('шатастырма') - .1, .6)), y = Math.sin(T * 1.7) * .04; kx(n1, pop(T, c.N + .08)); kx(n2, pop(T, c.N + .2)); n1.position.set(mix(-1.5, -3.1, k), 3.1 + y - (1 - k) * .1, 0); n2.position.set(mix(1.5, 3.1, k), 2.6 - y + (k) * .45 - .1, mix(-.9, 0, k)); n1.rotation.z = (1 - k) * .12; n2.rotation.z = (1 - k) * -.12;
      capt(T, '<b>Шатастырма</b>', w('шатастырма') - .1); cz = 14; cy = 3; ly = 2.5;
    } else if (w3 === 'U') {
      [[w('аты', 3), w('метафора', 2)], [w('атының'), w('перифраз', 4)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 14; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; capt(T, 'Есіңде сақта', c.U + .15);
    } else if (T < c.A) {
      // алдымен бос дала, «Арыстан!» дегенде камера арыстанға бұрылады
      const ta = w('арыстан'), k = io(seg(T, ta - .45, .9)); pan(ary, mix(1.85, 1.03 + T * .003, k), mix(-6.3, 0, k), mix(-1.2, 0, k)); if (T < ta - .1) say(T, '<b>Аң патшасы</b> кім?', w('аң') - .1, 640); else if (T < w('атын') - .15) say(T, '<b>Арыстан!</b>', ta - .05, 760); else say(T, 'Атын айтпасам да,<br><b>бірден таптың</b>', w('бірден') - .15, 740);
    } else if (T < c.s) {
      pan(kok, 1.03 + (T - c.k) * .006, 0, 0); vis('shade', true); $('shade').style.opacity = .7; const tk = w('көкшетау') - .12; if (T < tk) say(T, '«Арқаның<br><b>кербез сұлуы</b>»', w('арқаның') - .1); else say(T, '<b>Көкшетау</b>', tk);
    } else if (T < c.N) {
      const u = T - c.s; pan(jer, 1.03 + u * .004, 0, 0); $('film').className = 'night'; const tk = w('көгілдір', 2) - .15; if (T < c.s1) name(T, 'Жүніс Сахиев<small>«Дабыл»</small>', c.s + .3); else if (T < tk) say(T, '<b>Жер шары</b>', w('жер') - .1); else if (T < c.s2) say(T, '«Көгілдір<br><b>кезбешар</b>»', tk); else say(T, 'Бұл – <b>перифраз</b>', c.s2);
    } else if (T < c.U) {
      const u = T - c.m, k = io(seg(T, w('бардым') - .35, .8)); [k1, k2].forEach(p => pan(p, 1.03 + u * .002, 0, 0)); k2.visible = k > 0; k2.material.opacity = k; vis('shade', true); $('shade').style.opacity = .7;
      if (T < c.mq) name(T, 'Мағжан Жұмабаев<small>«Түркістан»</small>', c.m + .3); else if (T < c.m1) line(T, V, 92); else if (T < c.m2) say(T, 'Аты <b>қатар тұр</b>', w('аты') - .1); else if (T < c.m3) say(T, 'Бұл – <b>метафора</b>', c.m2); else if (T < c.m4) say(T, '«Ер түріктің<br><b>бесігіне</b> бардым»', w('ер', 2) - .1); else if (T < c.m5) say(T, 'Аты <b>аталмайды</b>', c.m4); else say(T, 'Бұл – <b>перифраз</b>', c.m5);
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(ai, 1.03 + (T - c.q) * .002, 0, 0); $('film').className = 'night'; gl.forEach((q, i) => { q.position.set(-2.6 + Math.cos(i * .7) * 1.6, 1.4 + Math.sin(i * .7) * 1.0, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 2, 'Ай – түннің шамы', 'Түннің шамы жарқырап тұр', 'Айдың аты аталған жоқ', w('айдың') - .1);
    } else { const u = T - c.end; pan(ary, 1.04 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
