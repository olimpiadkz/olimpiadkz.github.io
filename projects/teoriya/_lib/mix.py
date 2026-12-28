# python3 _lib/mix.py 02-teneu <шығу.wav> : дауыс + үзілістер + жел, домбыра үні, әсерлер (film.json бойынша, бәрі осы жерде синтезделеді)
import json,subprocess,sys,wave,numpy as np
D=sys.argv[1];SR=48000;F=json.load(open(D+'/film.json'));Q=json.load(open(D+'/assets/time.json'));LEAD,VO,P=Q['LEAD'],Q['VOICE'],Q['PAUSES']
E=lambda v:LEAD+v+sum(b for a,b in P if v>a);N=int((LEAD+VO+sum(b for _,b in P)+Q['TAIL'])*SR);at=lambda w,k=1:E([x for x in Q['WORDS'] if x[0]==w][k-1][1]+.001)
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+'/assets/vo_azhar_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
out=np.zeros(N);cut=[0]+[a for a,_ in P]+[len(v)/SR]
for a,b in zip(cut,cut[1:]):
    x=v[int(a*SR):int(b*SR)].copy();f=int(.008*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);p=int(E(a+1e-4)*SR);out[p:p+len(x)]+=x
out*=10**(-16.5/20)/np.sqrt(np.mean(out[np.abs(out)>.01]**2));out=np.tanh(out*1.05)
R=np.random.default_rng(4);T=np.arange(N)/SR
def band(n,lo,hi):
    X=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);X*=np.exp(-((np.log(np.maximum(f,1))-np.log((lo*hi)**.5))/(np.log(hi/lo)/2))**2);y=np.fft.irfft(X,n);return y/np.abs(y).max()
warm=at(*F['warmFrom']);env=np.interp(T,[0,1,warm-1,warm+1,N/SR],[0,.8,.8,.25,0])
wind=(band(N,180,700)*(.6+.4*np.sin(T*.7))+.4*band(N,700,1800)*(.5+.5*np.sin(T*.43+1)))*env*.075*F['wind']
fx=np.zeros(N)
def add(t,y,g):
    p=int(t*SR);y=y[:N-p];fx[p:p+len(y)]+=y*g
def crunch(d=.5):
    n=int(d*SR);t=np.arange(n)/SR;y=band(n,900,6000)*np.exp(-t*9)*(np.repeat(R.random(n//240+1),240)[:n]>.45);th=np.sin(2*np.pi*(75*t-28*t*t))*np.exp(-t*12);return y*.8+th*.9
def pluck(f,d=2.6):
    n=int(d*SR);L=int(SR/f);b=R.uniform(-1,1,L);b=np.convolve(np.r_[b,b,b],np.ones(9)/9,'same')[L:2*L];y=np.empty(n)
    for i in range(0,n,L):
        k=min(L,n-i);y[i:i+k]=b[:k];b=.996*(.5*b+.5*np.roll(b,1))
    return y*np.exp(-np.arange(n)/SR*1.1)/np.abs(y).max()
def tap():
    n=int(.7*SR);t=np.arange(n)/SR;return sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*d) for q,a,d in((2210,.5,14),(3470,.35,18),(5230,.25,26),(940,.4,30)))+band(n,1500,7000)*np.exp(-t*120)*.6
def shine():
    n=int(1.2*SR);t=np.arange(n)/SR;return sum(np.sin(2*np.pi*q*t)*np.exp(-np.maximum(0,t-d)*5)*(t>d) for q,d in((1760,0),(2217,.07),(2637,.14),(3520,.21)))/3
def thud():
    n=int(.35*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(170*t-120*t*t))*np.exp(-t*16)+band(n,300,1500)*np.exp(-t*60)*.4
def river():
    n=int(3.6*SR);t=np.arange(n)/SR;return (band(n,120,900)+.5*band(n,900,4000)*(.6+.4*np.sin(t*9)))*np.clip(t/.6,0,1)*np.clip((3.6-t)/1.2,0,1)*.7
for kind,w,k,o,g in F['sfx']: add(at(w,k)+o,{'tap':tap,'shine':shine,'thud':thud,'river':river}[kind](),g)
D3=146.83;st=lambda k:D3*2**(k/12);mu=np.zeros(N);seqW=[0,7,12,10,7,3,5,7];seqL=[0,7,12,14,16,12,7,4]
t,i=.2,0
while t<N/SR-3:
    warm=t>warm-.3;sq=seqL if warm else seqW;k=sq[i%8];y=pluck(st(k))+.5*pluck(st(k-12 if i%4==0 else k)*1.003);p=int(t*SR);y=y[:N-p];mu[p:p+len(y)]+=y*(.075 if i%4 else .1);t+=.6 if warm else .9;i+=1
many=lambda v:v if isinstance(v[0],list) else [v]
for d in many(F['ding']): x=at(*d);[add(x+.06+.12*q,pluck(st(n),1.8),.22) for q,n in enumerate((16,19,24))]
for d in many(F['think']): x=at(*d)-3.2+.05;[add(x+q,pluck(st(24),.5),.12) for q in range(3)]
# теңгерім: дауыс әрқашан алда; сөйлеп тұрғанда музыка мен әсерлер төмендейді (дыбыс 0,25 с бұрын басылады)
SP=np.abs(out)>.02;k=int(.25*SR);cs=np.r_[0,np.cumsum(SP)];ix=np.arange(N);act=(cs[np.minimum(N,ix+k)]-cs[np.maximum(0,ix-k)]>0).astype(float)
def box(x,k):
    c=np.r_[0,np.cumsum(x)];i=np.arange(len(x));a=np.maximum(0,i-k//2);b=np.minimum(len(x),i+k//2+1);return (c[b]-c[a])/(b-a)
g=box(box(act,k//2),k//2)
MU,WI,FX=F.get('music',.30),F.get('windGain',.25),F.get('fx',.6)
bed=mu*MU*(1-.72*g)+wind*WI*(1-.6*g)+fx*FX*(1-.45*g)
rms=lambda x,m:20*np.log10(np.sqrt(np.mean(x[m]**2))+1e-9);talk=SP&(act>0)
print('сөйлегенде дауыс фоннан %.1f дБ жоғары (бұрын %.1f)'%(rms(out,talk)-rms(bed,talk),rms(out,talk)-rms(mu/(1+box(np.abs(out),4800)*4.5)+wind+fx,talk)))
m=out+bed;f=int(.6*SR);m[-f:]*=np.linspace(1,0,f);m*=1.35;m=np.where(np.abs(m)>.6,np.sign(m)*(.6+.32*np.tanh((np.abs(m)-.6)/.32)),m)
w=wave.open(sys.argv[2],'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((m*32767).astype('<i2').tobytes());w.close()
print('ұзақтығы',round(N/SR,2))
