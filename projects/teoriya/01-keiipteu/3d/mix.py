# дауыс + үзілістер + боран, қар сықыры, домбыра үні (бәрі осы жерде синтезделеді, бөтен музыка жоқ): python3 mix.py <шығу.wav>
import re,subprocess,sys,wave,os,numpy as np
D=os.path.dirname(os.path.abspath(__file__));SR=48000;s=open(D+'/time.js').read()
LEAD=float(re.search(r'LEAD = ([\d.]+)',s)[1]);VO=float(re.search(r'VOICE = ([\d.]+)',s)[1]);P=[(float(a),float(b)) for a,b in re.findall(r'\[([\d.]+), ([\d.]+)\]',s)]
E=lambda v:LEAD+v+sum(b for a,b in P if v>a);N=int((LEAD+VO+sum(b for _,b in P)+3.2)*SR)
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+'/../assets/vo_azhar_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
out=np.zeros(N);cut=[0]+[a for a,_ in P]+[len(v)/SR]
for a,b in zip(cut,cut[1:]):
    x=v[int(a*SR):int(b*SR)].copy();f=int(.008*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);p=int(E(a+1e-4)*SR);out[p:p+len(x)]+=x
out*=10**(-16.5/20)/np.sqrt(np.mean(out[np.abs(out)>.01]**2));out=np.tanh(out*1.05)
R=np.random.default_rng(4);T=np.arange(N)/SR
def band(n,lo,hi):
    X=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);X*=np.exp(-((np.log(np.maximum(f,1))-np.log((lo*hi)**.5))/(np.log(hi/lo)/2))**2);y=np.fft.irfft(X,n);return y/np.abs(y).max()
A,C=E(30.9),E(50.2);env=np.interp(T,[0,1,E(4.6),E(7.8),E(20),A-1,A+.5,C,C+1,N/SR],[.0,.5,.7,1,1,.6,.12,.12,.06,.0])
wind=(band(N,180,700)*(.6+.4*np.sin(T*.7))+.4*band(N,700,1800)*(.5+.5*np.sin(T*.43+1)))*env*.075
fx=np.zeros(N)
def add(t,y,g):
    p=int(t*SR);y=y[:N-p];fx[p:p+len(y)]+=y*g
def crunch(d=.5):
    n=int(d*SR);t=np.arange(n)/SR;y=band(n,900,6000)*np.exp(-t*9)*(np.repeat(R.random(n//240+1),240)[:n]>.45);th=np.sin(2*np.pi*(75*t-28*t*t))*np.exp(-t*12);return y*.8+th*.9
add(E(18.12),crunch(.8),.42)
for q in (25.2,26.2): add(E(q),crunch(.4),.16)
def pluck(f,d=2.6):
    n=int(d*SR);L=int(SR/f);b=R.uniform(-1,1,L);b=np.convolve(np.r_[b,b,b],np.ones(9)/9,'same')[L:2*L];y=np.empty(n)
    for i in range(0,n,L):
        k=min(L,n-i);y[i:i+k]=b[:k];b=.996*(.5*b+.5*np.roll(b,1))
    return y*np.exp(-np.arange(n)/SR*1.1)/np.abs(y).max()
D3=146.83;st=lambda k:D3*2**(k/12);mu=np.zeros(N);seqW=[0,7,12,10,7,3,5,7];seqL=[0,7,12,14,16,12,7,4]
t,i=.2,0
while t<N/SR-3:
    warm=t>A-.3;sq=seqL if warm else seqW;k=sq[i%8];y=pluck(st(k))+.5*pluck(st(k-12 if i%4==0 else k)*1.003);p=int(t*SR);y=y[:N-p];mu[p:p+len(y)]+=y*(.075 if i%4 else .1);t+=.6 if warm else .9;i+=1
add(E(59.1),pluck(st(16),1.8),.22);add(E(59.22),pluck(st(19),1.8),.22);add(E(59.34),pluck(st(24),2),.22)
for q in range(3): add(E(58.6)-3.2+.15+q,pluck(st(24),.5),.12)
# теңгерім: дауыс әрқашан алда; сөйлеп тұрғанда музыка мен әсерлер төмендейді (дыбыс 0,25 с бұрын басылады)
SP=np.abs(out)>.02;k=int(.25*SR);cs=np.r_[0,np.cumsum(SP)];ix=np.arange(N);act=(cs[np.minimum(N,ix+k)]-cs[np.maximum(0,ix-k)]>0).astype(float)
def box(x,k):
    c=np.r_[0,np.cumsum(x)];i=np.arange(len(x));a=np.maximum(0,i-k//2);b=np.minimum(len(x),i+k//2+1);return (c[b]-c[a])/(b-a)
g=box(box(act,k//2),k//2)
MU,WI,FX=.30,.25,.6
bed=mu*MU*(1-.72*g)+wind*WI*(1-.6*g)+fx*FX*(1-.45*g)
rms=lambda x,m:20*np.log10(np.sqrt(np.mean(x[m]**2))+1e-9);talk=SP&(act>0)
print('сөйлегенде дауыс фоннан %.1f дБ жоғары (бұрын %.1f)'%(rms(out,talk)-rms(bed,talk),rms(out,talk)-rms(mu/(1+box(np.abs(out),4800)*4.5)+wind+fx,talk)))
m=out+bed;f=int(.6*SR);m[-f:]*=np.linspace(1,0,f);m*=1.35;m=np.where(np.abs(m)>.6,np.sign(m)*(.6+.32*np.tanh((np.abs(m)-.6)/.32)),m)
w=wave.open(sys.argv[1],'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((m*32767).astype('<i2').tobytes());w.close()
print('ұзақтығы',round(N/SR,2))
