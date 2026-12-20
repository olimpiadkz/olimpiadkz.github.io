import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fonts import css as fontcss
import retime as RT
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS=fontcss()
BASE="""
#root{position:absolute;inset:0;overflow:hidden;background:#05071c;color:#f2f5ff;font-family:'Onest',sans-serif;}
#root .bg{position:absolute;inset:0;background:radial-gradient(ellipse 55% 60% at 18% 30%,rgba(37,99,235,.55) 0%,transparent 70%),radial-gradient(ellipse 50% 55% at 85% 70%,rgba(168,38,200,.5) 0%,transparent 70%),radial-gradient(ellipse 90% 80% at 50% 50%,#0c1446 0%,#05071c 75%);}
#root .floor{position:absolute;left:-30%;width:160%;bottom:-6%;height:52%;background-image:linear-gradient(rgba(129,140,248,.55) 2px,transparent 2px),linear-gradient(90deg,rgba(129,140,248,.55) 2px,transparent 2px);background-size:140px 140px;transform:perspective(800px) rotateX(64deg);transform-origin:50% 100%;-webkit-mask-image:linear-gradient(to top,#000 0%,transparent 80%);mask-image:linear-gradient(to top,#000 0%,transparent 80%);}
#root .fx{position:absolute;inset:0;}
#root .tri{position:absolute;clip-path:polygon(50% 0,100% 100%,0 100%);}
#root .disp{font-family:'Geologica',sans-serif;font-weight:900;letter-spacing:-0.02em;line-height:1.02;}
#root .gold{color:#22d3ee;text-shadow:0 0 28px rgba(34,211,238,.55);}
#root .grad{background:linear-gradient(90deg,#38bdf8,#818cf8 50%,#e14bd8);-webkit-background-clip:text;background-clip:text;color:transparent;}
#root .kick{font-family:'Geologica',sans-serif;font-weight:800;font-size:30px;letter-spacing:0.06em;color:#22d3ee;text-transform:uppercase;}
#root .abs{position:absolute;}
"""
SCENES=[]
FXC=["#22d3ee","#e14bd8","#4ade80","#818cf8","#facc15","#38bdf8"]
def fx(sid, dur, i):
    seed=(i+3)*7919; out=[]; js=[]
    def rnd():
        nonlocal seed
        seed=(seed*1103515245+12345)%2147483648
        return seed/2147483648
    for k in range(11):
        x=int(rnd()*1840); y=int(rnd()*980); sz=int(22+rnd()*46); c=FXC[int(rnd()*len(FXC))]
        if 330<x<1500 and 260<y<760: y=int(60+rnd()*160) if rnd()<.5 else int(800+rnd()*120)
        out.append(f'<div class="tri" id="{sid}-fx{k}" style="left:{x}px;top:{y}px;width:{sz}px;height:{int(sz*1.25)}px;background:linear-gradient(160deg,{c},rgba(5,7,28,.2));opacity:{0.35+rnd()*0.4:.2f}"></div>')
        js.append(f'tl.fromTo("#{sid}-fx{k}",{{y:0,rotation:{int(rnd()*40-20)}}},{{y:{-int(30+rnd()*70)},rotation:{int(rnd()*60-30)},duration:{dur},ease:"none"}},0);')
    return "".join(out), "\n    ".join(js)
def scene(sid, dur, css, html, js):
    i=len(SCENES); PP,dur=RT.pairs(i)
    fxh,fxj=fx(sid,dur,i)
    js=js+"\n    "+fxj+f'\n    tl.fromTo("#{sid} .floor",{{backgroundPosition:"0px 0px"}},{{backgroundPosition:"0px 140px",duration:{dur},ease:"none"}},0);'
    SCENES.append((sid,dur))
    mp="const _P="+json.dumps(PP)+";const T=x=>{for(let k=1;k<_P.length;k++){if(x<=_P[k][0]){const a=_P[k-1],b=_P[k];return a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]);}}return x-_P[_P.length-1][0]+_P[_P.length-1][1];};"
    mp+='["fromTo","to","set"].forEach(m=>{const f=tl[m].bind(tl);tl[m]=(...a)=>{const n=a.length;if(typeof a[n-1]==="number")a[n-1]=T(a[n-1]);return f(...a);};});'
    js="    "+mp+"\n"+js
    doc=f"""<template>
  <style>
{FONTS}
{BASE.replace('#root', '#'+sid)}
{css}
  </style>
  <div id="{sid}" data-composition-id="{sid}" data-width="1920" data-height="1080">
    <div class="bg"></div>
    <div class="floor"></div>
    <div class="fx">{fxh}</div>
{html}
  </div>
  <script>
    (function(){{
    const tl = gsap.timeline({{ paused: true }});
{js}
    window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
"""
    open(f"{P}/compositions/{sid}.html","w").write(doc)

