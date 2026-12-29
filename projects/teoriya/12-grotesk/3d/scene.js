// «Гротеск» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, R, S, cam, M, mat, mesh, G, ball, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, kid, capt, quiz, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
// басы сағат: шындық (адам) пен қиялдың (тірі зат) қосындысы
const watch = p => {
  const g = G(p), rim = mat('#e58a5a', { roughness: .45 }); mesh(new THREE.CylinderGeometry(.92, .92, .42, 56), rim, g).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(.78, .78, .46, 56), M.cream, g).rotation.x = Math.PI / 2;
  [-1, 1].forEach(k => mesh(ball, rim, g, k * .58, .92, 0, [.3, .24, .24])); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(ball, M.ink, g, Math.cos(a) * .66, Math.sin(a) * .66, .23, i % 3 ? .03 : .055); }
  [-1, 1].forEach(k => { mesh(ball, M.ink, g, k * .27, .16, .25, [.085, .12, .05]); mesh(ball, M.snow, g, k * .27 - .03, .2, .3, .028); }); const mo = mesh(new THREE.TorusGeometry(.22, .04, 12, 32, Math.PI), M.ink, g, 0, -.18, .25); mo.rotation.z = Math.PI;
  return g;
};
fontReady.then(() => {
  // ---------- суретті сахналар ----------
  const ay = pic('ayna.jpg'), mu = pic('muryn.jpg'), zh = pic('zhandik.jpg'), q1 = pic('qazan1.jpg'), q2 = pic('qazan2.jpg'), ba = pic('bastyq.jpg'), bgs = [ay, mu, zh, q1, q2, ba]; q2.material.transparent = true; q2.position.z = -4.98; q2.renderOrder = -1;
  const gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама ----------
  const A = G(), K1 = kid(A, M.teal, 1), K2 = kid(A, M.teal, 1), wt = watch(A), pS = plank(A, 'ШЫНДЫҚ', M.teal, 4.2, .42, 1.0), pQ = plank(A, 'ҚИЯЛ', M.peach, 3.2, .42, 1.0), W1 = G(A, 0, .1, 3.0), l1 = word('ГРОТЕСК', .82, mat('#c2502a', { roughness: .55 }), W1);
  K2.hd.children.forEach(o => o.visible = false); const w2 = watch(K2.hd); w2.position.y = .12; w2.scale.setScalar(.92);
  // ---------- N, U ----------
  const N = G(), n1 = plank(N, 'ГИПЕРБОЛА', M.sea, 5.9, .45, 1.25), n2 = plank(N, 'ГРОТЕСК', M.peach, 5.0, .45, 1.25);
  const U = G(), ur = [['ТЕК АСЫРСА', 'ГИПЕРБОЛА', M.sea], ['ОҒАШ ҚИЯЛ', 'ГРОТЕСК', M.peach]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 5.7, .39, 1.12), r = plank(g, b, m, 5.3, .39, 1.12); l.position.x = -2.85; r.position.x = 2.85; return { l, r }; });

  const c = { b: w('ал') - .2, g: w('бұл') - .2, g2: w('мұрын', 2) - .2, g3: w('күлкілі') - .15, A: w('шындық') - .35, z: w('жазушыға') - .35, z2: w('шенқұмарлықты') - .15, f: w('тағы') - .35, f1: w('франц') - .15, f2: w('грегор') - .2, N: w('гиперболамен') - .35, h: w('бір', 3) - .2, h1: w('гипербола') - .15, h2: w('аштықтан') - .2, h3: w('гротеск', 2) - .15, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.z ? 'A' : T < c.N ? '' : T < c.h ? 'N' : T < c.U ? '' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, N, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); q2.material.opacity = 1; gl.forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = 'card2';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const tq = w('қиялды') - .15, tm = w('араластырып') - .1, t0 = w('гротеск') - .1, k = io(seg(T, tm, .7)), up = io(seg(T, t0 - .35, .5)), one = k < 1, x = mix(2.9, 0, k);
      K1.g.visible = one; kx(K1.g, 1.15 * pop(T, c.A + .05)); K1.g.position.set(-x, 0, 0); K1.f(T, c.A + .1); K1.arms(T, .1 + Math.sin(T * 3) * .1);
      wt.visible = one && T > tq; kx(wt, 1.1 * pop(T, tq)); wt.position.set(x, mix(2.0 + Math.sin(T * 2.4) * .15, 2.95, k), mix(0, 1.0, k)); wt.rotation.z = Math.sin(T * 5) * .08;
      K2.g.visible = !one; kx(K2.g, 1.15 * (1 + Math.sin(seg(T, tm + .7, .45) * Math.PI) * .12)); K2.g.position.set(0, up * .75, 0); K2.arms(T, .55 + Math.sin(T * 6) * .3); w2.rotation.z = Math.sin(T * 5) * .1; K2.g.rotation.y = Math.sin(T * 1.2) * .25;
      pS.visible = T < tm + .35; kx(pS, pop(T, w('шындық') - .1) * (1 - seg(T, tm, .35))); pS.position.set(-2.9, 4.55, 0); pQ.visible = T > tq && T < tm + .35; kx(pQ, pop(T, tq) * (1 - seg(T, tm, .35))); pQ.position.set(2.9, 4.55, 0);
      W1.visible = T > t0; drop(l1, T, t0, .05); if (T > w('өмірді') - .1 && T < t0) capt(T, 'Адам <b>сенбестей</b> оғаш', w('сенбестей') - .15);
      cz = 14.4; cy = 3.4; ly = 2.65; cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'N') {
      const k = io(seg(T, w('шатастырма') - .1, .6)), y = Math.sin(T * 1.7) * .04; kx(n1, pop(T, c.N + .08)); kx(n2, pop(T, c.N + .2)); n1.position.set(mix(-1.5, -3.2, k), 3.0 + y, 0); n2.position.set(mix(1.5, 3.2, k), mix(2.5, 3.0, k) - y, mix(-.9, 0, k)); n1.rotation.z = (1 - k) * .12; n2.rotation.z = (1 - k) * -.12;
      capt(T, '<b>Шатастырма</b>', w('шатастырма') - .1); cz = 14; cy = 3; ly = 2.5;
    } else if (w3 === 'U') {
      [[w('тек', 2), w('гипербола', 2)], [w('оғаш', 3), w('гротеск', 3)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 14; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; capt(T, 'Есіңде сақта', c.U + .15);
    } else if (T < c.b) { pan(ay, 1.03 + T * .006, 0, 0); say(T, 'Мұрның <b>жоқ!</b>', w('мұрның') - .1, 60);
    } else if (T < c.A) {
      pan(mu, 1.03 + (T - c.b) * .003, 0, 0); if (T < c.g) say(T, 'Ол <b>көшеде жүр</b>', w('көшеде') - .15, 60); else if (T < c.g2) name(T, 'Николай Гоголь<small>«Мұрын»</small>', w('николай') - .1, 60); else if (T < c.g3) say(T, 'Иесінен <b>жоғары шен</b><br>алып, оны танымайды', w('иесінен') - .1, 60); else say(T, 'Күлкілі әрі <b>оғаш</b>', c.g3, 60);
    } else if (T < c.f) {
      pan(mu, 1.08 + (T - c.z) * .004, 0, 0); if (T < c.z2) say(T, '<b>Не үшін</b> керек?', w('не') - .15, 60); else say(T, 'Шенқұмарлықты<br><b>әжуалау</b> үшін', c.z2, 60);
    } else if (T < c.N) {
      pan(zh, 1.03 + (T - c.f) * .004, 0, 0); if (T < c.f1) say(T, 'Тағы бір <b>мысал</b>', c.f + .2, 60); else if (T < c.f2) name(T, 'Франц Кафка<small>«Құбылу»</small>', c.f1, 60); else if (T < w('үлкен') - .15) say(T, 'Грегор Замза<br><b>оянса</b>…', w('грегор') - .05, 60); else say(T, 'Үлкен <b>жәндікке</b><br>айналыпты', w('үлкен') - .1, 60);
    } else if (T < c.U) {
      const k = io(seg(T, w('қазанға') - .3, .7)); [q1, q2].forEach(p => pan(p, 1.03 + (T - c.h) * .002, 0, 0)); q2.visible = k > 0; q2.material.opacity = k;
      if (T < c.h1) say(T, '«<b>Бір қазан ет</b><br>жеп қоям»', c.h, 60); else if (T < c.h2) say(T, 'Асырды – <b>гипербола</b>', c.h1, 60); else if (T < c.h3) say(T, '«Аузы <b>қазанға</b><br>айналды»', w('аузы') - .1, 60); else say(T, 'Адам + зат – <b>гротеск</b>', c.h3, 60);
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(ba, 1.03 + (T - c.q) * .002, 0, 0); $('film').className = ''; gl.forEach((q, i) => { q.position.set(-2.4 + Math.cos(i * .7) * 1.6, 1.0 + Math.sin(i * .7) * 1.0, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 2, 'Даусы тау жаңғыртты', 'Басы портфельге айналды', 'Шындық + қиял', w('шындық', 2) - .1);
    } else { const u = T - c.end; pan(mu, 1.04 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
