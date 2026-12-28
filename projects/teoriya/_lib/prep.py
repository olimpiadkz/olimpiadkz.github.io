# python3 _lib/prep.py 02-teneu : film.json ішіндегі үзілістерді («сөз алдында», секунд) дауыстың ең тыныш нүктесіне қойып, assets/time.js жазады
import sys,json,re,subprocess,numpy as np
D=sys.argv[1];F=json.load(open(D+'/film.json'));W=json.load(open(D+'/assets/words.json'));n=lambda s:re.sub(r'[^а-яәғқңөұүһіё-]','',s.lower())
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+'/assets/vo_azhar_raw.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
def at(w,k=1): return [x for x in W if n(x[0])==w][k-1][1]
P=[]
for w,k,d in F['pauses']:
    t=at(w,k);a=int(max(0,t-.45)*16000);b=int((t+.06)*16000);e=np.convolve(v[a:b]**2,np.ones(640)/640,'valid');q=(a+int(np.argmin(e))+320)/16000;P.append([round(q,3),d]);print(w,k,t,'→',round(q,3),'%.0f dB'%(10*np.log10(e.min()+1e-9)))
T=dict(LEAD=F['lead'],PAUSES=P,VOICE=round(len(v)/16000,3),TAIL=F['tail'],WORDS=[[n(x[0]),x[1],x[2]] for x in W])
open(D+'/assets/time.js','w').write('export default '+json.dumps(T,ensure_ascii=False)+'\n');json.dump(T,open(D+'/assets/time.json','w'),ensure_ascii=False)