# ---------- S1 morning phone ----------
scene("s1", 8.82, """
#s1 .s1-title{left:150px;top:200px;font-size:150px;}
#s1 .s1-row{left:156px;font-size:42px;color:#aab3d9;display:flex;gap:26px;align-items:baseline;}
#s1 .s1-row b{font-family:'Geologica';font-weight:800;color:#f2f5ff;font-size:46px;}
#s1 .s1-row i{font-style:normal;display:inline-block;width:56px;height:3px;background:#22d3ee;transform:translateY(-12px);}
#s1 .phone{left:1180px;top:96px;width:430px;height:888px;border-radius:64px;background:#0b1030;border:3px solid rgba(56,189,248,.7);box-shadow:0 0 60px rgba(56,189,248,.35),0 40px 80px rgba(0,0,0,.55);overflow:hidden;}
#s1 .notch{left:150px;top:18px;width:130px;height:30px;border-radius:16px;background:#000;}
#s1 .clock{left:0;right:0;top:74px;text-align:center;font-family:'Geologica';font-weight:800;font-size:76px;}
#s1 .date{left:0;right:0;top:166px;text-align:center;font-size:28px;color:#aab3d9;}
#s1 .card{left:22px;right:22px;top:230px;height:620px;border-radius:36px;background:#111a4a;border:2px solid rgba(56,189,248,.12);overflow:hidden;}
#s1 .wt-deg{left:34px;top:40px;font-family:'Geologica';font-weight:900;font-size:150px;}
#s1 .wt-txt{left:40px;top:250px;font-size:32px;color:#aab3d9;line-height:1.35;}
#s1 .wt-row{left:40px;right:40px;top:420px;display:flex;justify-content:space-between;font-family:'Geologica';font-weight:800;font-size:28px;color:#aab3d9;}
#s1 .map-label{left:30px;top:26px;font-family:'Geologica';font-weight:800;font-size:30px;}
#s1 .map-sub{left:30px;top:66px;font-size:28px;color:#aab3d9;}
#s1 .bub{left:28px;max-width:330px;padding:20px 26px;border-radius:26px;font-size:32px;line-height:1.25;}
#s1 .bub.me{background:#a21caf;}
#s1 .bub.ai{background:#141f55;border:2px solid rgba(34,211,238,.6);}
""", """
    <div class="abs disp s1-title grad" id="s1-title">Таңертең.</div>
    <div class="abs s1-row" id="s1-r1" style="top:470px"><i></i><span><b>Телефон</b> ауа райын айтады</span></div>
    <div class="abs s1-row" id="s1-r2" style="top:560px"><i></i><span><b>Карта</b> кептелісті айналып өтеді</span></div>
    <div class="abs s1-row" id="s1-r3" style="top:650px"><i></i><span><b>Аудармашы</b> кез келген тілде сөйлейді</span></div>
    <div class="abs phone" id="s1-phone">
      <div class="abs notch"></div>
      <div class="abs clock">07:30</div>
      <div class="abs date">Дүйсенбі</div>
      <div class="abs card" id="s1-wt">
        <div class="abs wt-deg">+4°</div>
        <svg class="abs" style="left:250px;top:60px" width="140" height="120" viewBox="0 0 140 120"><circle cx="52" cy="48" r="30" fill="#22d3ee"/><path d="M40 98 H118 A24 24 0 0 0 110 52 A34 34 0 0 0 46 64 A18 18 0 0 0 40 98 Z" fill="#f2f5ff"/></svg>
        <div class="abs wt-txt">Бұлтты, кейін ашық.<br>Жел әлсіз.</div>
        <div class="abs wt-row"><span>09:00 +5°</span><span>12:00 +8°</span><span>15:00 +9°</span></div>
      </div>
      <div class="abs card" id="s1-map" style="background:#0d1440">
        <svg class="abs" style="left:0;top:0" width="386" height="620" viewBox="0 0 386 620">
          <g stroke="rgba(56,189,248,.10)" stroke-width="14" fill="none">
            <path d="M0 200 H386"/><path d="M0 330 H386"/><path d="M0 470 H386"/><path d="M90 110 V620"/><path d="M200 110 V620"/><path d="M310 110 V620"/>
          </g>
          <path d="M90 560 V330 H310 V200" stroke="#f0563f" stroke-width="10" fill="none" stroke-dasharray="14 10" opacity=".85"/>
          <path id="s1-route" d="M90 560 V470 H200 V470 H310 V200" stroke="#22d3ee" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="720" stroke-dashoffset="720"/>
          <circle cx="90" cy="560" r="16" fill="#f2f5ff"/><circle id="s1-dest" cx="310" cy="200" r="18" fill="#22d3ee"/>
          <rect x="140" y="306" width="136" height="46" rx="12" fill="#f0563f"/>
        </svg>
        <div class="abs" style="left:150px;top:312px;font-family:'Geologica';font-weight:800;font-size:28px;color:#05071c">кептеліс</div>
        <div class="abs map-label">Мектепке</div>
        <div class="abs map-sub">Жаңа маршрут · 12 мин</div>
      </div>
      <div class="abs card" id="s1-tr">
        <div class="abs map-label">Аударма</div>
        <div class="abs bub me" id="s1-b1" style="top:110px">Қайырлы таң!</div>
        <div class="abs bub ai" id="s1-b2" style="top:230px">Good morning!</div>
        <div class="abs bub ai" id="s1-b3" style="top:350px">Доброе утро!</div>
        <div class="abs bub ai" id="s1-b4" style="top:470px">Günaydın!</div>
      </div>
    </div>
""", """
    tl.fromTo("#s1-title",{x:-40},{x:0,duration:1.2,ease:"power3.out"},0);
    tl.fromTo("#s1-phone",{y:60,rotation:3},{y:0,rotation:0,duration:1.1,ease:"power3.out"},0);
    tl.set(["#s1-map","#s1-tr"],{opacity:0},0);
    tl.fromTo("#s1-wt",{opacity:0,y:30},{opacity:1,y:0,duration:0.5,ease:"power3.out"},0.15);
    tl.fromTo("#s1-r1",{opacity:0,x:-50},{opacity:1,x:0,duration:0.5,ease:"power3.out"},2.05);
    tl.fromTo("#s1-r2",{opacity:0,x:-50},{opacity:1,x:0,duration:0.5,ease:"power3.out"},3.35);
    tl.fromTo("#s1-r3",{opacity:0,x:-50},{opacity:1,x:0,duration:0.5,ease:"power3.out"},5.6);
    tl.to("#s1-r1",{opacity:0.45,duration:0.3},3.35);
    tl.to("#s1-r2",{opacity:0.45,duration:0.3},5.6);
    tl.to("#s1-wt",{opacity:0,x:-60,duration:0.3,ease:"power2.in"},3.2);
    tl.fromTo("#s1-map",{opacity:0,x:60},{opacity:1,x:0,duration:0.4,ease:"power3.out"},3.4);
    tl.fromTo("#s1-route",{strokeDashoffset:720},{strokeDashoffset:0,duration:1.6,ease:"power2.inOut"},3.7);
    tl.fromTo("#s1-dest",{scale:0.4,transformOrigin:"50% 50%"},{scale:1,duration:0.4,ease:"back.out(2)"},5.2);
    tl.to("#s1-map",{opacity:0,x:-60,duration:0.3,ease:"power2.in"},5.45);
    tl.fromTo("#s1-tr",{opacity:0,x:60},{opacity:1,x:0,duration:0.4,ease:"power3.out"},5.6);
    ["#s1-b1","#s1-b2","#s1-b3","#s1-b4"].forEach((b,i)=>tl.fromTo(b,{opacity:0,scale:0.85,transformOrigin:"0% 50%"},{opacity:1,scale:1,duration:0.35,ease:"back.out(1.8)"},5.9+i*0.55));
""")

