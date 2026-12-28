// «Синекдоха» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, RoundedBoxGeometry, R, S, cam, M, mat, mesh, G, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, kid, sheep, wolf, capt, label, quiz, poem, line, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
fontReady.then(() => {
  const box = (p, m, x, y, z, a, b, c, r = .06) => mesh(new RoundedBoxGeometry(a, b, c, 4, r), m, p, x, y, z);
  // қойдың тек басы / түгел
  const part = (q, k) => q.b.children.forEach(o => { if (o !== q.hd) o.visible = k > .01; });
  // ---------- суретті сахналар ----------
  const koi = pic('koi.jpg'), ayaq = pic('ayaq.jpg'), adam = pic('adam.jpg'), bir = pic('bir.jpg'), khalyq = pic('khalyq.jpg'), sheber = pic('sheber.jpg'), bgs = [koi, ayaq, adam, bir, khalyq, sheber]; [adam, khalyq].forEach(o => { o.material.transparent = true; o.position.z = -4.98; o.renderOrder = -1; });
  const sP = sheep(P), wP = wolf(P), gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама. Пазл: бүтін мен бөлшек; топ: көп пен жеке ----------
  const A = G(), pz = G(A), pc = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy], i) => { const s = new THREE.Shape(), a = 1.0, r = .24, hx = [1, -1, 1, -1][i], hy = [-1, 1, 1, -1][i]; // ішкі қырдағы тіс не ойық
    const L = [[-a, -a], [a, -a], [a, a], [-a, a]], side = [sy > 0 ? hy : 0, sx < 0 ? hx : 0, sy < 0 ? hy : 0, sx > 0 ? hx : 0]; s.moveTo(-a, -a);
    L.forEach(([x, y], k) => { const [nx, ny] = L[(k + 1) % 4], ux = Math.sign(nx - x), uy = Math.sign(ny - y); if (side[k]) { const mx = (x + nx) / 2, my = (y + ny) / 2, ox = uy, oy = -ux; for (let j = 0; j <= 18; j++) { const t = -.55 + j / 18 * (Math.PI + 1.1), c = -Math.cos(t) * r, h = (Math.sin(t) * r + .14) * side[k]; s.lineTo(mx + ux * c + ox * h, my + uy * c + oy * h); } } s.lineTo(nx, ny); });
    const g = new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelSize: .035, bevelThickness: .07, bevelOffset: -.045, bevelSegments: 5, curveSegments: 20 }); g.translate(0, 0, -.2); const o = G(pz, sx * a, sy * a, 0); mesh(g, i === 0 ? M.peach : [0, M.teal, M.sea, M.teal][i], o); return o; });
  const nP = plank(A, 'БӨЛШЕК', M.peach, 3.4, .4, .95), nW = plank(A, 'БҮТІН', M.teal, 2.9, .4, .95), cr = [[0, 0, .6, 1], [-1.75, 0, -.5, .92], [1.75, 0, -.5, .92], [-3.4, 0, -1.2, .86], [3.4, 0, -1.2, .86], [-.95, 0, -1.9, .84], [.95, 0, -1.9, .84]].map(([x, , z, s], i) => { const k = kid(A, i ? [M.sea, M.teal, M.leaf][i % 3] : M.peach, .9, i % 2 ? undefined : 'taq'); k.x = x; k.z = z; k.s = s; return k; }), AW = G(A, 0, .1, 3.0), al = word('СИНЕКДОХА', .74, M.teal, AW);
  // ---------- L: салыстыру ----------
  const L = G(), fl = [[0, .7, 1.05], [-2.5, 0, .95], [2.5, 0, .95], [-1.3, -1.7, .85], [1.5, -1.8, .85]].map(([x, z, s], i) => { const q = sheep(L); q.g.position.set(x, 0, z); q.g.rotation.y = -.5 + (i % 2) * .25; q.s = s; return q; });
  const C = G(L), wd = mat('#c98f5e', { roughness: .8 }), wd2 = mat('#a8683f', { roughness: .8 }); box(C, mat('#e3c98f', { roughness: .95 }), 0, .06, 0, 7, .14, 3.4); box(C, wd2, 0, 1.4, -1.6, 7, 2.7, .16); [-3.42, 3.42].forEach(x => box(C, wd2, x, 1.4, 0, .16, 2.7, 3.3)); const ro = G(C, 0, 2.75, 0); { const r = new THREE.Shape(); r.moveTo(-3.9, 0); r.lineTo(3.9, 0); r.lineTo(3.3, 1.05); r.lineTo(-3.3, 1.05); r.closePath(); const q = new THREE.ExtrudeGeometry(r, { depth: 3.6, bevelEnabled: true, bevelSize: .06, bevelThickness: .06 }); q.translate(0, 0, -1.8); mesh(q, mat('#e3b968', { roughness: .95 }), ro); } const fr = G(C); for (let i = 0; i < 9; i++) box(fr, i % 2 ? wd : mat('#d39c69', { roughness: .8 }), -3.08 + i * .77, 0, 0, .74, 2.7, .16); [-.9, .75].forEach(y => box(fr, wd2, 0, y, .12, 6.9, .2, .1)); const sg = plank(fr, 'ҚОРА', M.sea, 2.6, .42, .85); sg.position.set(0, 0, .3); const sh = [-2.05, 0, 2.05].map((x, i) => { const q = sheep(C); q.g.position.set(x, .14, -.2); q.g.rotation.y = -.9 + i * .2; kx(q.g, .8); return q; });
  // ---------- U: ереже ----------
  const U = G(), ur = [['БӨЛШЕГІ', 'СИНЕКДОХА', M.peach], ['БАЙЛАНЫСЫ', 'МЕТОНИМИЯ', M.sea]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 5.2, .38, 1.12), r = plank(g, b, m, 5.2, .39, 1.12); l.position.x = -2.68; r.position.x = 2.68; return { l, r }; });

  const V = [poem(w, [[['«Екі', 'екі', 1, 1], ['аяқтының', 'аяқтының', 1, 1]], [['исі', 'исі'], ['сезілді»', 'сезілді']]]), poem(w, [[['Көзіңді', 'көзіңді'], ['аш,', 'аш'], ['оян,', 'оян', 2]], [['қазақ,', 'қазақ', 2, 1], ['көтер', 'көтер'], ['басты,', 'басты']], [['Өткізбей', 'өткізбей'], ['қараңғыда', 'қараңғыда']], [['бекер', 'бекер'], ['жасты.', 'жасты']]])];
  const c = { A: w('бүтіннің') - .35, a2: w('көптің') - .3, s2: w('мұхтар') - .4, s2q: w('екі') - .25, s2a: w('қасқыр') - .2, s2b: w('адамды') - .15, s2c: w('жазушы') - .2, s3: w('міржақып') - .4, s3q: w('көзіңді') - .3, s3a: w('ақын') - .25, s3b: w('бір', 2) - .15, L: w('метонимиямен') - .4, l1: w('жүз', 2) - .2, l2: w('қора') - .25, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.s2 ? 'A' : T < c.L ? '' : T < c.U ? 'L' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, L, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); adam.material.opacity = khalyq.material.opacity = 1; [sP.g, wP.g, ...gl].forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = '';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const g2 = T >= c.a2, tp = w('бөлшегін', 2) - .15, tj = w('жекені') - .1, t4 = w('синекдоха') - .1, t5 = w('қазақшасы') - .1; pz.visible = nP.visible = nW.visible = !g2; cr.forEach(k => k.g.visible = g2);
      if (!g2) { const k = io(seg(T, tp, .6)); kx(pz, 1.02 * pop(T, c.A + .1)); pz.position.set(.7, 2.05, 0); pz.rotation.y = Math.sin(T * 1.2) * .16; pc[0].position.set(-1 - k * 2.6, 1 - k * .9, k * .4); pc[0].rotation.z = k * (.14 + Math.sin(T * 3) * .05); kx(nW, .72 * pop(T, w('бүтіннің'))); nW.position.set(1.1, 4.62, .3); nP.visible = T > tp; kx(nP, .72 * pop(T, tp + .12)); nP.position.set(-3.0, .72, .6); capt(T, 'Бүтіннің орнына <b>бөлшегі</b>', c.A + .3); }
      else { const j = io(seg(T, tj, .6)); cr.forEach((k, i) => { k.g.position.set(k.x, i ? 0 : Math.abs(Math.sin(seg(T, tj, .6) * Math.PI)) * .9, k.z + (i ? -j * .5 : j * .5)); kx(k.g, k.s * pop(T, c.a2 + i * .06) * (i ? 1 - j * .22 : 1 + j * .12)); k.f(T, c.a2 - 1, 0); k.arms(T, i ? 0 : j * (.85 + Math.sin(T * 6) * .1)); }); T < t4 ? capt(T, 'Көптің орнына <b>жеке</b>', c.a2 + .15) : T > t5 && capt(T, 'Синекдоха – <b>меңзеу</b>', t5); }
      AW.visible = T > t4; drop(al, T, t4, .04); cz = 13.8; cy = 3.4; ly = 2.3; cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'L') {
      const two = T >= c.l2; fl.forEach(q => q.g.visible = !two); C.visible = two;
      if (!two) { const t = w('бас', 3) - .1, k = io(seg(T, t, .35)); fl.forEach((q, i) => { kx(q.g, q.s * pop(T, c.L + .1 + i * .08)); q.run(T + i, 0); q.hd.scale.setScalar(1 + k * (.28 + Math.sin(T * 5 + i) * .05)); q.hd.rotation.z = Math.sin(T * 1.8 + i) * .08; }); T < c.l1 ? capt(T, 'Метонимиямен шатастырма', c.L + .2) : capt(T, 'Жүз <b>бас</b> қой', c.l1); label(T, T < w('бөлшегі') - .1 ? 'синекдоха' : 'синекдоха: бас – қойдың бөлшегі', w('синекдоха', 2) - .1, 'b'); cz = 13; cy = 3.4; ly = 1.55; }
      else { const t = w('шулады') - .15, op = w('қора', 2) - .3, la = seg(T, t, .3), k = io(seg(T, op, .8)); kx(C, pop(T, c.l2 + .03)); C.position.y = Math.abs(Math.sin(T * 9)) * .07 * la * (1 - k); C.rotation.set(0, -.2 + Math.sin(T * .7) * .06, Math.sin(T * 14) * .009 * la * (1 - k)); fr.position.set(0, 1.45 + k * 6.5, 1.66); ro.position.y = 2.75 + k * 5.5; fr.visible = ro.visible = k < 1; sh.forEach((q, i) => { q.run(T + i, 0); q.hd.rotation.z = .1 + Math.sin(T * 7 + i * 2) * .16; q.g.position.y = .14 + Math.abs(Math.sin(T * 6 + i)) * .1 * la; }); capt(T, 'Қора <b>шулады</b>', c.l2); label(T, T < w('тұратын') - .1 ? 'метонимия' : 'метонимия: қой тұратын жер', w('метонимия') - .1, 'a'); cz = 14; cy = 3.8; ly = 1.95; }
      cx = Math.sin((T - c.L) * .25) * .6;
    } else if (w3 === 'U') {
      [[w('бөлшегі', 2), w('синекдоха', 3)], [w('байланысы'), w('метонимия', 2)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 13.4; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; capt(T, 'Есіңде сақта', c.U + .15);
    } else if (T < c.A) {
      const h = w('тек') - .15, f = w('түгел') - .15; pan(koi, 1.04 + T * .004, 0, 0); if (T < w('сонда') - .1) say(T, 'Жүз <b>бас</b> қой', w('жүз') - .05, 716); else if (T < w('жоқ') - .1) say(T, 'Қойдың тек<br><b>басы ғана</b> ма?', w('қойдың') - .15, 716); else if (T < w('біз') - .1) say(T, 'Жоқ,<br><b>қой түгел</b>', w('жоқ'), 716); else say(T, 'Қойдың бір<br><b>бөлшегі</b> аталды', w('біз'), 716);
      const k = pop(T, f, .5); sP.g.visible = T > h; part(sP, T > f ? 1 : 0); sP.g.position.set(2.35, -1.95 + (T > f ? 0 : Math.sin(T * 2) * .05), .5); kx(sP.g, 1.15 * pop(T, h) * (T > f ? .8 + .2 * k : 1)); sP.g.rotation.y = -.55 + Math.sin(T * .9) * .15; sP.run(T, 0); sP.hd.rotation.z = Math.sin(T * 1.9) * .08; gl.forEach((o, i) => { o.position.set(2.3 + Math.cos(i * .7) * 1.4, -.8 + Math.sin(i * .7) * 1.0, 1.4); flash(o, T, f + .1 + i * .05, .6, .8); });
    } else if (T < c.s3) {
      const u = T - c.s2, k = io(seg(T, c.s2b, .9)); pan(ayaq, 1.04 + u * .003, 0, 0); pan(adam, 1.04 + u * .003, 0, 0); adam.visible = k > 0; adam.material.opacity = k;
      if (T < c.s2q) name(T, 'Мұхтар Әуезов<small>«Көксерек»</small>', c.s2 + .3); else if (T < c.s2a) line(T, V[0]); else if (T < c.s2b) say(T, 'Қасқыр<br><b>кімді сезді?</b>', c.s2a); else if (T < c.s2c) say(T, 'Екі аяқты –<br><b>адам</b>', c.s2b); else say(T, 'Бүтін адамның<br><b>екі аяғы</b> аталды', c.s2c);
      const t = c.s2 + .5, sn = seg(T, w('исі') - .3, .3) * (1 - seg(T, c.s2b, .4)); wP.g.visible = T > t; wP.g.position.set(-2.5, -2.35, .4); kx(wP.g, .95 * pop(T, t)); wP.g.rotation.y = -.25; wP.run(T, 0); wP.hd.rotation.z = Math.sin(T * 1.6) * .05 + sn * (.22 + Math.sin(T * 13) * .06);
    } else if (T < c.L) {
      const u = T - c.s3, k = io(seg(T, w('бүкіл') - .45, 1)); pan(bir, 1.04 + u * .003, 0, 0); pan(khalyq, 1.04 + u * .003, 0, 0); khalyq.visible = k > 0; khalyq.material.opacity = k; $('film').className = T < c.s3b ? 'night' : '';
      if (T < c.s3q) name(T, 'Міржақып Дулатұлы<small>«Оян, қазақ!»</small>', c.s3 + .3); else if (T < c.s3a) line(T, V[1]); else if (T < c.s3b) say(T, 'Жалғыз адамды<br><b>оятқан жоқ</b>', w('жалғыз') - .1); else say(T, 'Бір қазақ –<br><b>бүкіл халық</b>', c.s3b);
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(sheber, 1.03 + (T - c.q) * .002, 0, 0); gl.forEach((q, i) => { q.position.set(-2.2 + Math.cos(i * .7) * 1.0, -1.1 + Math.sin(i * .7) * .7, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 2, 'Зал орнынан тұрды', 'Шебер қол керек', 'Шебер қол – шебер адам', w('шебер', 2) - .1);
    } else { const u = T - c.end; pan(khalyq, 1.08 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
