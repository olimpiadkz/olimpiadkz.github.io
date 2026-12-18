"""Сұрақ банкін тексеру: дұрыс жауап (a[0]) ең ұзын нұсқа болған сұрақтар үлесі.
Қолдану: python3 engine/bias_check.py banks/sj/q.js   (немесе .jsonl)
Мақсат: ≤ ~25%. Әр сұрақта 4 нұсқа, бәрі әртүрлі болуы керек."""
import json, sys, collections
p = sys.argv[1]
qs = [json.loads(l.strip().rstrip(',')) for l in open(p, encoding='utf-8') if l.strip().startswith('[')]
by = collections.defaultdict(lambda: [0, 0])
for i, q in enumerate(qs):
    a = q[2]
    assert len(a) == 4 and len(set(a)) == 4, (i, q[1])
    by[q[0]][1] += 1
    if max(a, key=len) == a[0]:
        by[q[0]][0] += 1
tot = sum(v[0] for v in by.values())
for t, (l, n) in sorted(by.items()):
    print(f"{t}: {l}/{n} ({l*100//n}%)")
print(f"Барлығы: {tot}/{len(qs)} ({tot*100//len(qs)}%)")