# ---------- S2 AI entered ----------
lines="".join(f'<div class="abs ray" id="s2-l{i}" style="top:{y}px;left:0;width:1920px"></div>' for i,y in enumerate([150,300,780,930]))
scene("s2", 2.96, """
#s2 .ray{height:2px;background:linear-gradient(90deg,transparent,#22d3ee 50%,transparent);}
#s2 .t1{left:0;right:0;top:330px;text-align:center;font-size:96px;color:#aab3d9;}
#s2 .t2{left:0;right:0;top:450px;text-align:center;font-size:150px;}
""", f"""
    {lines}
    <div class="abs disp t1" id="s2-a">Жасанды интеллект өмірімізге</div>
    <div class="abs disp t2" id="s2-b"><span class="gold" id="s2-g">білдіртпей</span> кірді</div>
""", """
    tl.fromTo("#s2-a",{opacity:0,y:24},{opacity:1,y:0,duration:0.45,ease:"expo.out"},0.05);
    tl.fromTo("#s2-b",{opacity:0,scale:1.12},{opacity:1,scale:1,duration:0.5,ease:"expo.out"},1.6);
    [0,1,2,3].forEach(i=>tl.fromTo("#s2-l"+i,{scaleX:0},{scaleX:1,duration:1.2,ease:"power2.out"},0.2+i*0.15));
""")

# ---------- S3 classroom docs ----------
def rows(pre,n,top):
    w=[92,100,86,97,70,94,60,88]
    return "".join(f'<div class="abs row" id="{pre}{i}" style="top:{top+i*44}px;width:{w[i%8]*4}px"></div>' for i in range(n))
