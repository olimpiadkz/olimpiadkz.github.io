// «Теңеу» видеосы. render(T) — таза функция, T видеоның уақыты; барлық сәт дауыстағы сөзге байланған.
import { THREE, RoundedBoxGeometry, R, S, cam, sun, M, mat, mesh, G, ball, stage, cl, seg, io, out, mix, pop, h1, drop, face, arm, fontReady, word, waits, P, pic, at, pan, glint, soft, flash, clock, $, show, vis } from '../../_lib/lib.js';
import TIME from '../assets/time.js';
const { w, END } = clock(TIME), api = window.K = { ready: false, END };
const floor = stage('#a3b78c', [[0, '#8fc4c6'], [.45, '#cfe5de'], [.68, '#fbdcc4'], [1, '#fdeee0']], '#f0dfcc');
fontReady.then(() => {
  // ай (қас пішінді), күміс табақ
  const arc = new THREE.Shape(), rd = a => a * Math.PI / 180; arc.absarc(0, 0, 1, rd(20), rd(160), false); arc.absarc(0, -.448, 1.228, rd(140), rd(40), true);
  const arcG = new THREE.ExtrudeGeometry(arc, { depth: .1, bevelEnabled: true, bevelSize: .035, bevelThickness: .04, bevelSegments: 4, curveSegments: 40 }); arcG.translate(0, -.6, -.05);
  const crescent = (p, m = M.moon) => mesh(arcG, m, p);
  const plate = p => { const g = G(p), b = G(g); b.rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(1, .92, .1, 72), M.silver, b); mesh(new THREE.TorusGeometry(.98, .07, 16, 80), M.silver, b).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(.7, .025, 12, 80), M.silver, b, 0, .055, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 46; i++) { const r = .62 * Math.sqrt((i + .5) / 46), a = i * 2.4; mesh(ball, M.silver, b, Math.cos(a) * r, .035, Math.sin(a) * r, [.085, .035, .085]); } return g; };
  const equal = p => { const g = G(p); [-.16, .16].forEach(y => mesh(new THREE.CapsuleGeometry(.09, .75, 6, 16), M.peach, g, 0, y).rotation.z = Math.PI / 2); return g; };

  // ---------- суретті сахналар ----------
  const dala = pic('dala.jpg'), qyz = pic('qyz.jpg'), bet = pic('bet.jpg'), kumis = pic('kumis.jpg'), qar = pic('qaraqat.jpg'), bgs = [dala, qyz, bet, kumis, qar];
  const brow = crescent(P, M.ink), moon = crescent(P), disc = plate(P), halo = glint(P); halo.material.map = soft; halo.renderOrder = 0;
  const gl = [0, 1, 2].map(() => glint(P));
  // бет суретіндегі нүктелер: маңдай, көздер, қастар
  const fore = glint(bet), eyes = [glint(bet), glint(bet)], bl = [G(bet), G(bet)];
  fore.position.set(...at(.737, .265)); eyes[0].position.set(...at(.6735, .445)); eyes[1].position.set(...at(.7905, .445));
    bl.forEach((g, i) => { g.position.set(...at(i ? .8 : .67, .342)); g.rotation.z = i ? -.1 : .1; const m = crescent(g); m.scale.set(.66, .36, .2); m.castShadow = false; });
  const spark = [...Array(30)].map((_, i) => mesh(new THREE.IcosahedronGeometry(.018 + h1(i) * .035, 1), mat('#ffe9c0', { emissive: '#ffc56e', emissiveIntensity: 1 }), P));
  const T3 = [brow, moon, disc, halo, ...gl, fore, ...eyes, ...bl, ...spark];

  // бала: басы, денесі, қолы (Асан, Үсен және сұрақтағы бас)
  const kid = (p, shirt, h = 1) => { const g = G(p), b = G(g), skin = mat('#dd9b70', { roughness: .6 }); [-.24, .24].forEach(x => mesh(new THREE.CapsuleGeometry(.15, .5 * h, 8, 20), M.ink, b, x, .36 * h, 0));
    mesh(new THREE.CapsuleGeometry(.46, .62 * h, 12, 32), shirt, b, 0, .72 * h + .5, 0, [1, 1, .85]); const hd = G(b, 0, 1.36 * h + 1.02, 0); mesh(ball, skin, hd, 0, 0, 0, [.62, .6, .58]); const hair = mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 1.45), M.ink, hd, 0, .06, -.05, [.67, .64, .64]); hair.rotation.x = -.28; [-1, 1].forEach(k => mesh(ball, skin, hd, k * .61, -.03, 0, [.09, .13, .08]));
    const f = face(hd, 0, .52, .82), a = [arm(b, shirt, -1, .85, .13), arm(b, shirt, 1, .85, .13)]; return { g, b, hd, f, a, sh: .98 * h + .62 }; };

  // ---------- A: анықтама ----------
  const A = G(), aM = G(A, -2.7, 2.55, 0), aB = G(A, 2.7, 2.55, 0), aE = equal(A); aE.position.set(0, 2.6, 0); crescent(aM).scale.set(1.45, 1.45, 1.8); crescent(aB, M.ink).scale.set(1.45, 1.45, 1.8);
  const ped = x => { mesh(new THREE.CylinderGeometry(1.25, 1.4, .5, 56), M.cream, A, x, .25); mesh(new THREE.CylinderGeometry(1.1, 1.1, .08, 56), M.peach, A, x, .53); }; ped(-2.7); ped(2.7);
  const AW = G(A, 0, .1, 3.1), al = word('ТЕҢЕУ', 1.0, M.teal, AW);
  // ---------- B: жұрнақтар ----------
  const B = G(), cols = [M.peach, M.teal, M.brass, M.sea], cube = (t, m) => { const g = G(B); mesh(new RoundedBoxGeometry(1.75, 1.3, 1.1, 6, .22), m, g); const l = G(g, 0, -.2, .56); word(t, .38, M.cream, l, .06); return g; };
  const cu = ['ДАЙ', 'ДЕЙ', 'ТАЙ', 'ТЕЙ'].map((t, i) => cube(t, cols[i])); const plank = (t, m, ww) => { const g = G(B); mesh(new RoundedBoxGeometry(ww, 1.3, 1.1, 6, .22), m, g); word(t, .45, M.cream, G(g, 0, -.2, .56), .08); return g; };
  const ku = plank('КҮМІС', M.teal, 3.2), kt = cube('ТЕЙ', M.peach), ay = plank('АЙ', M.teal, 1.7), ad = cube('ДАЙ', M.peach), si = plank('СИЯҚТЫ', M.peach, 3.9), se = plank('СЕКІЛДІ', M.brass, 4.1), bD = plate(B), bM = G(B); crescent(bM).scale.set(1.2, 1.2, 1.6); bD.scale.setScalar(.8);
  // ---------- C: Асан, Үсен, терек ----------
  const C = G(), as = kid(C, M.teal, 1.3), us = kid(C, M.peach, .82), terek = G(C, 2.6, 0, -.3); us.g.position.set(1.5, 0, 0);
  mesh(new THREE.CylinderGeometry(.14, .22, 1.5, 24), M.wood, terek, 0, .75); const tc = G(terek); for (let i = 0; i < 9; i++) { const u = i / 8, r = .28 + Math.sin(Math.min(1, u * 1.15 + .12) * Math.PI) * .62; [0, 1, 2].forEach(k => { const a = i * 1.3 + k * 2.09; mesh(ball, M.leaf, tc, Math.cos(a) * r * .42, 1.35 + u * 4.1, Math.sin(a) * r * .42, [r * .78, .62, r * .78]); }); }
  const dash = [...Array(14)].map((_, i) => mesh(new THREE.CapsuleGeometry(.035, .16, 4, 10), M.peach, C)); dash.forEach(d => d.rotation.z = Math.PI / 2);
  // сұрақ: қарақат көзді бас
  const hd = G(P), hs = mat('#dd9b70', { roughness: .6 }); mesh(ball, hs, hd, 0, 0, 0, [1.05, 1, .95]); const hr = mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 1.2), M.ink, hd, 0, .1, -.08, [1.12, 1.03, 1.03]); hr.rotation.x = -.3;
  const berry = mat('#1a1626', { roughness: .12, clearcoat: 1, sheen: 0 }), he = [-1, 1].map(k => { const g = G(hd, k * .36, .02, .86); mesh(ball, berry, g, 0, 0, 0, [.17, .2, .13]); mesh(ball, M.snow, g, -.05, .075, .11, .045); const top = G(g, 0, .19, .02); for (let i = 0; i < 5; i++) { const l = mesh(new THREE.ConeGeometry(.045, .17, 8), M.leaf, top, Math.sin(i * 1.257) * .06, .03, Math.cos(i * 1.257) * .05); l.rotation.z = -Math.sin(i * 1.257) * .9; l.rotation.x = Math.cos(i * 1.257) * .9; } return { g, top }; });
  const hm = mesh(ball, mat('#8d3b32'), hd, 0, -.42, .82, [.2, .07, .06]); [-1, 1].forEach(k => mesh(ball, M.cheek, hd, k * .62, -.25, .7, [.17, .11, .07])); T3.push(hd);
  P.traverse(o => { if (o.isMesh) o.receiveShadow = false; });

  // өлең
  const poem = (id, rows) => { $(id).innerHTML = rows.map(r => r.map(([t, k, n = 1, hot]) => `<span data-t="${w(k, n)}" class="${hot ? 'hot' : ''}">${t}</span>`).join(' ')).join('<br>'); };
  poem('p1', [[['Қақтаған', 'қақтаған'], ['ақ', 'ақ']], [['күмістей', 'күмістей', 1, 1], ['кең', 'кең']], [['маңдайлы,', 'маңдайлы']]]);
  const V1 = $('p1').innerHTML; poem('p1', [[['Аласы', 'аласы'], ['аз', 'аз']], [['қара', 'қара'], ['көзі', 'көзі']], [['нұр', 'нұр'], ['жайнайды.', 'жайнайды']]]); const V2 = $('p1').innerHTML;
  poem('p2', [[['Жіңішке', 'жіңішке'], ['қара', 'қара', 2]], [['қасы', 'қасы'], ['сызып', 'сызып'], ['қойған,', 'қойған']]]); const V3 = $('p2').innerHTML;
  poem('p2', [[['Бір', 'бір'], ['жаңа', 'жаңа']], [['ұқсатамын', 'ұқсатамын']], [['туған', 'туған', 1, 1], ['айды.', 'айды', 1, 1]]]); const V4 = $('p2').innerHTML;
  const line = (T, id, html) => { vis(id, true); if ($(id).dataset.h !== html) { $(id).innerHTML = html; $(id).dataset.h = html; } $(id).querySelectorAll('span').forEach(s => show(s, out(seg(T, +s.dataset.t - .06, .38)))); };

  const c = { s2: w('абай') - .3, s3: w('қақтаған') - .3, s3b: w('аласы') - .15, s4: w('жіңішке') - .2, s4b: w('бір') - .12, s5: w('байқадың') - .45, s5a: w('қақтаған', 2) - .25, s5b: w('қыздың', 2) - .3, s5c: w('ал') - .25, A: w('бір', 2) - .4, B: w('теңеуді') - .45, C: w('бірақ') - .35, q: w('енді') - .4, end: END - TIME.TAIL + .15 };
  const cap = $('cap'), tag = $('tag'), txt = (el, h) => { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } };
  const capt = (T, h, a) => { const k = out(seg(T, a, .4)); txt(cap, h); cap.style.opacity = k; cap.style.transform = `translate(-50%,${(1 - k) * -14}px)`; };
  const label = (T, h, a, ok) => { txt(tag, h); tag.className = ok ? 'ok' : ''; tag.style.opacity = T > a ? 1 : 0; tag.style.transform = `translateX(-50%) scale(${pop(T, a, .4)})`; };

  api.render = T => {
    const w3 = T >= c.A && T < c.B ? 'A' : T >= c.B && T < c.C ? 'B' : T >= c.C && T < c.q ? 'C' : '';
    P.visible = !w3; floor.visible = !!w3; A.visible = w3 === 'A'; B.visible = w3 === 'B'; C.visible = w3 === 'C'; vis('film', !w3 && T < c.end); vis('end', T >= c.end); cap.style.opacity = tag.style.opacity = 0;
    bgs.forEach(b => b.visible = false); T3.forEach(o => o.visible = false); ['abai', 'p1', 'p2', 'kum', 'mk', 'qk', 'quiz'].forEach(i => vis(i, false));
    let cx = 0, cy = 0, cz = 10, ly = 0;
    if (w3 === 'A') {
      const t1 = w('затты'), t2 = w('екінші'), t3 = w('ұқсатып'), t4 = w('теңеу'); aM.scale.setScalar(pop(T, t1)); aB.scale.setScalar(pop(T, t2)); const j = io(seg(T, t3, .6)); [aM, aB].forEach((g, i) => { g.position.x = mix(2.7, 1.95, j) * (i ? 1 : -1); g.position.y = 2.45 + Math.sin(T * 1.8 + i * 1.5) * .1 + Math.sin(j * Math.PI) * .3; g.rotation.y = Math.sin(T * 1.2 + i) * .3; });
      aE.scale.setScalar(pop(T, t3 + .1, .5)); aE.rotation.y = (1 - out(seg(T, t3 + .1, .8))) * 4; drop(al, T, t4 - .1); const z = out(seg(T, c.A, 1.3)); cz = 14.6 - (T - c.A) * .12; cy = mix(5.2, 3.3, z); ly = 2.15; cx = -1 + (T - c.A) * .3; if (T > t1) capt(T, 'Бір зат <b>екінші затқа</b> ұқсайды', t3);
    } else if (w3 === 'B') {
      const t = ['дай', 'дей', 'тай', 'тей'].map(x => w(x)), g1 = w('күмістей', 2) - .25, g2 = w('айдай', 2) - .2, g3 = w('сияқты') - .25, g4 = w('ай') - .15, g5 = w('күміс', 3) - .12;
      cu.forEach((g, i) => { g.visible = T > t[i] - .1 && T < g1; const x = seg(T, t[i] - .1, .5), b = x < .6 ? (x / .6) ** 2 : 1, q = x > .6 ? Math.sin((x - .6) / .4 * Math.PI) * .14 : 0; g.position.set((i - 1.5) * 2.15, .68 + (1 - b) * 5, 0); g.scale.set(1 + q, 1 - q, 1 + q); g.rotation.y = Math.sin(T * 1.3 + i) * .1; });
      const pair = (a, b, x1, x2, t0, tj, t9) => { const v = T > t0 && T < t9; a.visible = b.visible = v; const j = seg(T, tj, .28) ** 2, k = T - tj - .28, sq = k > 0 ? Math.exp(-k * 7) * Math.sin(k * 26) * .1 : 0; a.scale.setScalar(pop(T, t0, .4)); a.position.set(x1 - sq, .68, 0); b.scale.setScalar(pop(T, t0 + .1, .4)); b.position.set(mix(x2 + 2.4, x2, j) + sq, .68 + Math.sin(j * Math.PI) * .5, 0); b.rotation.z = (1 - j) * -.18; };
      pair(ku, kt, -.92, 1.6, g1, w('күмістей', 2) + .1, g2); pair(ay, ad, -.9, .87, g2, w('айдай', 2) + .08, g3); bD.visible = T > g1 && T < g2 || T > g5; bM.visible = T > g2 && T < g3 || T > g4 && T < g5;
      si.visible = T > g3 && (T < g4 || T < g5); se.visible = T > w('секілді') - .1 && T < g4 || T > g5; si.scale.setScalar(pop(T, g3, .45)); se.scale.setScalar(pop(T, w('секілді') - .1, .45)); const m4 = T > g4; si.position.set(m4 ? mix(-2.2, .95, out(seg(T, g4, .4))) : -2.2, .68, 0); se.position.set(T > g5 ? .95 : 2.3, .68, 0);
      const lone = T > g4; bD.position.set(lone ? -2.4 : 0, lone ? .98 : 2.95 + Math.sin(T * 2) * .06, 0); bD.scale.setScalar((lone ? .95 : .8) * pop(T, lone ? g5 : g1, .45)); bD.rotation.y = Math.sin(T * 1.6) * .45; bM.position.set(lone ? -2 : 0, lone ? 1.05 : 2.9 + Math.sin(T * 2) * .06, 0); bM.scale.setScalar(pop(T, lone ? g4 : g2, .45)); bM.rotation.set(0, Math.sin(T * 1.6) * .3, .55);
      cz = 11.6; cy = 2.5; ly = 1.7; cx = Math.sin((T - c.B) * .3) * .6; const h = T < t[0] - .15 ? ['Теңеудің белгілері', c.B + .1] : T < g3 ? ['Теңеудің белгілері: <b>жұрнақтар</b>', c.B + .1] : T < g4 ? ['Теңеудің белгілері: <b>сөздер</b>', g3 - .3] : T < g5 ? ['Ай <b>сияқты</b>', g4 - .1] : ['Күміс <b>секілді</b>', g5 - .1]; capt(T, ...h);
    } else if (w3 === 'C') {
      const a1 = w('асан') - .15, a3 = w('биік') - .05, b0 = w('асан', 2) - .25, b1 = w('теректей') - .1, b2 = w('биік', 2), b3 = w('терек') - .1, away = io(seg(T, b0 - .1, .5)), g = b1 - .1;
      as.g.visible = T > c.C + .25; as.g.scale.setScalar(pop(T, c.C + .3)); us.g.visible = T > c.C + .4 && away < 1; us.g.scale.setScalar(pop(T, c.C + .5)); as.g.position.set(-1.3, 0, 0); us.g.position.set(mix(1.5, 8, away), Math.abs(Math.sin(away * 9)) * .3, 0);
      const up = out(seg(T, b2 - .1, .7)); as.b.scale.set(1 - up * .05, 1 + up * .42, 1); as.hd.scale.set(1, 1 / (1 + up * .42), 1); as.f(T, c.C + .5, 0); us.f(T, c.C + .7, 0); const wv = Math.sin(T * 6) * .15; as.a[0](-.42, as.sh, .1, -1.1, -.3, 1); as.a[1](.42, as.sh, .1, mix(-1.1, .9 + wv, up), -.3, 1); us.a[0](-.42, us.sh, .1, -1.1, -.3, 1); us.a[1](.42, us.sh, .1, -1.1, -.3, 1);
      const k = pop(T, g, .8), sw = T > b3 ? Math.sin((T - b3) * 5) * Math.exp(-(T - b3) * .8) * .07 : Math.sin(T * 1.3) * .01; terek.visible = T > g; terek.position.x = 1.45; terek.scale.set(k, k * (T > b3 ? 1 + Math.sin(seg(T, b3, .6) * Math.PI) * .06 : 1), k); terek.rotation.z = sw;
      const top = 1.36 * 1.3 + 1.65; dash.forEach((d, i) => { d.visible = T > a3 + i * .025 && T < b0; d.position.set(-.6 + i * .24, top, .1); }); const z = io(seg(T, b1, .9)); cz = mix(10.6, 16.8, z); cy = mix(2.8, 3.4, z); ly = mix(2.2, 3.5, z); cx = Math.sin((T - c.C) * .25) * .6;
      if (T < b0) { if (T > a1) capt(T, 'Асан Үсеннен биік', a1); label(T, 'жай салыстыру', w('жай') - .1); } else { capt(T, 'Асан <b>теректей</b> биік', b0 + .1); label(T, 'теңеу', w('теңеу', 3), 1); }
    } else if (T < c.s2) {
      const u = T / c.s2, f = io(seg(T, w('айға') - .1, .55)), mv = io(seg(T, w('маңдай') - .25, .6)), t2 = w('күміске') - .1; pan(dala, 1.05 + u * .05, 0, 0);
      const o = f < .5 ? brow : moon; o.visible = T > .3; o.position.set(mix(.9, -.55, mv), .9 + Math.sin(T * 1.7) * .06, 0); o.scale.setScalar(1.35 * pop(T, .35) * mix(1, .8, mv)); o.rotation.set(0, f < .5 ? f * Math.PI : (f - 1) * Math.PI, mix(0, .5, f)); halo.visible = f > .5; halo.position.set(o.position.x, o.position.y, -.6); halo.scale.setScalar(4.6 * seg(T, w('айға') + .2, .5)); halo.material.opacity = .35;
      disc.visible = T > t2; disc.position.set(2.6, .85 + Math.sin(T * 1.7 + 1) * .06, 0); disc.scale.setScalar(.92 * pop(T, t2)); disc.rotation.set(-.1, Math.sin(T * 1.5) * .5 - .2, 0); gl[0].position.set(2.95, 1.25, 1.1); flash(gl[0], T, t2 + .5, 1.5);
    } else if (T < c.s3) { const u = T - c.s2; pan(qyz, 1.03 + u * .012, -.1 - u * .02, -u * .015); vis('abai', true); show($('abai'), out(seg(T, w('абай') - .1, .5))); }
    else if (T < c.s4) {
      const u = T - c.s3; pan(bet, 1.02 + u * .014, -.05 - u * .015, -.02 * u); line(T, 'p1', T < c.s3b ? V1 : V2); flash(fore, T, w('күмістей'), 3.4, 1.9); fore.material.opacity = .55; eyes.forEach((e, i) => flash(e, T, w('жайнайды') - .1 + i * .12, .7, 1));
    } else if (T < c.s5) {
      const u = T - c.s4, z = 1.34 + u * .012; pan(bet, z, -1.55 - u * .02, -.95); line(T, 'p2', T < c.s4b ? V3 : V4); const m = w('туған') - .1; bl.forEach((g, i) => { const k = seg(T, m + .35 + i * .12, .45); g.visible = k > 0 && T < c.s5; g.scale.set(io(k), 1, 1); }); moon.visible = T > m; moon.position.set(-2.9, 1.95 + Math.sin(T * 1.7) * .05, 0); moon.scale.setScalar(.85 * pop(T, m)); moon.rotation.set(0, 0, .45); halo.visible = moon.visible; halo.position.set(-2.9, 1.95, -.6); halo.scale.setScalar(3.4 * seg(T, m, .6)); halo.material.opacity = .16;
    } else if (T < c.s5a) { const u = T - c.s5; pan(qyz, 1.12 + u * .012, -.35, -.12); }
    else if (T < c.s5b) {
      const u = T - c.s5a, t0 = w('соғып'), hits = [t0, t0 + .38, w('жылтыратқан') + .1]; let sh = 0; hits.forEach(h => { if (T > h) sh += Math.exp(-(T - h) * 9) * Math.sin((T - h) * 60) * .05; }); pan(kumis, 1.05 + u * .014, -.15 - u * .02 + sh, sh * .6);
      vis('kum', true); show($('kum'), out(seg(T, w('қақтаған', 2) - .05, .45))); $('kum').querySelector('small').style.opacity = out(seg(T, t0 - .1, .4)); const px = 2.55, py = -.05;
      spark.forEach((o, i) => { const h = hits[i % 3], q = (T - h) / (.35 + h1(i) * .4); o.visible = q > 0 && q < 1; const an = h1(i + 5) * 6.28, r = (.5 + h1(i + 9) * 1.5) * q; o.position.set(px + Math.cos(an) * r, py + Math.sin(an) * r - q * q * .8, .6); }); gl.forEach((g, i) => { g.position.set(px + [-.75, .55, .1][i], py + [.75, .9, -.5][i], .8); flash(g, T, w('күміс', 2) + i * .22, 1.6, .9); });
    } else if (T < c.A) {
      const b = T >= c.s5c, u = T - c.s5b; pan(bet, 1.04 + u * .01, -.05 - u * .015, -.02);
      if (!b) { vis('mk', true); show($('mk'), out(seg(T, w('маңдайы') - .1, .4))); disc.visible = true; const k = io(seg(T, w('сондай') - .1, .75)); disc.position.set(mix(-.35, 2.42, k), mix(.35, 1.2, k) + Math.sin(k * Math.PI) * .5, 1); disc.scale.setScalar(.78 * pop(T, w('маңдайы') - .1) * (1 - k * .97)); disc.rotation.set(-.1, Math.sin(T * 1.6) * .5 * (1 - k), 0); flash(fore, T, w('жарқын') - .05, 3.8, 1.5); fore.material.opacity = .65; }
      else { vis('qk', true); show($('qk'), out(seg(T, w('қасы', 2) - .1, .4))); const t0 = w('жаңа', 2) - .1, k = io(seg(T, w('айдай') + .1, .8)); moon.visible = T > t0 && k < 1; moon.position.set(mix(-.35, 1.78, k), mix(.4, .73, k) + Math.sin(k * Math.PI) * .7, 1); moon.scale.setScalar(.85 * pop(T, t0) * mix(1, .5, k)); moon.rotation.set(0, 0, mix(.5, .1, k)); bl.forEach((g, i) => { const q = seg(T, w('айдай') + .8 + i * .1, .4); g.visible = q > 0; g.scale.set(io(q), 1, 1); }); }
    } else if (T < c.end) {
      const u = T - c.q, one = w('бірінші') - .05, two = w('екінші', 2) - .05, ans = w('дұрыс'), q2 = w('қарақаттай') - .1, th = ans - 3.2 + .05, left = 3 - (T - th); pan(qar, 1.02 + u * .002, .05, 0); hd.visible = T > one + .3; hd.position.set(-.55, -1.5 + Math.sin(T * 1.9) * .05, 1); hd.scale.setScalar(.88 * pop(T, one + .35) * (T > ans ? 1 + Math.abs(Math.sin((T - ans) * 5)) * .06 * (1 - seg(T, ans, 2)) : 1)); hd.rotation.set(-.05, -.12 + Math.sin(T * 1.1) * .18, Math.sin(T * 1.4) * .05);
      const bk = (T % 2.7) > 2.58 ? .12 : 1, gr = 1 + out(seg(T, q2, .5)) * .35; he.forEach((e, i) => { const k = pop(T, one + .45 + i * .08, .4) * (1 + Math.sin(seg(T, w('қап-қара') - .1, .6) * Math.PI) * .25); e.g.scale.set(k * gr, k * gr * bk, k * gr); e.top.visible = T > q2; e.top.scale.setScalar(pop(T, q2 + i * .1, .45)); flash(gl[i], T, q2 + .3 + i * .12, .8); gl[i].position.set(-.5 + (i ? .36 : -.3), -1.36, 2.1); }); hm.scale.set(.2, T > ans ? .13 : .07, .06);
      vis('quiz', true); show($('qh'), out(seg(T, c.q + .15, .45))); show($('c1'), out(seg(T, one, .45))); show($('c2'), out(seg(T, two, .45))); $('ring').style.opacity = T > th && left > 0 ? 1 : 0; $('rn').textContent = Math.max(1, Math.ceil(left)); $('rc').style.strokeDashoffset = 283 * (1 - cl(left / 3));
      const a = seg(T, ans, .35); $('c1').style.opacity = Math.min($('c1').style.opacity, 1 - a * .55); $('c2').className = 'card' + (T > ans ? ' ok' : ''); $('tick').style.opacity = a; $('tick').style.transform = `scale(${pop(T, ans, .45)})`; $('hw').style.color = T > w('қарақатқа') ? '#ffd9b8' : ''; show($('why'), out(seg(T, w('себебі'), .45)));
    } else { const u = T - c.end; pan(dala, 1.12 + u * .012, 0, 0); $('end').style.opacity = 1; show($('elogo'), out(seg(u, .05, .6))); show($('eurl'), out(seg(u, .4, .6))); show($('etag'), out(seg(u, .7, .6))); }
    $('fade').style.opacity = Math.max(1 - seg(T, 0, .35), seg(T, END - .5, .45)); cam.position.set(cx, cy, cz); cam.lookAt(0, ly, 0); R.render(S, cam);
  };
  Promise.all([...waits, document.fonts.load('700 50px Onest', 'Қарқұңі'), document.fonts.load('600 50px Onest', 'Қарқұңі'), document.fonts.load('500 50px Onest', 'Қарқұңі')]).then(() => { api.cuts = c; api.w = w; api.ready = true; });
});
