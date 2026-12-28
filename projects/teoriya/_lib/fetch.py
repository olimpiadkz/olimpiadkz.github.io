# python3 _lib/fetch.py 04-metafora <generation id> <сессия журналы .jsonl> : ElevenLabs жауабынан дауысты жүктеп, сөз уақытын assets/words.json-ға жазады, мәтінмен салыстырады
import json,re,sys,subprocess
D,ID,LOG=sys.argv[1:];L=open(LOG).read()
u=re.findall(r'https://storage\.googleapis\.com/[^"\\\s]*?'+ID+r'/content\.mp3\?[^"\\\s]+',L)[-1]
subprocess.run(['curl','-sSf','-m','50','-o',D+'/assets/vo_azhar_raw.mp3',u],check=True)
b=[]
for ln in L.split('\n'):
    if ID not in ln or 'start' not in ln: continue
    s=ln.replace('\\','');W=[[a,float(x),float(y)] for a,x,y in re.findall(r'\{"text":"([^"]+)","type":"word","start":([\d.]+),"end":([\d.]+)\}',s) if re.search(r'\w',a)]
    if W and (not b or len(W)<len(b)): b=W
v=[x for x in open(D+'/VO.txt').read().split() if re.search(r'\w',x)];n=lambda x:re.sub(r'\W','',x.lower())
if len(b)>len(v) and b[:len(v)]==b[len(v):2*len(v)]: b=b[:len(v)] # журналда бір жауап бірнеше рет жазылуы мүмкін
print('сөздер',len(b),'мәтінде',len(v),[(a[0],c) for a,c in zip(b,v) if n(a[0])!=n(c)][:8])
if b: json.dump(b,open(D+'/assets/words.json','w'),ensure_ascii=False)