scene("s3", 8.8, """
#s3 .h{left:150px;top:170px;font-size:112px;}
#s3 .list{left:156px;top:470px;font-size:60px;line-height:1.5;}
#s3 .list div{color:#4a5385;}
#s3 .doc{width:560px;height:700px;border-radius:28px;background:#f2f5ff;color:#0b1030;box-shadow:0 0 0 3px rgba(34,211,238,.6),0 0 60px rgba(56,189,248,.35),0 30px 70px rgba(0,0,0,.55);}
#s3 .doc .dt{left:44px;top:40px;font-family:'Geologica';font-weight:900;font-size:52px;}
#s3 .doc .ds{left:46px;top:110px;font-size:30px;color:#5b6390;}
#s3 .row{left:46px;height:14px;border-radius:7px;background:#b8c2ea;transform-origin:0 50%;}
#s3 .math{left:46px;top:190px;font-family:'Geologica';font-weight:800;font-size:54px;color:#0b1030;line-height:1.5;}
#s3 .timer{left:1290px;top:70px;padding:16px 30px;border-radius:20px;background:#a21caf;box-shadow:0 0 40px rgba(225,75,216,.6);font-family:'Geologica';font-weight:800;font-size:56px;}
#s3 .stamp{left:156px;top:780px;text-shadow:0 0 30px rgba(34,211,238,.6);font-family:'Geologica';font-weight:900;font-size:84px;color:#22d3ee;}
""", f"""
    <div class="abs disp h" id="s3-h">Ол <span class="grad">оқушының</span><br>да қолында.</div>
    <div class="abs list"><div id="s3-w1">эссе</div><div id="s3-w2">баяндама</div><div id="s3-w3">есептің шешімі</div></div>
    <div data-layout-allow-overlap class="abs doc" id="s3-d1" style="left:1080px;top:200px"><div class="abs dt">Эссе</div><div class="abs ds">Ғылым және адам</div>{rows("s3-a",10,190)}</div>
    <div data-layout-allow-overlap class="abs doc" id="s3-d2" style="left:1130px;top:230px"><div class="abs dt">Баяндама</div><div class="abs ds">12 слайд</div>
      <div class="abs" style="left:46px;top:190px;width:468px;height:230px;border-radius:16px;background:#a21caf"></div>{rows("s3-b",5,450)}</div>
    <div data-layout-allow-overlap class="abs doc" id="s3-d3" style="left:1180px;top:260px"><div class="abs dt">Есептің шешімі</div><div class="abs ds">№ 4, алгебра</div>
      <div class="abs math"><div id="s3-m1">x² − 5x + 6 = 0</div><div id="s3-m2">D = 25 − 24 = 1</div><div id="s3-m3" style="color:#a21caf">x = 2;  x = 3</div></div></div>
    <div class="abs timer" id="s3-timer">00:<span id="s3-sec">60</span></div>
    <div class="abs stamp" id="s3-stamp">1 минут</div>
""", """
    tl.fromTo("#s3-h",{opacity:0,y:40},{opacity:1,y:0,duration:0.6,ease:"power3.out"},0.0);
    tl.set(["#s3-d1","#s3-d2","#s3-d3","#s3-stamp"],{opacity:0},0);
    tl.fromTo("#s3-timer",{opacity:0,scale:0.8},{opacity:1,scale:1,duration:0.4,ease:"back.out(2)"},3.3);
    const o={v:60};
    tl.fromTo(o,{v:60},{v:0,duration:T(7.3)-T(3.4),ease:"none",onUpdate:()=>{document.querySelector("#s3-sec").textContent=String(Math.round(o.v)).padStart(2,"0");}},3.4);
    const deal=(d,t,r)=>tl.fromTo(d,{opacity:0,y:-500,rotation:r*3},{opacity:1,y:0,rotation:r,duration:0.55,ease:"power3.out"},t);
    deal("#s3-d1",3.6,-4); deal("#s3-d2",4.5,2); deal("#s3-d3",5.75,-1);
    tl.fromTo("#s3-w1",{color:"#4a5385"},{color:"#f2f5ff",duration:0.2},3.62);
    tl.fromTo("#s3-w2",{color:"#4a5385"},{color:"#f2f5ff",duration:0.2},4.52);
    tl.fromTo("#s3-w3",{color:"#4a5385"},{color:"#f2f5ff",duration:0.2},5.8);
    for(let i=0;i<10;i++) tl.fromTo("#s3-a"+i,{scaleX:0},{scaleX:1,duration:0.18,ease:"none"},3.9+i*0.06);
    for(let i=0;i<5;i++) tl.fromTo("#s3-b"+i,{scaleX:0},{scaleX:1,duration:0.18,ease:"none"},4.9+i*0.07);
    ["#s3-m1","#s3-m2","#s3-m3"].forEach((m,i)=>tl.fromTo(m,{opacity:0,x:-20},{opacity:1,x:0,duration:0.25,ease:"power2.out"},6.15+i*0.3));
    tl.fromTo("#s3-stamp",{opacity:0,scale:1.6,rotation:-6},{opacity:1,scale:1,rotation:-6,duration:0.25,ease:"back.out(2.2)"},7.1);
""")

# ---------- S4 question ----------
scene("s4", 7.88, """
#s4 .a{left:150px;top:300px;font-size:130px;}
#s4 .b{left:150px;top:300px;font-size:110px;color:#aab3d9;transform-origin:0 0;}
#s4 .q{left:150px;top:420px;font-size:170px;}
#s4 .ul{left:0;bottom:-6px;height:10px;width:100%;background:#22d3ee;transform-origin:0 50%;}
""", """
    <div class="abs disp a" id="s4-a">Бұл — үлкен<br>мүмкіндік.</div>
    <div class="abs disp b" id="s4-b"><span id="s4-b1">Бірақ</span><br><span id="s4-b2">жауапты машина тапса…</span></div>
    <div class="abs disp q" id="s4-q"><span id="s4-q1">Ойлауды</span> <span id="s4-q2" class="gold" style="position:relative;display:inline-block">кім<span class="abs ul" id="s4-ul"></span></span><br><span id="s4-q3">үйренеді?</span></div>
""", """
    tl.fromTo("#s4-a",{opacity:0,x:-60},{opacity:1,x:0,duration:0.6,ease:"power3.out"},0.05);
    tl.to("#s4-a",{opacity:0,y:-80,duration:0.4,ease:"power2.in"},2.45);
    tl.fromTo("#s4-b1",{opacity:0,y:30},{opacity:1,y:0,duration:0.4,ease:"expo.out"},2.5);
    tl.fromTo("#s4-b2",{opacity:0,y:30},{opacity:1,y:0,duration:0.45,ease:"power3.out"},4.3);
    tl.to("#s4-b",{scale:0.42,y:-170,opacity:0.8,duration:0.5,ease:"power3.inOut"},5.4);
    tl.fromTo("#s4-q1",{opacity:0,y:60},{opacity:1,y:0,duration:0.45,ease:"expo.out"},5.9);
    tl.fromTo("#s4-q2",{opacity:0,scale:1.5},{opacity:1,scale:1,duration:0.4,ease:"expo.out"},6.45);
    tl.fromTo("#s4-q3",{opacity:0,y:60},{opacity:1,y:0,duration:0.45,ease:"expo.out"},6.8);
    tl.fromTo("#s4-ul",{scaleX:0},{scaleX:1,duration:0.4,ease:"power3.out"},6.75);
""")

