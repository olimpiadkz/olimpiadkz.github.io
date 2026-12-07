"""Кадрлардағы жазулардың уақытын Азхардың дауысына сәйкестендіру (дауыс кадрдың 0.3 с-ында басталады)."""
import re, json, subprocess, os
V = "/home/user/tugan-olke/projects/dialekt-6/video"
VO_DELAY = 0.3
dur = {k: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                f"{V}/assets/vo/{k}.mp3"], capture_output=True, text=True).stdout) for k in [f"s{i}" for i in range(1, 9)]}
SCENE = {k: round(v + VO_DELAY + 0.5, 1) for k, v in dur.items()}
# элемент id -> кадр ішіндегі басталу уақыты (дикторға қарап)
CUES = {
    "s2": {"s2-head": 0.2, "s2-a": 2.0, "s2-b": 3.4, "s2-map": 5.3, "s2-pin": 5.8, "s2-ring": 6.0, "s2-lbl": 6.2, "s2-def": 5.8},
    "s3": {"s3-head": 0.2, "s3-sub": 1.6, "s3-c1": 4.0, "s3-c2": 4.6, "s3-c3": 5.3, "s3-c4": 6.4, "s3-row": 8.7, "s3-w1": 8.7, "s3-w2": 10.8},
    "s4": {"s4-head": 0.2, "s4-map": 0.6, "s4-zs": 6.6, "s4-ds": 6.6, "s4-ls": 6.9, "s4-k1": 6.7, "s4-k2": 7.9, "s4-k3": 8.7,
           "s4-k4": 9.6, "s4-zw": 12.8, "s4-dw": 12.8, "s4-lw": 13.1, "s4-k5": 15.7},
    "s5": {"s5-head": 0.2, "s5-line": 3.5, "s5-st1": 4.8, "s5-st2": 5.7, "s5-st3": 6.5, "s5-end": 9.3},
    "s6": {"s6-head": 0.2, "s6-head-i": 0.2, "s6-book": 0.6, "s6-book-i": 0.6, "s6-txt": 1.0, "s6-txt-i": 1.0, "s6-hl1": 2.0,
           "s6-hl2": 7.4, "s6-dict": 8.6, "s6-dict-i": 8.6},
    "s7": {"s7-head": 0.2, "s7-head-i": 0.2, "s7-p1": 1.4, "s7-p1-i": 1.4, "s7-p2": 6.8, "s7-p2-i": 6.8},
    "s8": {"s8-tag": 0.2, "s8-q": 0.3, "s8-q-i": 0.3, "s8-task": 5.4, "s8-task-i": 5.4, "s8-r1": 6.0, "s8-l1": 6.0,
           "s8-r2": 6.4, "s8-l2": 6.4, "s8-r3": 6.8, "s8-l3": 6.8},
}
for sc, cues in CUES.items():
    p = f"{V}/compositions/{sc}.html"; s = open(p).read(); D = SCENE[sc]
    def attr(m):
        i, rest = m.group(1), m.group(2)
        if i not in cues: return m.group(0)
        t = cues[i]
        rest = re.sub(r'data-start="[\d.]+"', f'data-start="{t}"', rest)
        rest = re.sub(r'data-duration="[\d.]+"', f'data-duration="{round(D - t, 2)}"', rest)
        return f'id="{i}"{rest}'
    s = re.sub(r'id="([\w-]+)"([^>]*)', attr, s)
    lines = []
    for ln in s.split("\n"):
        m = re.search(r'tl\.(?:fromTo|to)\("#([\w-]+)"', ln)
        if m and m.group(1) in cues:
            ln = re.sub(r', ([\d.]+)\);\s*$', f', {cues[m.group(1)]});', ln)
        if 'tl.to("#root"' in ln:
            ln = re.sub(r', ([\d.]+)\);\s*$', f', {round(D - 0.4, 2)});', ln)
        ln = re.sub(r'\["#([\w-]+)", [\d.]+\]', lambda m: f'["#{m.group(1)}", {cues.get(m.group(1), 0)}]' if m.group(1) in cues else m.group(0), ln)
        lines.append(ln)
    s = "\n".join(lines)
    if sc == "s3":
        s = s.replace("2 + i * 0.8", "[4.0, 4.6, 5.3, 6.4][i]")
    if sc == "s5":
        s = s.replace('{ scaleX: 1, duration: 6, ease: "none" }', '{ scaleX: 1, duration: 3.2, ease: "none" }')
    open(p, "w").write(s)

# index.html: s1 (мұғалім, аватар орны) + s2..s8 және әр кадрдың дауысы
t = 0.0; hosts = []; audios = []
for i in range(1, 9):
    k = f"s{i}"; D = SCENE[k]
    hosts.append(f'      <div id="{k}" data-composition-id="{k}" data-composition-src="compositions/{k}.html" data-start="{round(t, 2)}" data-duration="{D}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>')
    audios.append(f'      <audio id="vo-{k}" class="clip" src="assets/vo/{k}.mp3" data-start="{round(t + VO_DELAY, 2)}" data-duration="{round(dur[k], 2)}" data-track-index="2" data-volume="1"></audio>')
    t += D
total = round(t, 2)
p = f"{V}/index.html"; s = open(p).read()
s = re.sub(r'data-composition-id="main" data-start="0" data-duration="[\d.]+"', f'data-composition-id="main" data-start="0" data-duration="{total}"', s)
s = re.sub(r'(      <div id="s\d".*\n)+(      <audio .*\n)*', "\n".join(hosts + audios) + "\n", s)
open(p, "w").write(s)
json.dump({"scene": SCENE, "voice": dur, "total": total}, open(f"{V}/timing.json", "w"), indent=1)
print(SCENE, total)
