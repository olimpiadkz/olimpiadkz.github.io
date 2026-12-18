import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(R,'engine','template.html'),encoding='utf-8').read().split('\n')
L=lambda a,b: src[a-1:b]
head='\n'.join(L(1,104))
T='Адал ұстаз: сыбайлас жемқорлыққа қарсы заңнама және педагогикалық әдеп'
head=head.replace('Адал ұстаз: жағдаяттар және күрделі тест',T)
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="«Адал ұстаз» конкурсына: педагогтік әдеп, кәсіби жауапкершілік (293-VI, 319-III) және академиялық адалдық және № 190 бұйрық (Педагогикалық әдеп қағидалары) бойынша 162 сұрақтық тест, конспект, сынақ тест.">',head)
head=re.sub(r'(<h1>.*?</h1>\s*<p>).*?(</p>)', r'\1Сыбайлас жемқорлыққа қарсы заңнама және педагогикалық әдеп бойынша тест: 410-V Заң (12.06.2026 өзгерістерімен), № 190 Педагогикалық әдеп қағидалары, «Педагог мәртебесі туралы» Заңдағы әдеп нормалары және мектептегі жағдаяттар.\2',head,flags=re.S)
head=head.replace('<a href="#konspekt">Жағдаяттар</a>','<a href="#konspekt">Конспект</a>')
qs=open(os.path.join(R,'banks','sj','q.js'),encoding='utf-8').read().strip().rstrip(',')
topics='''const TOPICS = {
  A: "Сыбайлас жемқорлыққа қарсы іс-қимыл туралы заң (410-V)",
  B: "Педагогикалық әдеп қағидалары және әдеп кеңесі (№ 190)",
  C: "Педагог мәртебесі туралы заң: әдеп және жауапкершілік",
  D: "Жағдаяттар: сыбайлас жемқорлық және әдеп"
};
/* Әр сұрақта дұрыс жауап — a[0]; көрсеткенде араласады */
const Q = [
'''+qs+'\n];\n'
mid='\n'.join(L(173,193)).replace('const K = "adal_test_v2_";','const K = "adal_sj_v1_";')
ks=open(os.path.join(R,'engine','ks3.html'),encoding='utf-8').read().strip()
rest='\n'.join(L(318,len(src)))
rest=rest.replace('[...by("A").slice(0,10), ...by("B").slice(0,7), ...by("C").slice(0,7), ...by("D").slice(0,6)]','[...by("A").slice(0,12), ...by("B").slice(0,8), ...by("C").slice(0,4), ...by("D").slice(0,6)]')
rest=re.sub(r'Сұрақтар 4 бағыттан алынады:[^<]*','Сұрақтар 4 бөлімнен алынады: 410-V Заң — 12, № 190 Әдеп қағидалары — 8, Педагог мәртебесі туралы заң — 4, жағдаяттар — 6. Жауаптың дұрыс-бұрыстығы соңында көрсетіледі.',rest)
out=head+'\n\n<script>\n{\n'+topics+'\n'+mid+'\n\n/* ---------- Конспект ---------- */\nconst KS = `'+ks+'`;\n'+rest

open(os.path.join(R,'built','sybailas-edep-330.html'),'w',encoding='utf-8').write(out)
print(len(out), out.count('by("A").slice(0,9)'), 'Сұрақтар 4 бөлімнен' in out)
# meta сипаттамасын түзету (бастапқы ауыстыру шаблоны сәйкес келмеген)
s2=open(os.path.join(R,'built','sybailas-edep-330.html'),encoding='utf-8').read()
s2=re.sub(r'(claude:search" content=")[^"]*','\\1«Адал ұстаз» конкурсына: Сыбайлас жемқорлыққа қарсы іс-қимыл туралы заң (410-V), № 190 Педагогикалық әдеп қағидалары, Педагог мәртебесі туралы заң бойынша 330 сұрақтық тест, конспект, сынақ тест.',s2,count=1)
open(os.path.join(R,'built','sybailas-edep-330.html'),'w',encoding='utf-8').write(s2)
