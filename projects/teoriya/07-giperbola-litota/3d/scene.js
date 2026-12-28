// «Гипербола мен литота» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, RoundedBoxGeometry, R, S, cam, M, mat, mesh, G, ball, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, kid, capt, quiz, poem, line, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
fontReady.then(() => {
  // ---------- суретті сахналар ----------
  const kut = pic('kut.jpg'), tai = pic('tai.jpg'), shan = pic('shan.jpg'), ayan = pic('ayan.jpg'), qadam = pic('qadam.jpg'), bgs = [kut, tai, shan, ayan, qadam]; shan.material.transparent = true; shan.position.z = -4.98; shan.renderOrder = -1;
  // сағат
  const cg = G(P), disc = (r, h, m, z) => { const o = mesh(new THREE.CylinderGeometry(r, r, h, 64), m, cg, 0, 0, z); o.rotation.x = Math.PI / 2; return o; }; disc(1, .3, M.teal, 0); disc(.86, .06, M.cream, .15); mesh(new THREE.TorusGeometry(.95, .08, 14, 72), M.brass, cg, 0, 0, .14);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, o = mesh(new RoundedBoxGeometry(i % 3 ? .04 : .07, i % 3 ? .09 : .16, .05, 3, .015), M.ink, cg, Math.sin(a) * .7, Math.cos(a) * .7, .2); o.rotation.z = -a; } const hand = (l, r, m, z) => { const g = G(cg, 0, 0, z); mesh(new RoundedBoxGeometry(r, l, .05, 3, .02), m, g, 0, l / 2 - .08, 0); return g; }, hh = hand(.5, .1, M.ink, .24), mh = hand(.72, .07, M.peach, .29); mesh(ball, M.brass, cg, 0, 0, .32, .08);
  // алақан мен кішкентай бала
  const pg = G(P), skin = mat('#eeb48e'), pal = G(pg); mesh(ball, skin, pal, 0, 0, 0, [.95, .26, .62]); [[-.62, .5], [-.22, .62], [.2, .62], [.6, .5]].forEach(([x, z], i) => { const f = mesh(new THREE.CapsuleGeometry(.16, .42, 10, 24), skin, pal, x, .16, z); f.rotation.x = .5; f.rotation.z = -x * .25; }); const th = mesh(new THREE.CapsuleGeometry(.17, .42, 10, 24), skin, pal, .95, .2, .05); th.rotation.z = -.7; const wr = mesh(new THREE.CapsuleGeometry(.36, .9, 12, 28), skin, pal, 0, -.62, -.3); wr.rotation.x = -.25; const cf = mesh(new THREE.CylinderGeometry(.46, .52, .7, 36), M.teal, pal, 0, -1.25, -.2);
  const pk = kid(pg, mat('#8d8a63'), .85), gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама ----------
  const A = G(), mid = kid(A, M.peach, .9, 'taq'), side = [[-3.3, -.2, M.sea], [-1.9, -1.4, M.teal, 'taq'], [1.9, -1.4, M.leaf], [3.3, -.2, M.teal, 'taq']].map(([x, z, m, t]) => { const k = kid(A, m, .9, t); k.x = x; k.g.position.set(x, 0, z); return k; });
  const HW = G(A, 0, .1, 3.0), hl = word('ГИПЕРБОЛА', .74, M.teal, HW), LW = G(A, -.9, .1, 3.0), ll = word('ЛИТОТА', .74, M.peach, LW);
  // ---------- U: ереже ----------
  const U = G(), ur = [['ҮЛКЕЙТСЕ', 'ГИПЕРБОЛА', M.peach], ['КІШІРЕЙТСЕ', 'ЛИТОТА', M.sea]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 5.2, .38, 1.12), r = plank(g, b, m, 5.2, .39, 1.12); l.position.x = -2.68; r.position.x = 2.68; return { l, r }; });

  const V = poem(w, [[['Бір', 'бір', 2], ['төбенің', 'төбенің'], ['тозаңын', 'тозаңын', 1, 1]], [['Бір', 'бір', 3], ['төбеге', 'төбеге'], ['қосады.', 'қосады', 1, 1]]]);
  const c = { A: w('бір') - .35, a2: w('ал') - .25, s2: w('қобыланды') - .4, s2q: w('бір', 2) - .3, s2a: w('ат') - .25, s2b: w('жырау') - .2, s2c: w('бұл') - .15, s3: w('сайын') - .4, s3a: w('аян') - .25, s3b: w('бала') - .25, s3c: w('жазушы') - .2, s3d: w('бұл', 2) - .15, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.s2 ? 'A' : T < c.U ? '' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); shan.material.opacity = 1; [cg, pg, ...gl].forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = '';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const g2 = T >= c.a2, tb = w('үлкейтіп') - .1, ts = w('кішірейтіп') - .1, t1 = w('гипербола') - .1, t2 = w('литота') - .1, q1 = w('қазақшасы') - .1, q2 = w('қазақшасы', 2) - .1;
      const up = io(seg(T, tb, .7)) * (1 - io(seg(T, c.a2 - .1, .5))), dn = io(seg(T, ts, .7)), mv = io(seg(T, t2 - .1, .5)), wob = 1 + Math.sin(seg(T, tb + .5, .5) * Math.PI) * .05;
      const s = (mix(1, 1.95, up) * wob) * mix(1, .3, dn); kx(mid.g, s * pop(T, c.A + .1)); mid.g.position.set(mv * 2.35, Math.sin(mv * Math.PI) * 1.0 + mv * .02, mix(mix(0, -.6, up), 3.1, mv)); mid.f(T, c.A - 1, 0); mid.arms(T, Math.max(up * .85, mv * (.6 + Math.sin(T * 7) * .15)));
      side.forEach((k, i) => { kx(k.g, .95 * pop(T, c.A + .15 + i * .06)); k.f(T, c.A - 1, 0); k.arms(T, up * (.35 + Math.sin(T * 6 + i) * .08)); k.hd.rotation.y = -Math.sign(k.x) * (up * .5 + dn * .4); k.hd.rotation.x = -up * .3 + dn * .18; });
      HW.visible = T > t1 && !g2; drop(hl, T, t1, .04); LW.visible = T > t2; drop(ll, T, t2, .05);
      if (!g2) { if (T < t1) capt(T, 'Тым <b>үлкейтіп</b> суреттеу', w('нәрсені') - .1); else if (T > q1) capt(T, 'Гипербола – <b>әсірелеу</b>', q1); } else { if (T < t2) capt(T, 'Тым <b>кішірейтіп</b> суреттеу', c.a2 + .15); else if (T > q2) capt(T, 'Литота – <b>кішірейту</b>', q2); }
      const far = up; cz = mix(13.2, 16.5, far); cy = mix(3.2, 3.8, far); ly = mix(2.1, 3.1, far); cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'U') {
      [[w('үлкейтсе'), w('гипербола', 3)], [w('кішірейтсе'), w('литота', 3)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 13.4; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; capt(T, 'Есіңде сақта', c.U + .15);
    } else if (T < c.A) {
      const a = w('жүз') - .2, no = w('жоқ') - .1; pan(kut, 1.04 + T * .004, 0, 0); if (T < w('шынымен') - .1) say(T, 'Сені <b>жүз жыл</b> күттім', w('сені') - .05, 660); else if (T < no) say(T, 'Шынымен<br><b>жүз жыл</b> өтті ме?', w('шынымен'), 716); else say(T, 'Жоқ, <b>асырып</b><br>айттық', no, 716);
      cg.visible = T > a; cg.position.set(2.55, -1.25 + Math.sin(T * 1.6) * .04, .5); kx(cg, 1.12 * pop(T, a)); cg.rotation.set(.05, -.28 + Math.sin(T * .8) * .06, 0); const r = Math.min(T, no) - a, sp = r > 0 ? r * r * 1.9 : 0, sl = T > no ? out(seg(T, no, .8)) * 3 : 0; mh.rotation.z = -(sp + sl) * 1.6; hh.rotation.z = -(sp + sl) * 1.6 / 12 - 1;
    } else if (T < c.s3) {
      const u = T - c.s2, k = io(seg(T, w('қосады') - .75, 1.1)); pan(tai, 1.04 + u * .003, 0, 0); pan(shan, 1.04 + u * .003, 0, 0); shan.visible = k > 0; shan.material.opacity = k;
      if (T < c.s2q) name(T, T < w('тайбурылдың') - .15 ? '«Қобыланды батыр»' : '«Қобыланды батыр»<small>Тайбурылдың шабысы</small>', c.s2 + .3); else if (T < c.s2a) line(T, V); else if (T < c.s2b) say(T, 'Ат мұндай шаң<br><b>көтере ала ма?</b>', c.s2a); else if (T < c.s2c) say(T, 'Жүйріктігін<br><b>әсірелеп</b> тұр', c.s2b); else say(T, 'Бұл – <b>гипербола</b>', c.s2c);
    } else if (T < c.U) {
      const u = T - c.s3; $('film').className = 'night'; pan(ayan, 1.04 + u * .004, 0, 0);
      if (T < c.s3a) name(T, 'Сайын Мұратбеков<small>«Жусан иісі»</small>', c.s3 + .3); else if (T < c.s3b) say(T, 'Аян <b>«бір уыс боп<br>бүрісіп»</b> жылайды', c.s3a); else if (T < c.s3c) say(T, 'Бала <b>бір уысқа</b><br>сыя ма?', c.s3b); else if (T < c.s3d) say(T, 'Жалғыздығын<br><b>кішірейту</b> арқылы сездіреді', c.s3c); else say(T, 'Бұл – <b>литота</b>', c.s3d);
      const a = w('уысқа') - .3, no = w('жоқ', 3) - .05, sm = w('кішірейту', 2) - .1, big = io(seg(T, no, .4)) * (1 - io(seg(T, sm, .6))); pg.visible = T > a; pg.position.set(-2.45, -1.75 + Math.sin(T * 1.5) * .04 - big * .12, .4); kx(pg, 1.0 * pop(T, a)); pg.rotation.set(.22, .18, 0); pk.g.position.set(0, .22, .1); kx(pk.g, mix(.36, .74, big) * pop(T, a + .15)); pk.f(T, a - 1, 0); pk.arms(T, 0); pk.g.rotation.z = Math.sin(T * 2) * .02;
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(qadam, 1.03 + (T - c.q) * .002, 0, 0); gl.forEach((q, i) => { q.position.set(-1.1 + Math.cos(i * .7) * .9, .6 + Math.sin(i * .7) * .7, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 2, 'Көз жасы көл болды', 'Үйіміз екі қадам жерде', 'Жолды әдейі қысқартты', w('жолды') - .1);
    } else { const u = T - c.end; pan(shan, 1.06 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
