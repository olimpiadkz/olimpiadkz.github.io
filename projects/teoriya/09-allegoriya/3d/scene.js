// «Аллегория» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, R, S, cam, M, mat, mesh, G, ball, stage, seg, io, out, mix, pop, drop, fontReady, word, waits, P, pic, pan, glint, flash, clock, $, show, vis } from '../../_lib/lib.js';
import { kx, plank, quad, kid, capt, label, quiz, poem, line, say, name } from '../../_lib/cast.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
const fox = p => { const q = quad(p, '#e2793a', '#fff3e4', { leg: mat('#5a3a2c', { roughness: .85 }) }); q.tl.children[0].scale.set(.62, .27, .27); q.tl.children[1].scale.set(.24, .17, .17); return q; };
// түлкінің артындағы адам көлеңкесі: бір түсті, жартылай мөлдір
const shadeMan = p => { const k = kid(p, M.teal, 1.15, 'taq'), m = new THREE.MeshBasicMaterial({ color: '#4b6b66', transparent: true, opacity: 0 }); k.g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } }); k.g.scale.z = .02; return { ...k, m, on: (a, s) => { k.g.visible = a > 0; m.opacity = 1; m.color.set('#cfe0d4').lerp(new THREE.Color('#58776f'), a); k.g.scale.set(s, s * mix(.25, 1, out(a)), .02); } }; };
fontReady.then(() => {
  // ---------- суретті сахналар ----------
  const k0 = pic('kolenkesiz.jpg'), k1 = pic('kolenke.jpg'), juk = pic('juk.jpg'), a1 = pic('apan1.jpg'), a2 = pic('apan2.jpg'), qar = pic('qarga.jpg'), bgs = [k0, k1, juk, a1, a2, qar], tops = [k1, a2]; tops.forEach(b => { b.material.transparent = true; b.position.z = -4.98; b.renderOrder = -1; });
  const gl = [...Array(9)].map(() => glint(P)); P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  // ---------- A: анықтама ----------
  const A = G(), fA = fox(A), mA = shadeMan(A), pT = plank(A, 'ТҮЛКІ', M.peach, 3.1, .42, .95), pQ = plank(A, 'ҚУ АДАМ', M.teal, 4.2, .42, 1.05), AW = G(A, 0, .1, 3.0), al = word('АЛЛЕГОРИЯ', .74, M.teal, AW);
  // ---------- L: метафорамен салыстыру ----------
  const L = G(), kL = kid(L, M.sea, .95, 'taq'), fL = fox(L), mL = shadeMan(L), pA = plank(L, 'АСАН', M.sea, 2.8, .4, .92), pF = plank(L, 'ТҮЛКІ', M.peach, 3.0, .4, .92);
  // ---------- U: ереже ----------
  const U = G(), ur = [['БАЛАП АЙТСА', 'МЕТАФОРА', M.peach], ['ЖАСЫРЫП АЙТСА', 'АЛЛЕГОРИЯ', M.sea]].map(([a, b, m], i) => { const g = G(U, 0, 3.2 - i * 1.4, 0), l = plank(g, a, M.teal, 6.7, .38, 1.12), r = plank(g, b, m, 5.2, .39, 1.12); l.position.x = -2.75; r.position.x = 3.35; return { l, r }; });

  const V = poem(w, [[['Тартады', 'тартады'], ['<b>аққу</b>', 'аққу', 2], ['көкке,', 'көкке']], [['<b>шаян</b>', 'шаян', 2], ['кейін,', 'кейін']], [['жұлқиды', 'жұлқиды'], ['суға', 'суға'], ['қарай', 'қарай']], [['<b>шортан</b>', 'шортан', 2], ['шіркін', 'шіркін']]]);
  const c = { A: w('ойды') - .35, s2: w('ахмет') - .4, s2q: w('тартады') - .25, s2a: w('бұл') - .25, s2b: w('сондықтан') - .15, s3: w('ыбырай') - .4, s3q: w('апанға') - .2, s3a: w('мүйізіне') - .25, s3b: w('түлкі', 5) - .25, L: w('метафорамен') - .4, l2: w('ал') - .3, U: w('есіңде') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .12 };

  api.render = T => {
    const w3 = T < c.A ? '' : T < c.s2 ? 'A' : T < c.L ? '' : T < c.U ? 'L' : T < c.q ? 'U' : '';
    P.visible = !w3; floor.visible = !!w3; Object.entries({ A, L, U }).forEach(([k, g]) => g.visible = w3 === k); vis('film', !w3 && T < c.end); vis('end', T >= c.end); $('cap').style.opacity = $('tag').style.opacity = 0; bgs.forEach(b => b.visible = false); tops.forEach(b => b.material.opacity = 1); gl.forEach(o => o.visible = false); ['name', 'p1', 'say', 'quiz', 'shade'].forEach(i => vis(i, false)); $('film').className = '';
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const tb = w('басқа') - .15, tt = w('тұспалдап') - .15, ts = w('аллегория') - .1, tq = w('қазақшасы') - .1, m = io(seg(T, tt, .8));
      kx(fA.g, 1.3 * pop(T, c.A + .1)); fA.g.position.set(-1.7, 0, .7); fA.g.rotation.y = -.45 + Math.sin(T * .9) * .06; fA.hd.rotation.z = Math.sin(T * 1.6) * .05; fA.tl.rotation.z = Math.sin(T * 2.2) * .14; mA.on(m, 1.32); mA.g.position.set(1.7, 0, -.9);
      pT.visible = T > tb && T < ts; kx(pT, .85 * pop(T, tb)); pT.position.set(-1.7, .5, 2.2); pQ.visible = T > tt && T < ts; kx(pQ, .85 * pop(T, tt + .4)); pQ.position.set(4.9, 2.9, 0);
      AW.visible = T > ts; drop(al, T, ts, .045); T < tb ? capt(T, 'Ойды <b>ашық айтпай</b>', c.A + .2) : T < tt ? capt(T, '<b>Басқа бейнемен</b> жеткізу', tb) : T < ts ? capt(T, 'Басқа бейнемен <b>тұспалдау</b>', tt) : T > tq && capt(T, 'Аллегория – <b>пернелеу</b>', tq); cz = 14.6; cy = 3.4; ly = 2.75; cx = Math.sin((T - c.A) * .3) * .5;
    } else if (w3 === 'L') {
      const two = T >= c.l2, tf = w('түлкі', 6) - .25, tb = w('адамды') - .1, m = io(seg(T, tb, .8)); kL.g.visible = pA.visible = pF.visible = !two; mL.g.visible = false;
      if (!two) {
        kx(kL.g, 1.2 * pop(T, c.L + .1)); kL.g.position.set(mix(-2.6, -1.35, m), 0, 0); kL.f(T, c.L - 1, 0); kL.arms(T, m * .5); pA.visible = T > w('асан') - .15; kx(pA, .8 * pop(T, w('асан') - .15)); pA.position.set(mix(-2.6, -1.75, m), .5, 1.6);
        fL.g.visible = pF.visible = T > tf; kx(fL.g, 1.3 * pop(T, tf)); fL.g.position.set(mix(3, 1.95, m), 0, 0); fL.g.rotation.y = Math.PI + .5; kx(pF, .8 * pop(T, tf + .15)); pF.position.set(mix(2.7, 1.75, m), .5, 1.6);
        T < w('асан') - .15 ? capt(T, 'Метафорамен шатастырма', c.L + .2) : capt(T, 'Асан – <b>нағыз түлкі</b>', w('асан') - .15); label(T, T < tb ? 'метафора' : 'метафора: адамды түлкіге балады', w('метафора') - .1, 'b'); cz = 13.6; cy = 3.4; ly = 2.4;
      } else {
        const tn = w('түлкінің', 2) - .15, tm = w('адамды', 2) - .15; fL.g.visible = true; kx(fL.g, 1.4 * pop(T, c.l2 + .03)); const go = io(seg(T, tn, 1.5)); fL.g.position.set(mix(-3, -1.5, go), 0, .7); fL.g.rotation.y = -.4; fL.run(T, go * (1 - seg(T, tn + 1.3, .3)) * .6);
        mL.on(io(seg(T, tm, .8)), 1.35); mL.g.position.set(2.0, 0, -.9); T < tn ? capt(T, 'Адам <b>аталмайды</b>', c.l2 + .15) : T < tm ? capt(T, 'Тек <b>түлкі</b> жүреді', tn) : capt(T, 'Адамды <b>өзің танисың</b>', tm); label(T, 'аллегория', w('аллегорияда') - .1, 'a'); cz = 13.6; cy = 3.3; ly = 2.4;
      }
      cx = Math.sin((T - c.L) * .25) * .6;
    } else if (w3 === 'U') {
      [[w('балап', 2), w('метафора', 2)], [w('жасырып'), w('аллегория', 2)]].forEach(([a, b], i) => { const r = ur[i], y = Math.sin(T * 1.6 + i) * .03; r.l.visible = T > a - .12; r.r.visible = T > b - .12; r.l.position.y = r.r.position.y = y; kx(r.l, pop(T, a - .12, .45)); kx(r.r, pop(T, b - .12, .45)); }); cz = 14.6; cy = 3; ly = 2.5; cx = Math.sin((T - c.U) * .3) * .5; T < w('адамды', 3) - .1 ? capt(T, 'Есіңде сақта', c.U + .15) : capt(T, 'Адамды <b>қалай</b> айтты?', w('адамды', 3) - .1);
    } else if (T < c.A) {
      const b = w('бірақ') - .1, j = w('жоқ') - .1, a = w('түлкінің') - .1, z = 1.03 + T * .004; [k0, k1].forEach(p => pan(p, z, 0, 0)); k1.material.opacity = io(seg(T, a, 1.1)); k1.visible = T > a;
      if (T < b) say(T, '<b>Түлкі</b> сөйлейді', w('түлкі') - .1, 770); else if (T < j) say(T, 'Әңгіме <b>түлкі</b><br>туралы ма?', b, 770); else if (T < a) say(T, '<b>Жоқ</b>', j, 770); else say(T, 'Артында –<br><b>қу адам</b>', a + .2, 770);
    } else if (T < c.s3) {
      const u = T - c.s2; pan(juk, 1.03 + u * .003, 0, 0);
      if (T < c.s2q) name(T, 'Ахмет Байтұрсынұлы<small>«Аққу, шортан һәм шаян»</small>', c.s2 + .3); else if (T < c.s2a) line(T, V, 70); else if (T < c.s2b) say(T, 'Бұл – <b>бірлігі жоқ</b><br>адамдар', c.s2a); else say(T, 'Жүк <b>орнында</b> тұр', c.s2b);
    } else if (T < c.L) {
      const u = T - c.s3, te = w('ешкіні') - .15, z = 1.03 + u * .003; vis('shade', true); pan(a1, z, 0, 0); pan(a2, z, 0, 0); const k = io(seg(T, w('мүйізіне') - .1, .7)); a2.visible = k > 0; a2.material.opacity = k; $('shade').style.opacity = mix(.8, .15, k);
      if (T < c.s3q) name(T, 'Ыбырай Алтынсарин<small>«Түлкі мен ешкі»</small>', c.s3 + .3); else if (T < te) say(T, 'Түлкі апанға <b>түсіп қалды</b>', c.s3q); else if (T < c.s3a) say(T, 'Ешкіні <b>алдап түсірді</b>', te); else if (T < c.s3b) say(T, 'Өзі <b>қашып кетті</b>', c.s3a); else if (T < w('ешкі', 2) - .15) say(T, 'Түлкі – <b>қу адам</b>', c.s3b); else say(T, 'Ешкі – <b>аңғал адам</b>', w('ешкі', 2) - .15);
    } else if (T < c.end) {
      const ans = w('дұрыс'); pan(qar, 1.03 + (T - c.q) * .002, 0, 0); gl.forEach((q, i) => { q.position.set(-2.4 + Math.cos(i * .7) * 1.6, 1.3 + Math.sin(i * .7) * 1.0, .8); flash(q, T, ans + .1 + i * .07, .7, .9); });
      quiz(T, c.q + .15, w('бірінші') - .05, w('екінші') - .05, ans, 2, 'Батыр – арыстан', '«Қарға мен түлкі»', 'Қарға – мақтауға сенген адам', w('қарға', 2) - .1);
    } else { const u = T - c.end; pan(k1, 1.04 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .5))); show($('eurl'), out(seg(u, .3, .5))); show($('etag'), out(seg(u, .5, .5))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .45, .4)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, ...[500, 600, 700].map(k => document.fonts.load(k + ' 50px Onest', 'Қарқұңі'))]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