# ---------- S5 grade vs knowledge, trust ----------
scene("s5", 10.02, """
#s5 .cap{left:150px;top:120px;font-size:84px;}
#s5 .note{left:156px;top:236px;font-size:28px;color:#aab3d9;}
#s5 .base{left:150px;top:840px;width:1620px;height:3px;background:rgba(56,189,248,.3);}
#s5 .bar{width:300px;border-radius:12px 12px 0 0;transform-origin:50% 100%;}
#s5 .bl{font-family:'Geologica';font-weight:800;font-size:54px;width:300px;text-align:center;top:856px;}
#s5 .side{left:1100px;top:440px;font-size:56px;line-height:1.3;width:700px;}
#s5 .node{width:300px;height:300px;border-radius:50%;border:4px solid #22d3ee;box-shadow:0 0 50px rgba(34,211,238,.45);display:flex;align-items:center;justify-content:center;font-family:'Geologica';font-weight:800;font-size:52px;top:330px;background:#111a4a;}
#s5 .half{top:478px;height:8px;width:330px;background:#22d3ee;}
#s5 .trust{left:0;right:0;top:390px;text-align:center;font-family:'Geologica';font-weight:900;font-size:64px;color:#22d3ee;}
#s5 .foot{left:0;right:0;top:760px;text-align:center;font-size:60px;}
""", """
    <div id="s5-pa">
      <div class="abs disp cap" id="s5-cap">Көшірілген <span class="grad">мәтін</span></div>
      <div class="abs note" id="s5-note">шартты бейне, нақты дерек емес</div>
      <div class="abs base"></div>
      <div class="abs bar" id="s5-bar1" style="left:300px;top:280px;height:560px;background:linear-gradient(180deg,#a5b4fc,#4f46e5);box-shadow:0 0 50px rgba(99,102,241,.55)"></div>
      <div class="abs bar" id="s5-bar2" style="left:720px;top:680px;height:160px;background:linear-gradient(180deg,#67e8f9,#0891b2);box-shadow:0 0 50px rgba(34,211,238,.6)"></div>
      <div class="abs bl" style="left:300px">Баға</div>
      <div class="abs bl gold" style="left:720px">Білім</div>
      <div class="abs side" id="s5-s1">бағаны <b class="disp">көтереді</b></div>
      <div class="abs side" id="s5-s2" style="top:600px">білімді — <b class="disp gold">жоқ</b></div>
    </div>
    <div id="s5-pb">
      <div class="abs node" id="s5-n1" style="left:250px">Мұғалім</div>
      <div class="abs node" id="s5-n2" style="left:1370px">Оқушы</div>
      <div class="abs half" id="s5-h1" style="left:600px"></div>
      <div class="abs half" id="s5-h2" style="left:990px"></div>
      <div class="abs trust" id="s5-trust">сенім</div>
      <div class="abs foot" id="s5-foot">әлсірей бастайды</div>
    </div>
""", """
    tl.fromTo("#s5-cap",{opacity:0,x:-40},{opacity:1,x:0,duration:0.5,ease:"power3.out"},0.05);
    tl.fromTo("#s5-note",{opacity:0},{opacity:1,duration:0.4},0.4);
    tl.fromTo("#s5-bar1",{scaleY:0.18},{scaleY:1,duration:1.1,ease:"power3.out"},2.2);
    tl.fromTo("#s5-bar2",{scaleY:0.6},{scaleY:1,duration:0.6,ease:"power2.out"},2.2);
    tl.fromTo("#s5-s1",{opacity:0,x:40},{opacity:1,x:0,duration:0.45,ease:"power3.out"},2.3);
    tl.fromTo("#s5-s2",{opacity:0,x:40},{opacity:1,x:0,duration:0.45,ease:"power3.out"},4.0);
    tl.to("#s5-pa",{opacity:0,x:-120,duration:0.35,ease:"power2.in"},5.3);
    tl.set("#s5-pb",{opacity:0},0);
    tl.to("#s5-pb",{opacity:1,duration:0.01},5.6);
    tl.fromTo("#s5-n1",{x:-200},{x:0,duration:0.6,ease:"power3.out"},5.6);
    tl.fromTo("#s5-n2",{x:200},{x:0,duration:0.6,ease:"power3.out"},5.75);
    tl.fromTo("#s5-h1",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:0.5,ease:"power2.out"},6.2);
    tl.fromTo("#s5-h2",{scaleX:0,transformOrigin:"100% 50%"},{scaleX:1,duration:0.5,ease:"power2.out"},6.2);
    tl.fromTo("#s5-trust",{opacity:0,y:20},{opacity:1,y:0,duration:0.4,ease:"power3.out"},7.25);
    tl.to("#s5-h1",{rotation:12,transformOrigin:"0% 50%",x:-12,backgroundColor:"#f0563f",duration:0.5,ease:"power2.in"},7.75);
    tl.to("#s5-h2",{rotation:-12,transformOrigin:"100% 50%",x:12,backgroundColor:"#f0563f",duration:0.5,ease:"power2.in"},7.75);
    tl.to("#s5-trust",{color:"#f0563f",opacity:0.75,duration:0.5},7.75);
    tl.fromTo("#s5-foot",{opacity:0,y:20},{opacity:1,y:0,duration:0.45,ease:"power3.out"},7.8);
""")

