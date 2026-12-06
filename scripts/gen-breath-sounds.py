# Karın nefesi seslerini üretir: python3 scripts/gen-breath-sounds.py assets/sounds (numpy + ffmpeg gerekir)
import numpy as np, wave, subprocess, os, sys
SR=22050
rng=np.random.default_rng(7)
OUT=sys.argv[1] if len(sys.argv) > 1 else 'assets/sounds'
TMP='/tmp'

def onepole_lp(x, fc):
    # time-varying one-pole low-pass; fc array in Hz
    a=np.exp(-2*np.pi*fc/SR); y=np.empty_like(x); s=0.0
    for i in range(len(x)):
        s=(1-a[i])*x[i]+a[i]*s; y[i]=s
    return y

def pink(n):
    w=rng.standard_normal(n)
    f=np.fft.rfft(w); k=np.arange(len(f)); k[0]=1
    return np.fft.irfft(f/np.sqrt(k), n)

def smooth(t):  # 0..1 -> eased 0..1
    return 0.5-0.5*np.cos(np.pi*np.clip(t,0,1))

def breath(sec, kind):
    n=int(sec*SR); t=np.arange(n)/SR; u=t/sec
    nz=pink(n); nz/=np.abs(nz).max()
    if kind=='in':
        # dolan, derinleşen alış: hafif başlar, gövdeye doğru dolgunlaşır
        env=smooth(u/0.85)*(1-smooth((u-0.9)/0.1))
        fc=350+900*smooth(u)            # giderek açılan tını
        body=onepole_lp(onepole_lp(nz,fc),fc)
        # karına inen his: aşağı doğru kayan yumuşak pes ton (196 -> 98 Hz)
        f=196*2**(-smooth(u)); ph=2*np.pi*np.cumsum(f)/SR
        tone=0.16*np.sin(ph)*smooth(u/0.6)*(1-smooth((u-0.85)/0.15))
        x=body*env*0.9+tone
    else:
        # süzülerek veriş: başta dolgun, uzun ve yavaşça sönen
        env=smooth(u/0.12)*(1-u)**1.6
        fc=1100-800*u
        body=onepole_lp(onepole_lp(nz,fc),fc)
        f=98*np.ones(n); ph=2*np.pi*np.cumsum(f)/SR
        tone=0.12*np.sin(ph)*smooth(u/0.15)*(1-u)**2
        x=body*env*0.8+tone
    return x

def bell(sec=7):
    n=int(sec*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for fr,amp,dec in [(432,1,2.2),(432*2.76,0.35,1.2),(432*5.4,0.15,0.6),(216,0.4,3.0)]:
        x+=amp*np.sin(2*np.pi*fr*t)*np.exp(-t/dec)
    x*=smooth(t/0.01)
    return x/np.abs(x).max()*0.6

def save(name,x):
    x=x/max(1e-9,np.abs(x).max())*0.85 if name!='bell' else x
    w=os.path.join(TMP,name+'.wav')
    with wave.open(w,'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','aac','-b:a','48k',os.path.join(OUT,name+'.m4a')],check=True)

os.makedirs(OUT,exist_ok=True)
PEAK=1.0  # tepede kısa yumuşak geçiş (tutma yok)
for a in [3,4,5,6]:
    ins=breath(a,'in')
    for v in [4,5,6,7,8]:
        gap=np.zeros(int(PEAK*SR))
        # geçişte alışın kuyruğu çok hafifçe sürer
        cyc=np.concatenate([ins,gap,breath(v,'out')])
        cyc[:int(0.02*SR)]*=np.linspace(0,1,int(0.02*SR)); cyc[-int(0.05*SR):]*=np.linspace(1,0,int(0.05*SR))
        save(f'karin-{a}-{v}',cyc)
save('bell',bell())
