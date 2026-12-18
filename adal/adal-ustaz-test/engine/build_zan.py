import re,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(R,'engine','template.html'),encoding='utf-8').read().split('\n')
L=lambda a,b: src[a-1:b]  # 1-based inclusive
head='\n'.join(L(1,104))
head=head.replace('Адал ұстаз: жағдаяттар және күрделі тест','Адал ұстаз: заң мәтіні бойынша тест')
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="«Адал ұстаз» конкурсының қалалық кезеңіне: 410-V (2026 өзгерістерімен), 293-VI, 319-III заңдарының мәтінінен алынған 320+ күрделі тест сұрағы, конспект, сынақ тест.">',head)
head=re.sub(r'(<h1>.*?</h1>\s*<p>).*?(</p>)', r'\1Конкурс ережесінде аталған заңдардың түпнұсқа мәтінінен құрылған күрделі тест: «Сыбайлас жемқорлыққа қарсы іс-қимыл туралы», «Педагог мәртебесі туралы», «Білім туралы» заңдар және педагогтік әдеп. Әр жауапта бап көрсетілген.\2',head,flags=re.S)
head=head.replace('<a href="#konspekt">Жағдаяттар</a>','<a href="#konspekt">Заң конспектісі</a>')
qs=[]
for f in 'ABCD':
    t=open(os.path.join(R,'banks','law',f'q{f}.js'),encoding='utf-8').read().strip().rstrip(',')
    qs.append(t)
topics='''const TOPICS = {
  A: "Сыбайлас жемқорлыққа қарсы заң (410-V)",
  B: "Педагог мәртебесі туралы заң (293-VI)",
  C: "Білім туралы заң (319-III)",
  D: "Заңды қолдану: әдеп және жағдаяттар"
};
/* Әр сұрақта дұрыс жауап — a[0]; көрсеткенде араласады */
const Q = [
'''+',\n'.join(qs)+'\n];\n'
mid='\n'.join(L(173,193)).replace('const K = "adal_test_v2_";','const K = "adal_law_v1_";')
ks=open(os.path.join(R,'engine','ks.html'),encoding='utf-8').read().strip()
rest='\n'.join(L(318,len(src)))
rest=rest.replace('[...by("A").slice(0,10), ...by("B").slice(0,7), ...by("C").slice(0,7), ...by("D").slice(0,6)]','[...by("A").slice(0,12), ...by("B").slice(0,8), ...by("C").slice(0,6), ...by("D").slice(0,4)]')
rest=re.sub(r'Сұрақтар 4 бағыттан алынады:[^<]*','Сұрақтар заңдар бойынша бөлінеді: 410-V — 12, Педагог мәртебесі — 8, Білім туралы — 6, жағдаяттар — 4. Жауаптың дұрыс-бұрыстығы соңында көрсетіледі.',rest)
out=head+'\n\n<script>\n{\n'+topics+'\n'+mid+'\n\n/* ---------- Конспект ---------- */\nconst KS = `'+ks+'`;\n'+rest
open(os.path.join(R,'built','zan-325.html'),'w',encoding='utf-8').write(out)
print(len(out))
