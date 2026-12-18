import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(R,'engine','template.html'),encoding='utf-8').read().split('\n')
L=lambda a,b: src[a-1:b]
head='\n'.join(L(1,104))
T='Адал ұстаз: академиялық адалдық және кәсіби жауапкершілік'
head=head.replace('Адал ұстаз: жағдаяттар және күрделі тест',T)
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="«Адал ұстаз» конкурсына: педагогтік әдеп, кәсіби жауапкершілік (293-VI, 319-III) және академиялық адалдық және № 190 бұйрық (Педагогикалық әдеп қағидалары) бойынша 162 сұрақтық тест, конспект, сынақ тест.">',head)
head=re.sub(r'(<h1>.*?</h1>\s*<p>).*?(</p>)', r'\1Педагогтік әдеп, кәсіби жауапкершілік және академиялық адалдық бойынша тест: «Педагог мәртебесі туралы» және «Білім туралы» заңдардың мәтіні, № 190 бұйрық (Педагогикалық әдеп қағидалары, әдеп кеңестері), академиялық адалдық ұғымдары және жағдаяттар.\2',head,flags=re.S)
head=head.replace('<a href="#konspekt">Жағдаяттар</a>','<a href="#konspekt">Конспект</a>')
qs=open(os.path.join(R,'banks','akad','q.js'),encoding='utf-8').read().strip().rstrip(',')
topics='''const TOPICS = {
  A: "Педагогтік әдеп және кәсіби жауапкершілік (293-VI)",
  B: "«Білім туралы» Заң: міндеттер мен жауаптылық",
  C: "Академиялық адалдық: ұғымдар",
  D: "Жағдаяттар: заңды қолдану",
  E: "Педагогикалық әдеп қағидалары және әдеп кеңесі (№ 190)"
};
/* Әр сұрақта дұрыс жауап — a[0]; көрсеткенде араласады */
const Q = [
'''+qs+'\n];\n'
mid='\n'.join(L(173,193)).replace('const K = "adal_test_v2_";','const K = "adal_akad_v1_";')
ks=open(os.path.join(R,'engine','ks2.html'),encoding='utf-8').read().strip()
rest='\n'.join(L(318,len(src)))
rest=rest.replace('[...by("A").slice(0,10), ...by("B").slice(0,7), ...by("C").slice(0,7), ...by("D").slice(0,6)]','[...by("A").slice(0,6), ...by("B").slice(0,4), ...by("C").slice(0,5), ...by("D").slice(0,5), ...by("E").slice(0,10)]')
rest=re.sub(r'Сұрақтар 4 бағыттан алынады:[^<]*','Сұрақтар 5 бөлімнен алынады: заңдағы әдеп және жауапкершілік — 6, Білім туралы заң — 4, академиялық адалдық — 5, жағдаяттар — 5, № 190 Әдеп қағидалары мен әдеп кеңесі — 10. Жауаптың дұрыс-бұрыстығы соңында көрсетіледі.',rest)
out=head+'\n\n<script>\n{\n'+topics+'\n'+mid+'\n\n/* ---------- Конспект ---------- */\nconst KS = `'+ks+'`;\n'+rest

open(os.path.join(R,'built','akad-162.html'),'w',encoding='utf-8').write(out)
print(len(out), out.count('by("A").slice(0,9)'), 'Сұрақтар 4 бөлімнен' in out)