# ---------- S6 ban overrun ----------
chips=[("Эссе дайын",120,140,-1),("Аударма дайын",1340,120,1),("Есеп шығарылды",160,820,-1),("Конспект жасалды",1250,860,1),
       ("Презентация дайын",620,70,-1),("Жауап табылды",1420,480,1),("Мәтін қысқартылды",90,470,-1),("Сурет салынды",760,870,1),
       ("Шығарма жоспары",1050,260,1),("Тест жауаптары",380,300,-1),("Хат жазылды",1030,700,1),("Баяндама дайын",330,650,-1)]
ch="".join(f'<div data-layout-allow-overlap class="abs chip" id="s6-c{i}" style="left:{x}px;top:{y}px"><span class="dot"></span>ЖИ · {t}</div>' for i,(t,x,y,d) in enumerate(chips))
scene("s6", 7.36, """
#s6 .stamp{left:560px;top:380px;width:800px;height:280px;border:14px solid #f0563f;border-radius:26px;display:flex;align-items:center;justify-content:center;font-family:'Geologica';font-weight:900;font-size:190px;color:#f0563f;letter-spacing:0.04em;}
#s6 .chip{padding:22px 32px;border-radius:22px;background:#111a4a;border:2px solid rgba(56,189,248,.55);font-size:36px;white-space:nowrap;box-shadow:0 18px 40px rgba(0,0,0,.5);}
#s6 .dot{display:inline-block;width:16px;height:16px;border-radius:50%;background:#22d3ee;margin-right:16px;}
#s6 .veil{position:absolute;inset:0;background:#05071c;}
#s6 .big{left:150px;font-size:150px;}
""", f"""
    <div data-layout-allow-overlap class="abs stamp" id="s6-stamp">ТЫЙЫМ</div>
    {ch}
    <div class="veil" id="s6-veil"></div>
    <div class="abs disp big" id="s6-t1" style="top:200px">Ертең де.</div>
    <div class="abs disp big" id="s6-t2" style="top:380px">Бүрсігүні де.</div>
    <div class="abs big" id="s6-t3" style="top:640px;font-size:64px;font-family:'Onest'">ЖИ <span class="gold" style="font-family:'Geologica';font-weight:900">жанымызда</span> болады.</div>
""", f"""
    tl.fromTo("#s6-stamp",{{opacity:0.5,scale:1.5,rotation:-8}},{{opacity:1,scale:1,rotation:-8,duration:0.2,ease:"back.out(2.2)"}},0);
    const C={[[x,y,d] for (t,x,y,d) in chips]};
    C.forEach((c,i)=>tl.fromTo("#s6-c"+i,{{opacity:0,x:c[2]*260}},{{opacity:1,x:0,duration:0.4,ease:"power3.out"}},1.0+i*0.2));
    tl.to("#s6-stamp",{{opacity:0.25,scale:0.92,duration:1.6,ease:"power1.inOut"}},1.6);
    tl.fromTo("#s6-veil",{{opacity:0}},{{opacity:0.9,duration:0.35,ease:"power2.out"}},3.45);
    tl.fromTo("#s6-t1",{{opacity:0,x:-60}},{{opacity:1,x:0,duration:0.45,ease:"expo.out"}},3.55);
    tl.fromTo("#s6-t2",{{opacity:0,x:-60}},{{opacity:1,x:0,duration:0.45,ease:"expo.out"}},4.38);
    tl.fromTo("#s6-t3",{{opacity:0,y:20}},{{opacity:1,y:0,duration:0.45,ease:"power3.out"}},5.05);
""")

# ---------- S7 new task ----------
scene("s7", 11.08, """
#s7 .k{left:150px;top:150px;font-size:110px;}
#s7 .h{left:150px;top:330px;font-size:120px;}
#s7 .adal{position:relative;display:inline-block;}
#s7 .ul{left:0;bottom:-4px;height:12px;width:100%;background:#22d3ee;transform-origin:0 50%;}
#s7 .qrow{left:150px;top:640px;display:flex;gap:90px;font-family:'Geologica';font-weight:800;font-size:92px;}
#s7 .br{left:150px;top:780px;width:1330px;height:24px;border:6px solid #22d3ee;border-top:none;border-radius:0 0 14px 14px;transform-origin:0 0;}
#s7 .open{left:150px;top:830px;white-space:nowrap;font-family:'Geologica';font-weight:900;font-size:86px;color:#22d3ee;}
""", """
    <div class="abs disp k" id="s7-k">Мектептің жаңа міндеті</div>
    <div class="abs disp h" id="s7-h">ЖИ-ді <span class="adal gold" id="s7-adal">адал<span class="abs ul" id="s7-ul"></span></span> қолдануды<br>үйрету</div>
    <div class="abs qrow"><span id="s7-q1">Не үшін?</span><span id="s7-q2">Қашан?</span><span id="s7-q3">Қалай?</span></div>
    <div class="abs br" id="s7-br"></div>
    <div class="abs open" id="s7-open">ашық айту</div>
""", """
    tl.fromTo("#s7-k",{opacity:0,y:40},{opacity:1,y:0,duration:0.6,ease:"power3.out"},0.2);
    tl.to("#s7-k",{scale:0.36,transformOrigin:"0% 0%",y:-60,color:"#22d3ee",duration:0.5,ease:"power3.inOut"},3.4);
    tl.fromTo("#s7-h",{opacity:0,y:50},{opacity:1,y:-60,duration:0.6,ease:"power3.out"},3.8);
    tl.fromTo("#s7-adal",{color:"#f2f5ff"},{color:"#22d3ee",duration:0.25},4.72);
    tl.fromTo("#s7-ul",{scaleX:0},{scaleX:1,duration:0.45,ease:"power3.out"},4.72);
    tl.fromTo("#s7-q1",{opacity:0,y:40},{opacity:1,y:0,duration:0.35,ease:"expo.out"},6.74);
    tl.fromTo("#s7-q2",{opacity:0,y:40},{opacity:1,y:0,duration:0.35,ease:"expo.out"},7.5);
    tl.fromTo("#s7-q3",{opacity:0,y:40},{opacity:1,y:0,duration:0.35,ease:"expo.out"},8.14);
    tl.fromTo("#s7-br",{scaleX:0},{scaleX:1,duration:0.5,ease:"power2.out"},8.8);
    tl.fromTo("#s7-open",{opacity:0,scale:1.3},{opacity:1,scale:1,duration:0.4,ease:"expo.out"},9.0);
""")

