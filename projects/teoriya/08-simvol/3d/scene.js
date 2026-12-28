// «Символ» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, R, S, cam, M, mat, mesh, G, ball, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, kid, capt, label, quiz, poem, line, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
// көгершін: басы оңға қарайды, қанаты екі жақта
const dove = p => {
  const g = G(p), b = G(g), wh = mat('#ffffff', { roughness: .8, emissive: '#dfeaf0', emissiveIntensity: .18 }), sh = mat('#e9eef2', { roughness: .85 });
  mesh(ball, wh, b, 0, 0, 0, [.78, .42, .4]).rotation.z = .22; mesh(ball, wh, b, .5, .24, 0, [.36, .34, .31]); const hd = G(b, .74, .52, 0); mesh(ball, wh, hd, 0, 0, 0, .27); [-1, 1].forEach(k => { mesh(ball, M.ink, hd, .13, .05, k * .215, .045); }); const bk = mesh(new THREE.ConeGeometry(.07, .24, 20), M.peach, hd, .33, -.03, 0); bk.rotation.z = -Math.PI / 2 - .15;
  [-.28, 0, .28].forEach(a => { const t = mesh(ball, sh, b, -.98, -.18, a * .55, [.42, .06, .15]); t.rotation.set(0, a, .2); });
  const wings = [-1, 1].map(k => { const q = G(b, .02, .22, k * .24); [[.12, .62, .34], [-.1, .98, .3], [-.32, 1.22, .25], [-.5, 1.2, .19]].forEach(([x, l, r], i) => mesh(ball, i % 2 ? sh : wh, q, x, 0, k * l * .62, [r, .06, l * .62])); return q; });
  return { g, b, hd, fly: (T, k = 1, f = 7) => { const a = Math.sin(T * f) * .6 * k + mix(-.12, .3, k); wings.forEach((q, i) => { q.rotation.x = (i ? -1 : 1) * a; q.rotation.y = (i ? -1 : 1) * mix(1.32, .15, k); }); b.position.y = -Math.cos(T * f) * .06 * k; hd.rotation.y = Math.sin(T * 1.1) * .25; } };
};
fontReady.then(() => {
  // ---------- суретті сахналар ----------
  const kog = pic('kog.jpg'), aqqu = pic('aqqu.jpg'), ogiz = pic('ogiz.jpg'), boz = pic('boz.jpg'), qyran = pic('qyran.jpg'), bgs = [kog, aqqu, ogiz, boz, qyran]; boz.material.transparent = true; boz.position.z = -4.98; boz.renderOrder = -1;
  const dP = dove(P), gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама ----------
  const A = G(), dA = dove(A), pZ = plank(A, 'ЗАТ', M.teal, 2.5, .42, .95), pU = plank(A, 'БЕЙБІТШІЛІК', M.peach, 5.4, .42, 1.05), AW = G(A, 0, .1, 3.0), al = word('СИМВОЛ', .8, M.teal, AW);
  const post = mesh(new THREE.CylinderGeometry(.62, .72, 1.1, 48), M.cream, A, 0, .55, 0);
  // ---------- L: метафорамен салыстыру ----------
  const L = G(), kL = kid(L, M.peach, .95, 'taq'), sn = G(L), sm = mat('#ffc24d', { roughness: .45, emissive: '#ff9f2e', emissiveIntensity: .45 }); mesh(ball, sm, sn, 0, 0, 0, .95); const rays = G(sn); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = mesh(new THREE.CapsuleGeometry(.1, i % 2 ? .3 : .5, 8, 16), sm, rays, Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0); c.rotation.z = a - Math.PI / 2; }
  const dL = dove(L), pL = plank(L, 'БЕЙБІТШІЛІК', M.sea, 5.4, .42, 1.05);
  // ---------- U: ереже ----------
  const U = G(), ur = [['БАЛАП АЙТСА', 'МЕТАФОРА', M.peach], ['ҰҒЫМ БЕЛГІСІ', 'СИМВОЛ', M.sea]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 5.8, .38, 1.12), r = plank(g, b, m, 5.0, .39, 1.12); l.position.x = -2.62; r.position.x = 2.94; return { l, r }; });

  const V = poem(w, [[['Аққуды', 'аққуды', 1, 1], ['неге', 'неге'], ['атасың,', 'атасың']], [['арың', 'арың'], ['бар', 'бар'], ['ма?!', 'ма']]]);
  const c = { A: w('бір') - .35, s2: w('мұқағали') - .4, s2q: w('аққуды') - .3, s2a: w('аққу') - .25, s2b: w('ол') - .15, s3: w('оралхан') - .4, s3q: w('менің') - .25, s3a: w('көк', 2) - .25, s3b: w('ал') - .15, L: w('метафорамен') - .4, l2: w('ал', 2) - .3, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.s2 ? 'A' : T < c.L ? '' : T < c.U ? 'L' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, L, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); boz.material.opacity = 1; [dP.g, ...gl].forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = '';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const tz = w('зат') - .1, tu = w('ұғымды', 2) - .15, ts = w('символ') - .1, tq = w('қазақшасы') - .1, up = io(seg(T, tu, .7));
      kx(post, pop(T, c.A + .05)); kx(dA.g, 1.15 * pop(T, c.A + .1)); dA.g.position.set(0, 1.62 + up * .75 + Math.sin(T * 1.7) * .05 * up, 0); dA.g.rotation.y = -.35 + Math.sin(T * .9) * .12; dA.fly(T, up); pZ.visible = T > tz && T < ts; kx(pZ, .8 * pop(T, tz)); pZ.position.set(0, .55, 1.1); pU.visible = T > tu; kx(pU, .8 * pop(T, tu + .25)); pU.position.set(0, 4.35 + Math.sin(T * 1.6) * .03, 0);
      AW.visible = T > ts; drop(al, T, ts, .05); T < tu ? capt(T, 'Бір <b>зат</b> немесе бейне', c.A + .2) : T < ts ? capt(T, 'Терең <b>ұғымды</b> білдіреді', tu) : T > tq && capt(T, 'Символ – <b>нышан</b>', tq); cz = 14.6; cy = 3.4; ly = 2.75; cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'L') {
      const two = T >= c.l2, tk = w('күнімсің') - .25, tb = w('адамды') - .1, m = io(seg(T, tb, .8)); kL.g.visible = sn.visible = !two; dL.g.visible = pL.visible = two;
      if (!two) { kx(kL.g, 1.25 * pop(T, c.L + .1)); kL.g.position.set(mix(-1.5, 0, m), 0, 0); kL.f(T, c.L - 1, 0); kL.arms(T, m * .85); sn.visible = T > tk; kx(sn, mix(.95, 1.25, m) * pop(T, tk)); sn.position.set(mix(2.1, 0, m), mix(2.6, 2.6, m), mix(0, -1.6, m)); rays.rotation.z = T * .35; T < w('сен') - .1 ? capt(T, 'Метафорамен шатастырма', c.L + .2) : capt(T, 'Сен менің <b>күнімсің</b>', w('сен') - .1); label(T, T < tb ? 'метафора' : 'метафора: адамды күнге балады', w('метафора') - .1, 'b'); cz = 13.6; cy = 3.4; ly = 2.4; }
      else { const tp = w('ұғымның') - .15; kx(dL.g, 1.35 * pop(T, c.l2 + .03)); dL.g.position.set(0, 2.45 + Math.sin(T * 1.7) * .07, 0); dL.g.rotation.y = -.35 + Math.sin(T * .9) * .15; dL.fly(T, 1); pL.visible = T > tp; kx(pL, .95 * pop(T, tp)); pL.position.set(0, .75, .8); T < tp ? capt(T, 'Символ <b>ештеңеге баламайды</b>', c.l2 + .1) : capt(T, 'Символ – <b>ұғымның белгісі</b>', tp); cz = 13.6; cy = 3.2; ly = 2.3; }
      cx = Math.sin((T - c.L) * .25) * .6;
    } else if (w3 === 'U') {
      [[w('балап', 2), w('метафора', 2)], [w('ұғымның', 2), w('символ', 3)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 13.6; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; capt(T, 'Есіңде сақта', c.U + .15);
    } else if (T < c.A) {
      const b = w('бейбітшілік') - .1, k = w('құс') - .1, u = w('бірақ') - .1; pan(kog, 1.04 + T * .004, 0, 0); if (T < b) say(T, 'Ақ көгершін', w('көгершінді') - .1, 716); else if (T < k) say(T, '<b>Бейбітшілік</b>', b, 716); else if (T < u) say(T, 'Құс – құс қана', k, 716); else say(T, 'Бірақ <b>үлкен ұғымды</b><br>білдіріп тұр', u, 716);
      dP.g.visible = T > b; const f = io(seg(T, b, 1.3)); dP.g.position.set(mix(-1.05, 2.5, f), mix(.7, -.95, f) + Math.sin(f * Math.PI) * .9 + Math.sin(T * 1.8) * .08, .4); kx(dP.g, mix(.3, 1.05, f)); dP.g.rotation.y = mix(-.2, -.5, f) + Math.sin(T * .8) * .12; dP.fly(T, 1); gl.forEach((o, i) => { o.position.set(2.5 + Math.cos(i * .7) * 1.5, -.9 + Math.sin(i * .7) * 1.0, 1.4); flash(o, T, u + .2 + i * .06, .6, .8); });
    } else if (T < c.s3) {
      const u = T - c.s2; pan(aqqu, 1.04 + u * .003, 0, 0); vis('shade', true); $('shade').style.opacity = 1;
      if (T < c.s2q) name(T, 'Мұқағали Мақатаев<small>«Аққулар ұйықтағанда»</small>', c.s2 + .3); else if (T < c.s2a) line(T, V); else if (T < c.s2b) say(T, 'Аққу – <b>жай құс емес</b>', c.s2a); else say(T, 'Пәктік пен қасиеттің<br><b>символы</b>', c.s2b);
    } else if (T < c.L) {
      const u = T - c.s3, k = io(seg(T, w('ақбоз', 2) - .3, 1)); pan(ogiz, 1.04 + u * .003, 0, 0); pan(boz, 1.04 + u * .003, 0, 0); boz.visible = k > 0; boz.material.opacity = k;
      if (T < c.s3q) name(T, 'Оралхан Бөкей<small>«Тортай мінер ақбоз ат»</small>', c.s3 + .3); else if (T < c.s3a) say(T, '«Менің маңдайыма<br><b>көк өгіз</b> жазылған»', c.s3q); else if (T < c.s3b) say(T, 'Көк өгіз –<br><b>ауыр тағдыр</b>', c.s3a); else say(T, 'Ақбоз ат –<br><b>арман</b>', c.s3b);
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(qyran, 1.03 + (T - c.q) * .002, 0, 0); gl.forEach((q, i) => { q.position.set(-2.4 + Math.cos(i * .7) * 1.6, .5 + Math.sin(i * .7) * 1.1, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 1, 'Тудағы қыран', 'Тас жүрек адам', 'Қыран – еркіндіктің белгісі', w('қыран', 2) - .1);
    } else { const u = T - c.end; pan(kog, 1.06 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
