# <venv>/bin/python _lib/align.py 04-metafora [test] : ElevenLabs сөз уақытын бермесе, pocketsphinx-пен (тегін, жергілікті) сәйкестендіреді.
# Қазақ әріптері ағылшын фонемаларына жуықталады. test — белгілі words.json-мен салыстыру. (pip install pocketsphinx numpy)
import json,re,sys,subprocess,numpy as np
from pocketsphinx import Decoder,Config,get_model_path
D=sys.argv[1];pcm=subprocess.run(['ffmpeg','-v','error','-i',D+'/assets/vo_azhar_raw.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
W=[x for x in open(D+'/VO.txt').read().split() if re.search(r'\w',x)]
M=dict(zip('аәбвгғдеёжзийікқлмнңоөпрстуұүфхһцчшщыэ',['AA','AE','B','V','G','G','D','EH','Y AO','ZH','Z','IY','Y','IH','K','K','L','M','N','NG','AO','ER','P','R','S','T','UW','UH','UW','F','HH','HH','T S','CH','SH','SH','AH','EH']));M.update({'ю':'Y UW','я':'Y AA','ь':'','ъ':''})
d=Decoder(Config(lm=None,hmm=get_model_path('en-us/en-us'),dict=None,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80))
T=[]
for i,w in enumerate(W):
    k=f'w{i}';T.append(k);d.add_word(k,' '.join(x for x in (M[c] for c in w.lower() if c in M) if x),i==len(W)-1)
d.set_align_text(' '.join(T));d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt()
R=[[W[int(re.match(r'w(\d+)',s.word)[1])],round(s.start_frame/100,3),round((s.end_frame+1)/100,3)] for s in d.seg() if re.match(r'w\d',s.word)]
assert len(R)==len(W),(len(R),len(W))
if len(sys.argv)>2:
    Q=[x for x in json.load(open(D+'/assets/words.json')) if re.search(r'\w',x[0])];e=np.array([a[1]-b[1] for a,b in zip(R,Q)]);a=abs(e)
    print(D,'орташа %.3f, 90%% %.3f, ең үлкен %.3f'%(a.mean(),np.percentile(a,90),a.max()),[(R[i][0],round(float(e[i]),2)) for i in np.argsort(-a)[:8]])
else: json.dump(R,open(D+'/assets/words.json','w'),ensure_ascii=False);print(len(R),' '.join(f'{a[0]}@{a[1]:.2f}' for a in R))