# ---------- S8 Abai (light) ----------
scene("s8", 8.48, """
#s8{background:#05071c;color:#f2f5ff;}

#s8 .who{left:150px;top:140px;font-family:'Geologica';font-weight:800;font-size:40px;color:#e14bd8;letter-spacing:.04em;}
#s8 .quote{left:140px;top:230px;font-family:'Cormorant Garamond';font-style:italic;font-weight:500;font-size:200px;line-height:1.04;color:#c4b5fd;text-shadow:0 0 40px rgba(167,139,250,.55);transform-origin:0 0;}
#s8 .src{left:150px;top:690px;font-size:32px;color:#aab3d9;}
#s8 .t1{left:150px;top:640px;font-size:100px;color:#f2f5ff;}
#s8 .t2{left:150px;top:790px;font-size:100px;color:#f2f5ff;}
#s8 .ar{color:#22d3ee;text-shadow:0 0 30px rgba(34,211,238,.6);position:relative;display:inline-block;}
#s8 .ul{left:0;bottom:2px;height:12px;width:100%;background:#22d3ee;transform-origin:0 50%;}
""", """
    <div class="abs who" id="s8-who">АБАЙ</div>
    <div class="abs quote" id="s8-q"><span id="s8-w1">Талап,</span> <span id="s8-w2">еңбек,</span><br><span id="s8-w3">терең ой</span></div>
    <div class="abs src" id="s8-src">«Ғылым таппай мақтанба»</div>
    <div class="abs disp t1" id="s8-t1">Құрал өзгерді.</div>
    <div class="abs disp t2" id="s8-t2">Бірақ <span class="ar">ар<span class="abs ul" id="s8-ul"></span></span> өзгерген жоқ.</div>
""", """
    tl.fromTo("#s8-who",{opacity:0,x:-30},{opacity:1,x:0,duration:0.4,ease:"power3.out"},0.02);
    tl.fromTo("#s8-w1",{opacity:0,y:30},{opacity:1,y:0,duration:0.45,ease:"power3.out"},1.04);
    tl.fromTo("#s8-w2",{opacity:0,y:30},{opacity:1,y:0,duration:0.45,ease:"power3.out"},1.8);
    tl.fromTo("#s8-w3",{opacity:0,y:30},{opacity:1,y:0,duration:0.45,ease:"power3.out"},2.52);
    tl.fromTo("#s8-src",{opacity:0},{opacity:1,duration:0.4},3.0);
    tl.to("#s8-src",{opacity:0,duration:0.25},4.6);
    tl.to("#s8-q",{scale:0.5,duration:0.6,ease:"power3.inOut"},4.6);
    tl.fromTo("#s8-t1",{opacity:0,y:40},{opacity:1,y:-60,duration:0.5,ease:"power3.out"},4.84);
    tl.fromTo("#s8-t2",{opacity:0,y:40},{opacity:1,y:-60,duration:0.5,ease:"power3.out"},5.9);
    tl.fromTo("#s8-ul",{scaleX:0},{scaleX:1,duration:0.45,ease:"power3.out"},6.58);
""")

