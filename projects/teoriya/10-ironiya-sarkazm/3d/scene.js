// «Ирония мен сарказм» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, R, S, cam, M, mat, mesh, G, ball, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, capt, quiz, poem, line, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
// екі жақты бетперде: алды — жылы күлкі (мақтау), арты — қу мысқыл; тікенектері кейін шығады
const mask = p => {
  const g = G(p), f = G(g), b = G(g), ink = M.ink; b.rotation.y = Math.PI;
  mesh(ball, mat('#f2a36f', { roughness: .7 }), f, 0, 0, .1, [1.25, 1.35, .3]); mesh(ball, mat('#2f8f86', { roughness: .7 }), b, 0, 0, .1, [1.25, 1.35, .3]);
  const arc = (q, r, t, a, x, y, z, rz) => { const m = mesh(new THREE.TorusGeometry(r, t, 14, 40, a), ink, q, x, y, z); m.rotation.z = rz; return m; };
  [-1, 1].forEach(k => { arc(f, .2, .055, Math.PI, k * .46, .2, .39, 0); mesh(ball, M.cheek, f, k * .74, -.2, .3, [.18, .13, .06]); });
  arc(f, .5, .07, Math.PI * .86, 0, -.22, .39, Math.PI * 1.07);
  [-1, 1].forEach(k => { mesh(ball, M.snow, b, k * .45, .16, .36, [.22, .13, .07]); mesh(ball, ink, b, k * .45 + .08, .15, .42, [.085, .1, .05]); const br = mesh(new THREE.CapsuleGeometry(.055, .42, 8, 16), ink, b, k * .46, k > 0 ? .56 : .38, .36); br.rotation.z = Math.PI / 2 + (k > 0 ? .3 : .12); });
  arc(b, .52, .07, Math.PI * .5, .1, -.1, .39, Math.PI * 1.45);
  const sp = [...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2, s = G(g, Math.cos(a) * 1.2, Math.sin(a) * 1.3, 0); s.rotation.z = a - Math.PI / 2; const c = mesh(new THREE.ConeGeometry(.17, .62, 18), mat('#c2502a', { roughness: .6 }), s, 0, .26, 0); return s; });
  return { g, turn: k => { g.rotation.y = k * Math.PI; }, spikes: (T, t) => sp.forEach((s, i) => { const k = pop(T, t + i * .025, .4); s.visible = T > t + i * .025; s.scale.setScalar(Math.max(.001, k)); }) };
};
fontReady.then(() => {
  // ---------- суретті сахналар ----------
  const nos = pic('noser.jpg'), t1 = pic('tulki1.jpg'), t2 = pic('tulki2.jpg'), jan = pic('jantas.jpg'), syn = pic('synyp.jpg'), bgs = [nos, t1, t2, jan, syn]; t2.material.transparent = true; t2.position.z = -4.98; t2.renderOrder = -1;
  const gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама ----------
  const A = G(), mA = mask(A), pM = plank(A, 'МАҚТАУ', M.peach, 3.7, .42, .98), pS = plank(A, 'МЫСҚЫЛ', M.teal, 3.9, .42, .98), W1 = G(A, 0, .1, 3.0), l1 = word('ИРОНИЯ', .82, M.teal, W1), W2 = G(A, 0, .1, 3.0), l2 = word('САРКАЗМ', .82, mat('#c2502a', { roughness: .55 }), W2);
  // ---------- U: ереже ----------
  const U = G(), ur = [['СЫРТЫ МАҚТАУ', 'ИРОНИЯ', M.sea], ['АЩЫ ТІЛ', 'САРКАЗМ', M.peach]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 6.4, .38, 1.12), r = plank(g, b, m, 4.6, .4, 1.12); l.position.x = -2.45; r.position.x = 3.2; return { l, r }; });

  const V = poem(w, [[['Жұрт', 'жұрт'], ['жинап', 'жинап']], [['жақсы', 'жақсы', 1, 1], ['кеңес', 'кеңес', 1, 1]], [['қылған', 'қылған'], ['түлкі', 'түлкі', 2]]]);
  const c = { A: w('жоқ') - .35, a2: w('ал') - .3, s2: w('ахмет') - .4, s2q: w('жұрт') - .25, s2a: w('бірақ') - .25, s2b: w('ақын') - .2, s2c: w('бұл') - .2, s3: w('бердібек') - .4, s3q: w('жантас') - .2, s3a: w('бұл', 2) - .2, s3b: w('бұл', 3) - .2, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.s2 ? 'A' : T < c.U ? '' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); t2.material.opacity = 1; gl.forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = '';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const tm = w('мақтау') - .12, ti = w('іші') - .2, ts = w('мысқыл') - .12, t0 = w('ирония') - .1, to = w('ойды') - .1, tk = w('ащы') - .15, t9 = w('сарказм') - .1, k = io(seg(T, ti, .75)), two = T >= c.a2, up = io(seg(T, t0 - .3, .5));
      kx(mA.g, 1.22 * pop(T, c.A + .05)); mA.g.position.set(0, 2.75 + up * .35 + Math.sin(T * 1.7) * .05 + Math.sin(k * Math.PI) * .25, 0); mA.turn(k); mA.g.rotation.y += Math.sin(T * 1.1) * .16; mA.g.rotation.z = Math.sin(T * 1.4) * .04; mA.g.position.x = T > tk ? Math.sin(T * 34) * .05 * (1 - seg(T, tk, .7)) : 0; mA.spikes(T, tk);
      pM.visible = T > tm && T < t0; kx(pM, .92 * pop(T, tm)); pM.position.set(-3.7, 2.7, .4); pS.visible = T > ts && T < t0; kx(pS, .92 * pop(T, ts)); pS.position.set(3.8, 2.7, .4);
      W1.visible = T > t0 && !two; drop(l1, T, t0, .05); W2.visible = T > t9; drop(l2, T, t9, .05);
      if (T < ti) capt(T, 'Сырты – <b>мақтау</b>', w('сырты') - .1); else if (T < to) capt(T, 'Іші – <b>мысқыл</b>', ti); else if (T < t0) capt(T, 'Ойды <b>керісінше</b> айту', to); else if (two && T < t9) capt(T, '<b>Ащы</b> мысқыл жанға батса', c.a2 + .1);
      cz = 14.4; cy = 3.4; ly = 2.75; cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'U') {
      [[w('мақтап', 2), w('ирония', 3)], [w('ащы', 2), w('сарказм', 3)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 14; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; capt(T, 'Есіңде сақта', c.U + .15);
    } else if (T < c.A) {
      const d = w('қандай') - .1, q = w('шынымен') - .1; pan(nos, 1.03 + T * .004, 0, 0); $('film').className = 'card2'; if (T < d) say(T, 'Далада <b>нөсер</b>', w('нөсер') - .15, 730); else if (T < q) say(T, '«Қандай <b>тамаша</b> күн!»', d, 700); else say(T, 'Шынымен<br><b>мақтап</b> тұр ма?', q, 730);
    } else if (T < c.s3) {
      const u = T - c.s2, z = 1.03 + u * .003, k = io(seg(T, w('жеп') - .3, .8)); [t1, t2].forEach(p => pan(p, z, 0, 0)); t2.visible = k > 0; t2.material.opacity = k; vis('shade', true); $('shade').style.opacity = .7;
      if (T < c.s2q) name(T, 'Ахмет Байтұрсынұлы<small>«Қайырымды түлкі»</small>', c.s2 + .3); else if (T < c.s2a) line(T, V, 92); else if (T < c.s2b) say(T, 'Балапандарды<br><b>өзі жеді</b>', w('балапандарды') - .1); else if (T < c.s2c) say(T, '«Қайырымды»<br>деп <b>мысқылдап</b> тұр', c.s2b); else say(T, 'Бұл – <b>ирония</b>', c.s2c);
    } else if (T < c.U) {
      const u = T - c.s3; pan(jan, 1.03 + u * .003, 0, 0); $('film').className = 'card2';
      if (T < c.s3q) name(T, 'Бердібек Соқпақбаев<small>«Менің атым Қожа»</small>', c.s3 + .3, 48); else if (T < c.s3a) say(T, '«Ал сен <b>көшедегі<br>иттерді тәртіпке салуға</b><br>ауылда қалатын болдың»', w('сен') - .15, 48); else if (T < c.s3b) say(T, 'Қожаның <b>жанына батты</b>', c.s3a, 48); else say(T, 'Бұл – <b>сарказм</b>', c.s3b, 48);
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(syn, 1.03 + (T - c.q) * .002, 0, 0); gl.forEach((q, i) => { q.position.set(-2.4 + Math.cos(i * .7) * 1.6, 1.0 + Math.sin(i * .7) * 1.0, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 1, '«Ерте келіпсің ғой!»', '«Тасбақа да жетер еді!»', 'Сырты – мақтау, іші – мысқыл', w('сырты', 2) - .1);
    } else { const u = T - c.end; pan(nos, 1.04 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
