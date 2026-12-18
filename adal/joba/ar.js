/* «Ар ілімі» — ортақ қозғалыс модульдері: бөлшектен құралатын жазу, жазу процесі демосы, QR, пайда болу. */
(function (W) {
  "use strict";
  const RM = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================= 1. Бөлшектер өрісі: ретсіз «шу» бөлшектері бір сөзге жиналады ================= */
  function ArField(canvas, opt) {
    opt = Object.assign({
      text: "Ар", font: "900 {s}px Geologica", fit: 0.82, box: null, max: 4200, mobileMax: 1600,
      colors: ["#f4d58d", "#e3a83f", "#fff1cf", "#c9772f"], dust: 0.12, radius: 110, intro: true
    }, opt || {});
    const ctx = canvas.getContext("2d");
    let W_ = 0, H_ = 0, DPR = 1, P = [], targets = [], raf = 0, running = false, visible = true, t0 = performance.now();
    const mouse = { x: -9999, y: -9999, on: false };

    function box() { return opt.box ? opt.box(W_, H_) : { x: 0, y: 0, w: W_, h: H_ }; }

    function sample() {
      const b = box(), off = document.createElement("canvas");
      const S = 2; // сапалы сынама алу үшін
      off.width = Math.max(1, Math.round(b.w / S)); off.height = Math.max(1, Math.round(b.h / S));
      const o = off.getContext("2d");
      const lines = String(opt.text).split("\n");
      let size = off.height / lines.length * 0.9;
      o.font = opt.font.replace("{s}", size);
      const widest = Math.max(...lines.map(l => o.measureText(l).width));
      if (widest > off.width * opt.fit) size *= off.width * opt.fit / widest;
      o.font = opt.font.replace("{s}", size);
      o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#fff";
      const lh = size * 0.98, y0 = off.height / 2 - (lines.length - 1) * lh / 2;
      lines.forEach((l, i) => o.fillText(l, off.width / 2, y0 + i * lh));
      const d = o.getImageData(0, 0, off.width, off.height).data;
      const pts = [];
      for (let y = 0; y < off.height; y++) for (let x = 0; x < off.width; x++) if (d[(y * off.width + x) * 4 + 3] > 140) pts.push([x, y]);
      const lim = (W_ < 700 ? opt.mobileMax : opt.max);
      const step = Math.max(1, pts.length / lim);
      const out = [];
      for (let i = 0; i < pts.length; i += step) {
        const p = pts[Math.floor(i)];
        out.push([b.x + p[0] * S + (Math.random() - .5) * S, b.y + p[1] * S + (Math.random() - .5) * S]);
      }
      return out;
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      DPR = Math.min(2, W.devicePixelRatio || 1);
      W_ = Math.max(1, r.width); H_ = Math.max(1, r.height);
      canvas.width = Math.round(W_ * DPR); canvas.height = Math.round(H_ * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      retarget(false);
    }

    function mk(x, y) {
      return { x, y, vx: 0, vy: 0, tx: x, ty: y, s: Math.random() < .12 ? 1.9 : (Math.random() < .5 ? 1.25 : .9),
        c: opt.colors[(Math.random() * opt.colors.length) | 0], ph: Math.random() * 6.28, free: false };
    }

    function retarget(scatter) {
      targets = opt.text ? sample() : [];
      if (!targets.length) { // сөз жоқ: бөлшектер тыныш шаңға айналады
        while (P.length < (opt.ambient || 900)) P.push(mk(Math.random() * W_, Math.random() * H_));
        P.forEach(p => { p.free = true; p.tx = Math.random() * W_; p.ty = Math.random() * H_; });
        if (scatter) P.forEach(p => { const a = Math.random() * 6.28, f = 4 + Math.random() * 10; p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f; });
        return;
      }
      const nDust = Math.round(targets.length * opt.dust);
      const need = targets.length + nDust;
      while (P.length < need) {
        const fromChaos = opt.intro && !RM;
        P.push(mk(fromChaos ? Math.random() * W_ : 0, fromChaos ? Math.random() * H_ : 0));
      }
      P.length = need;
      // бөлшектерді жақын нысанаға тағайындау (x бойынша сұрыптау — жылдам әрі әдемі ағын)
      const idx = P.map((p, i) => i).slice(0, targets.length);
      targets.sort((a, b) => a[0] - b[0]);
      idx.sort((a, b) => P[a].x - P[b].x);
      idx.forEach((pi, k) => { const p = P[pi]; p.tx = targets[k][0]; p.ty = targets[k][1]; p.free = false; });
      for (let i = targets.length; i < P.length; i++) { const p = P[i]; p.free = true; p.tx = Math.random() * W_; p.ty = Math.random() * H_; }
      if (scatter) P.forEach(p => { const a = Math.random() * 6.28, f = 6 + Math.random() * 14; p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f; });
      if (RM) { P.forEach(p => { p.x = p.tx; p.y = p.ty; }); draw(performance.now()); }
    }

    function draw(now) {
      ctx.clearRect(0, 0, W_, H_);
      ctx.globalCompositeOperation = "lighter";
      const t = (now - t0) / 1000;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        const tw = .55 + .45 * Math.sin(t * 1.6 + p.ph);
        ctx.globalAlpha = p.free ? .22 * tw : .5 + .5 * tw;
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }

    function step(now) {
      raf = 0;
      if (!running || !visible) return;
      const t = (now - t0) / 1000;
      const k = opt.intro ? Math.min(.055, .004 + t * .02) : .055;
      const R = opt.radius, R2 = R * R;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        if (p.free) {
          p.tx += Math.sin(t * .3 + p.ph) * .25; p.ty -= .18;
          if (p.ty < -10) { p.ty = H_ + 10; p.y = p.ty; p.tx = Math.random() * W_; p.x = p.tx; }
        }
        let ax = (p.tx - p.x) * k, ay = (p.ty - p.y) * k;
        if (mouse.on) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) { const f = (1 - d2 / R2) * 3.2, d = Math.sqrt(d2) || 1; ax += dx / d * f; ay += dy / d * f; }
        }
        // тыныш «тыныс»
        ax += Math.sin(t * 2 + p.ph) * .02; ay += Math.cos(t * 1.7 + p.ph) * .02;
        p.vx = (p.vx + ax) * .86; p.vy = (p.vy + ay) * .86;
        p.x += p.vx; p.y += p.vy;
      }
      draw(now);
      raf = requestAnimationFrame(step);
    }

    function start() { if (RM) return; running = true; if (!raf) raf = requestAnimationFrame(step); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    const host = opt.pointerTarget || canvas;
    host.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; });
    host.addEventListener("pointerleave", () => { mouse.on = false; });
    if ("IntersectionObserver" in W) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && running && !raf) raf = requestAnimationFrame(step); }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && running && !raf) raf = requestAnimationFrame(step); });
    let rt; W.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });

    const ready = (document.fonts && document.fonts.load) ? document.fonts.load(opt.font.replace("{s}", 100), opt.text).catch(() => {}) : Promise.resolve();
    ready.then(() => { resize(); start(); });

    return {
      setText(text) { opt.text = text; retarget(true); },
      scatter() { P.forEach(p => { const a = Math.random() * 6.28, f = 8 + Math.random() * 18; p.vx += Math.cos(a) * f; p.vy += Math.sin(a) * f; }); },
      resize, start, stop
    };
  }

  /* ================= 2. Жазу процесі демосы (платформаның нақты ережесін көрсетеді) ================= */
  const TYPED = "Шәкәрім «ар ілімі» дегенде адамның ішкі сотын айтады. Ешкім көрмей тұрғанда да адал болу – нағыз ерлік. ";
  const PASTED = "Ар-ождан – адамның іс-әрекетін ішкі тұрғыдан бағалайтын адамгершілік сана. Ол адамды жаман қылықтан сақтап, жақсылыққа бастайды. Ақын шығармаларында ар мәселесі әрдайым басты орында тұрады және ол бүгінгі қоғам үшін де өзекті болып қала береді.";

  function writingDemo(root) {
    root.classList.add("wd");
    root.innerHTML =
      '<div class="wd-top" aria-hidden="true"><i></i><i></i><i></i><b>Эссе · «Ар ілімі» · 8-сынып</b><span class="rec">ЖАЗУ ПРОЦЕСІ</span></div>' +
      '<div class="wd-body">' +
        '<div class="wd-text" aria-hidden="true"><span class="t"></span><span class="p"></span><span class="caret"></span></div>' +
        '<div class="wd-side">' +
          '<div class="wd-m"><span>Жазу уақыты</span><b data-k="time">00:00</b></div>' +
          '<div class="wd-m"><span>Пернетақтамен терілді</span><b data-k="typed">0</b></div>' +
          '<div class="wd-m p"><span>Дайын күйінде қойылды</span><b data-k="pasted">0</b></div>' +
          '<div><div class="wd-bar"><i class="bt" style="width:0"></i><i class="bp" style="width:0"></i></div>' +
          '<div class="wd-leg" style="margin-top:9px"><span style="--c:var(--g)">терілген</span><span style="--c:var(--gold)">қойылған</span></div></div>' +
          '<div class="wd-flag" role="status"><b><span class="dot" style="--c:var(--r)"></span>Ауызша тексеру ұсынылады</b>' +
          '<p>Мәтіннің 50%-дан астамы дайын күйінде қойылды. Бұл айып емес: түпкі шешімді мұғалім оқушымен әңгімелескен соң қабылдайды.</p></div>' +
        '</div>' +
      '</div>' +
      '<p class="sr">Демонстрация: оқушы мәтіннің бір бөлігін өзі тереді, қалғанын дайын күйінде қояды. Платформа жазу уақытын, терілген және қойылған таңбаларды санап, мәтіннің жартысынан көбі қойылғанда мұғалімге «Ауызша тексеру» белгісін көрсетеді.</p>';
    const $ = s => root.querySelector(s);
    const tEl = $(".t"), pEl = $(".p"), flag = $(".wd-flag"), bt = $(".bt"), bp = $(".bp");
    const m = k => root.querySelector('[data-k="' + k + '"]');
    let timer = 0, on = false;
    const fmt = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");
    function paint(typed, pasted, sec) {
      m("time").textContent = fmt(sec); m("typed").textContent = typed; m("pasted").textContent = pasted;
      const tot = TYPED.length + PASTED.length;
      bt.style.width = (typed / tot * 100) + "%"; bp.style.width = (pasted / tot * 100) + "%";
    }
    function reset() { tEl.textContent = ""; pEl.textContent = ""; flag.classList.remove("on"); paint(0, 0, 0); }
    function finalState() { tEl.textContent = TYPED; pEl.textContent = PASTED; paint(TYPED.length, PASTED.length, 94); flag.classList.add("on"); }
    function run() {
      reset(); let i = 0, sec = 0;
      const type = () => {
        if (!on) return;
        if (i < TYPED.length) {
          i++; tEl.textContent = TYPED.slice(0, i); sec += .78; paint(i, 0, sec);
          const ch = TYPED[i - 1]; timer = setTimeout(type, ch === " " ? 70 : (".,–".includes(ch) ? 260 : 34 + Math.random() * 30));
        } else timer = setTimeout(paste, 900);
      };
      const paste = () => {
        if (!on) return;
        pEl.textContent = PASTED; paint(TYPED.length, PASTED.length, sec + 2);
        timer = setTimeout(() => { flag.classList.add("on"); timer = setTimeout(() => on && run(), 6500); }, 900);
      };
      timer = setTimeout(type, 600);
    }
    return {
      start() { if (on) return; on = true; if (RM) { finalState(); return; } run(); },
      stop() { on = false; clearTimeout(timer); },
      final: finalState
    };
  }

  /* ================= 3. QR код (qrcode-generator, MIT) ================= */
  function qr(el, url, dark, light) {
    if (!W.qrcode) return;
    const q = W.qrcode(0, "M"); q.addData(url); q.make();
    const n = q.getModuleCount(); let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
    el.innerHTML = '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" role="img" aria-label="QR код: ' + url + '" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="' + (light || "#fff") + '"/><path d="' + d + '" fill="' + (dark || "#16100e") + '"/></svg>';
  }

  /* ================= 4. Сандарды санау ================= */
  function countUp(el, dur) {
    const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    if (RM) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(); dur = dur || 1400;
    const f = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = (to * e).toFixed(dec); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  W.Ar = { ArField, writingDemo, qr, countUp, RM };
})(window);