# ---------- S9 end card ----------
scene("s9", 7.8, """
#s9 .em{left:860px;top:110px;width:200px;height:236px;}
#s9 .name{left:0;right:0;top:390px;text-align:center;font-size:170px;}
#s9 .sub{left:0;right:0;top:590px;text-align:center;font-family:'Cormorant Garamond';font-style:italic;font-weight:500;font-size:60px;color:#c4b5fd;}
#s9 .mot{left:0;right:0;top:700px;text-align:center;font-family:'Geologica';font-weight:800;font-size:58px;}
#s9 .foot{left:0;right:0;top:880px;text-align:center;font-size:32px;color:#aab3d9;}
#s9 .url{left:0;right:0;top:936px;text-align:center;font-family:'Geologica';font-weight:800;font-size:32px;color:#22d3ee;}
""", """
    <img class="abs em" id="s9-em" src="assets/emblem.svg" alt="">
    <div class="abs disp name" id="s9-name">Ар <span class="grad">ілімі</span></div>
    <div class="abs sub" id="s9-sub">адал сөз алаңы</div>
    <div class="abs mot" id="s9-mot">Адалдық сабақтан басталады.</div>
    <div class="abs foot" id="s9-foot">«Жаңа ғасыр» №175 гимназия · Алсай Мәулен Нұрқатұлы</div>
    <div class="abs url" id="s9-url">olimpiadkz.github.io/adal</div>
""", """
    tl.fromTo("#s9-em",{opacity:0,y:-30,scale:0.9},{opacity:1,y:0,scale:1,duration:0.6,ease:"power3.out"},0.1);
    tl.fromTo("#s9-name",{opacity:0,scale:1.15},{opacity:1,scale:1,duration:0.55,ease:"expo.out"},0.85);
    tl.fromTo("#s9-sub",{opacity:0},{opacity:1,duration:0.5},1.3);
    tl.fromTo("#s9-mot",{opacity:0,y:24},{opacity:1,y:0,duration:0.5,ease:"power3.out"},2.02);
    tl.fromTo(["#s9-foot","#s9-url"],{opacity:0},{opacity:1,duration:0.6,stagger:0.2},3.0);
""")

# ---------- captions ----------
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'new_words.json')))
abs_w=[]
for k,(t,a,b) in enumerate(W):
    li=RT.line_of(k); abs_w.append([t,round(a+RT.NEW_OFF[li],3),round(b+RT.NEW_OFF[li],3),li])
# line 2 first sentence replaced: «Ол оқушының да қолында.» spliced at 11.85 s
rep=[["Ол",11.85,12.17,2],["оқушының",12.25,12.81,2],["да",12.89,12.97,2],["қолында.",13.01,13.69,2]]
abs_w=abs_w[:19]+rep+abs_w[23:]
chunks=[]; cur=[]
for w in abs_w:
    cur.append(w)
    if len(cur)>=5 or w[0][-1] in ".?!:»" or (len(cur)>=3 and w[0][-1]==","):
        chunks.append(cur); cur=[]
if cur: chunks.append(cur)
last_scene_start=RT.NEW_START[8]
groups=""; cj=[]
for gi,c in enumerate(chunks):
    st=c[0][1]
    if st>=last_scene_start-0.05: continue
    nxt=chunks[gi+1][0][1] if gi+1<len(chunks) else c[-1][2]+0.4
    en=min(nxt, c[-1][2]+0.6, last_scene_start)
    spans=""
    for wi,(t,a,b,li) in enumerate(c):
        wid=f"cw{gi}_{wi}"
        spans+=f'<span id="{wid}">{t}</span> '
        cj.append(f'tl.set("#{wid}",{{color:"#22d3ee",textShadow:"0 0 24px rgba(34,211,238,.8)"}},{a});')
        cj.append(f'tl.set("#{wid}",{{color:"#ffffff",textShadow:"0 2px 12px rgba(0,0,0,.9)"}},{b});')
    groups+=f'      <div class="clip grp" id="cg{gi}" data-start="{st}" data-duration="{round(en-st,3)}" data-track-index="0">{spans.strip()}</div>\n'
TOTAL0=RT.NEW_TOTAL
cap=f"""<template>
  <style>
{FONTS}
#cap{{position:absolute;inset:0;}}
#cap .grp{{position:absolute;left:160px;right:160px;top:968px;text-align:center;font-family:'Geologica',sans-serif;font-weight:800;font-size:42px;line-height:1.2;color:#ffffff;text-shadow:0 2px 12px rgba(0,0,0,.9);white-space:nowrap;}}
  </style>
  <div id="cap" data-composition-id="cap" data-width="1920" data-height="1080">
{groups}  </div>
  <script>
    (function(){{
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join("    "+x for x in cj)}
    window.__timelines["cap"] = tl;
    }})();
  </script>
</template>
"""
open(f"{P}/compositions/cap.html","w").write(cap)

# ---------- root ----------
starts=RT.NEW_START
TOTAL=RT.NEW_TOTAL
hosts=""
for (sid,dur),st in zip(SCENES,starts):
    hosts+=f'''      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{st}" data-duration="{dur}" data-track-index="0" data-track-kind="graphics" data-width="1920" data-height="1080"></div>\n'''
root=f"""<!doctype html>
<html lang="kk">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>Ар ілімі — ЖИ және оқудағы адалдық</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #05071c; }}
      #root {{ width: 100%; height: 100%; position: relative; }}
      #progress {{ position: absolute; left: 0; bottom: 0; width: 1920px; height: 6px; z-index: 20; }}
      #progress-fill {{ width: 100%; height: 100%; background: #22d3ee; transform-origin: 0 50%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1920" data-height="1080">
{hosts}      <div id="cap" data-composition-id="cap" data-composition-src="compositions/cap.html" data-start="0" data-duration="{TOTAL}" data-track-index="1" data-track-kind="captions" data-width="1920" data-height="1080"></div>
      <audio id="vo" class="clip" src="assets/vo.mp3" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/music.mp3" data-start="0" data-duration="{TOTAL}" data-track-index="3" data-volume="0.09" data-fade-in="1.5" data-fade-out="3"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
open(f"{P}/index.html","w").write(root)
print("ok", len(SCENES))
