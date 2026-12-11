import numpy as np, soundfile as sf, timeline as TL, math, random
SR=44100; T=TL.TOTAL+1.0; N=int(T*SR)
rng=np.random.default_rng(1)
def midi(m): return 440*2**((m-69)/12)
def env_ad(n,a=0.01,d=1.0):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*np.exp(-t/d); return e
def piano(f,dur,vel=0.5):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for h in range(1,7): s+=np.sin(2*np.pi*f*h*t*(1+0.0004*h))*(1/h**1.6)*np.exp(-t*(0.9+h*0.6))
    s*=np.minimum(1,t/0.004); fade=np.minimum(1,(n-np.arange(n))/(0.05*SR))
    return s*vel*fade
def bell(f,dur,vel=0.3):
    n=int(dur*SR); t=np.arange(n)/SR
    s=np.sin(2*np.pi*f*t)*np.exp(-t*2.5)+0.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*5)+0.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*9)
    return s*vel*np.minimum(1,t/0.002)
def pad(freqs,dur,vel=0.12,att=1.0):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for f in freqs:
        for d in (-0.15,0.0,0.15):
            ff=f*2**(d/12); s+=np.sin(2*np.pi*ff*t+rng.uniform(0,6))+0.3*np.sin(2*np.pi*2*ff*t)+0.12*np.sin(2*np.pi*3*ff*t)
    e=np.minimum(1,t/att)*np.minimum(1,(dur-t)/att)
    return s*e*vel/len(freqs)/3
def add(buf,x,t0,gain=1.0):
    i=int(t0*SR)
    if i>=len(buf) or i+len(x)<0: return
    j=min(len(buf),i+len(x)); s=max(0,i)
    buf[s:j]+=x[s-i:j-i]*gain
CH={'C':[60,64,67],'G':[55,59,62],'Am':[57,60,64],'F':[53,57,60],'Dm':[50,53,57],'Em':[52,55,59],'E':[52,56,59],'Bb':[58,62,65]}
def section(mood,t0,t1,buf):
    if mood=='mystery': prog,bpm,arp,padv,celesta,bass=['Am','F','Dm','E'],70,False,0.16,True,True
    elif mood=='light': prog,bpm,arp,padv,celesta,bass=['C','G','Am','F'],92,True,0.07,False,True
    elif mood=='tender': prog,bpm,arp,padv,celesta,bass=['F','C','Dm','Bb'],72,True,0.1,True,True
    elif mood=='tension': prog,bpm,arp,padv,celesta,bass=['Dm','Dm','Bb','E'],84,False,0.14,False,True
    elif mood=='festive': prog,bpm,arp,padv,celesta,bass=['C','F','G','C'],112,True,0.06,True,True
    elif mood=='crisis': prog,bpm,arp,padv,celesta,bass=['Dm','Em','Dm','E'],120,False,0.18,False,True
    elif mood=='warm': prog,bpm,arp,padv,celesta,bass=['F','G','Em','Am'],76,True,0.1,False,True
    beat=60/bpm; bar=beat*4; t=t0; k=0
    while t<t1:
        ch=CH[prog[k%len(prog)]]; fr=[midi(m) for m in ch]
        d=min(bar,t1-t)+0.8
        add(buf,pad([f/2 for f in fr]+[fr[0]],d+0.6,padv,att=0.6),t)
        if bass: add(buf,piano(midi(ch[0]-24),bar,0.35 if mood!='crisis' else 0.5),t)
        if arp:
            pat=[0,1,2,1,0+12,2,1,2] if mood!='festive' else [0,2,1,2,0+12,2,1,2]
            for j in range(8):
                tt=t+j*beat/2
                if tt>=t1: break
                m=ch[pat[j]%3]+(12 if pat[j]>=12 else 0)+12
                add(buf,piano(midi(m),beat*2,0.18 if mood!='festive' else 0.15),tt)
        if celesta and k%2==0:
            mel=[ch[2]+24,ch[1]+24,ch[0]+24,ch[1]+24]
            for j,m in enumerate(mel): add(buf,bell(midi(m),2.5,0.06),t+j*beat)
        if mood=='tension' or mood=='crisis':
            for j in range(4 if mood=='tension' else 8):
                add(buf,thump(0.25 if mood=='tension' else 0.35),t+j*(beat if mood=='tension' else beat/2))
            if mood=='tension':
                for j in range(8): add(buf,tick(0.08),t+j*beat/2)
        t+=bar; k+=1
def thump(v):
    n=int(0.35*SR); t=np.arange(n)/SR; f=60*np.exp(-t*8)+40
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*v
def tick(v):
    n=int(0.03*SR); return rng.standard_normal(n)*np.exp(-np.arange(n)/SR*300)*v
def noise(dur): return rng.standard_normal(int(dur*SR))
def lp(x,k=8):
    c=np.cumsum(np.insert(x,0,0)); y=(c[k:]-c[:-k])/k; return np.concatenate([y,np.zeros(k-1)])
def whoosh(dur=0.8,v=0.3):
    x=noise(dur); n=len(x); t=np.arange(n)/n; e=np.sin(np.pi*t)**2
    return lp(x,20)*e*v*3
def sfx_chime(v=0.3):
    out=np.zeros(int(2.5*SR))
    for j,m in enumerate([84,88,91,96]): add(out,bell(midi(m),2.0,v),j*0.07)
    return out
def school_bell(dur=2.0,v=0.2):
    n=int(dur*SR); t=np.arange(n)/SR; am=(np.sin(2*np.pi*25*t)>0)*1.0
    return (np.sin(2*np.pi*1200*t)+0.5*np.sin(2*np.pi*2400*t))*am*v*np.minimum(1,(dur-t)/0.1)
def scribble(dur,v=0.12):
    x=noise(dur); t=np.arange(len(x))/SR; am=(0.5+0.5*np.sin(2*np.pi*7*t+np.sin(2*np.pi*1.3*t)*3))**2
    return (x-lp(x,4))*am*v
def rub(dur,v=0.15):
    x=lp(noise(dur),6); t=np.arange(len(x))/SR; return x*(0.5+0.5*np.sin(2*np.pi*5*t))*v*2
def laugh(dur,v=0.2):
    out=np.zeros(int(dur*SR))
    for p in range(6):
        f0=rng.uniform(180,320); 
        for j in range(int(dur*4)):
            n=int(0.14*SR); t=np.arange(n)/SR
            s=np.sign(np.sin(2*np.pi*f0*t))*0.3+np.sin(2*np.pi*f0*t)
            s=lp(s,6)*np.sin(np.pi*t/0.14)*v*0.4
            add(out,s,j*0.25+rng.uniform(0,0.1))
    return out
def crash(v=0.8):
    n=int(2.5*SR); t=np.arange(n)/SR
    x=noise(2.5)*np.exp(-t*2.5)*0.6+np.sin(2*np.pi*np.cumsum(50*np.exp(-t*3)+30)/SR)*np.exp(-t*2)*1.2
    x+= (noise(2.5)-lp(noise(2.5),3))*np.exp(-t*12)*0.8
    return x*v
def crack(v=0.6):
    out=np.zeros(int(0.8*SR))
    for j in range(5):
        n=int(0.05*SR); add(out,noise(0.05)*np.exp(-np.arange(n)/SR*80),j*0.06+rng.uniform(0,0.03),v)
    return out
def heartbeat(dur,bpm=70,v=0.6):
    out=np.zeros(int(dur*SR)); b=60/bpm; t=0
    while t<dur: add(out,thump(v),t); add(out,thump(v*0.7),t+0.22); t+=b
    return out
def dong(v=0.5):
    n=int(5*SR); t=np.arange(n)/SR; f=110
    s=sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*(0.5+h*0.3)) for h,a in ((1,1),(2.0,0.6),(2.4,0.5),(3.0,0.3),(4.2,0.2)))
    return s*v
def cheer(dur,v=0.25):
    x=lp(noise(dur),3)-lp(noise(dur),40); t=np.arange(len(x))/SR; e=np.minimum(1,t/0.8)*np.minimum(1,(dur-t)/1.0)
    return x*e*v*(1+0.3*np.sin(2*np.pi*3*t))
def engine(dur,v=0.25):
    t=np.arange(int(dur*SR))/SR; f=40+20*np.minimum(1,t/dur)
    s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)); s=lp(s,30)
    e=np.minimum(1,t/1.0)*np.maximum(0,1-np.maximum(0,t-dur+0.6)/0.6)
    return s*e*v
def door(v=0.5):
    n=int(0.4*SR); t=np.arange(n)/SR; return (lp(noise(0.4),10)*3*np.exp(-t*20)+np.sin(2*np.pi*80*t)*np.exp(-t*15))*v
def tear_snd(v=0.4):
    x=noise(0.6); t=np.arange(len(x))/SR; return (x-lp(x,3))*np.minimum(1,t/0.05)*np.exp(-t*3)*v*(0.6+0.4*(rng.random(len(x))>0.5))
def pageflip(v=0.3):
    x=lp(noise(0.35),4); t=np.arange(len(x))/SR; return x*np.sin(np.pi*t/0.35)*v*2
def splash(v=0.4):
    x=lp(noise(1.2),3); t=np.arange(len(x))/SR; return x*np.exp(-t*3)*v*2
def zap(dur,v=0.12):
    x=noise(dur); t=np.arange(len(x))/SR; am=(rng.random(len(x))<0.02)*1.0; am=lp(am,40)*20
    return (x-lp(x,2))*np.clip(am,0,1)*v+np.sign(np.sin(2*np.pi*60*t))*0.03*v*5
def blip(f=1200,v=0.15):
    n=int(0.12*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t)*np.exp(-t*30)*v
def ring(dur,v=0.15):
    t=np.arange(int(dur*SR))/SR; am=((t%0.6)<0.4)*1.0
    return (np.sin(2*np.pi*900*t)*np.sign(np.sin(2*np.pi*20*t)))*am*v*0.5
def alarm(dur,v=0.12):
    t=np.arange(int(dur*SR))/SR; return np.sin(2*np.pi*(700+300*(t*4%1>0.5))*t)*v
def click(v=0.4):
    n=int(0.05*SR); return noise(0.05)*np.exp(-np.arange(n)/SR*150)*v
def pop(v=0.3):
    n=int(0.15*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(400+1600*t/0.15)*t)*np.exp(-t*25)*v

SH={}
for s_ in TL.SHOTS: SH.setdefault(s_['name'],[]).append(s_)
def st(name,k=0): return SH[name][k]['start']
def du(name,k=0): return SH[name][k]['dur']
def groan(dur=1.4,v=0.3,f0=85):
    n=int(dur*SR); t=np.arange(n)/SR
    f=f0*(1+0.08*np.sin(2*np.pi*5*t))*(1-0.15*t/dur)
    ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(ph*k)/k for k in range(1,12))
    x=lp(x+0.3*noise(dur)[:n],4)
    e=np.minimum(1,t/0.15)*np.clip((dur-t)/0.4,0,1)
    return x*e*v
def roar(dur=2.2,v=0.6):
    g=groan(dur,v,70); nz=lp(noise(dur),2)[:len(g)]
    t=np.arange(len(g))/SR; e=np.minimum(1,t/0.05)*np.clip((dur-t)/0.8,0,1)
    return g+nz*e*v*0.9
def siren(dur,v=0.08):
    t=np.arange(int(dur*SR))/SR; f=np.where((t%1.2)<0.6,700,950)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*v
music=np.zeros(N); sfx=np.zeros(N)
order=[(0,'tension'),(st('title'),'mystery_hit'),(st('card_day1'),'light'),(st('lab_fall'),'crisis'),(st('lab_after'),'mystery'),
       (st('text_msg'),'tender'),(st('card_day2'),'light'),(st('bully'),'tension'),(st('news'),'crisis'),(st('emma_video'),'tender'),
       (st('card_day3'),'tension'),(st('roof'),'tender'),(st('lab_night'),'mystery'),(st('emma_think'),'tender'),
       (st('gym_return'),'tension'),(st('gym_two'),'tender'),(st('monitor'),'crisis'),(st('human'),'warm'),(st('epi'),'light'),(st('outro_q'),'warm'),(T,'end')]
for (a,m),(b,_) in zip(order[:-1],order[1:]):
    if m=='mystery_hit':
        add(music,dong(0.25),a); add(music,sfx_chime(0.25),a+0.1)
        add(music,pad([midi(45),midi(52),midi(60),midi(64)],b-a+1,0.16,0.3),a); continue
    seg=np.zeros(N); section(m,a,b+1.0,seg)
    t=np.arange(N)/SR; w=np.clip((t-a+0.5)/1.0,0,1)*np.clip((b+0.5-t)/1.0,0,1)
    music+=seg*w
# hook
add(sfx,siren(st('hook_flash')-0.2,0.05),0.2)
add(sfx,heartbeat(st('title'),80,0.45),0)
add(sfx,groan(1.8,0.35),st('hook_noah')+0.4)
for i in range(6): add(sfx,thump(0.15),st('hook_voss')+i*0.5)
for i in range(3): add(sfx,whoosh(0.3,0.3),st('hook_flash')+i*0.25)
add(sfx,whoosh(1.0,0.35),st('title')-0.3); add(sfx,sfx_chime(0.3),st('title')+0.3); add(sfx,groan(1.5,0.25,95),st('title')+1.2)
for c in ('card_day1','card_day2','card_day3'): add(sfx,whoosh(0.7,0.3),st(c)); add(sfx,dong(0.2),st(c)+0.3)
# day1
add(sfx,school_bell(1.5,0.12),st('lab_wide')+0.2)
add(sfx,zap(du('lab_teacher'),0.04),st('lab_teacher'))
add(sfx,whoosh(0.6,0.3),st('lab_jake')+du('lab_jake')*0.6)
add(sfx,heartbeat(du('lab_fall'),60,0.5),st('lab_fall')); add(sfx,whoosh(du('lab_fall'),0.15),st('lab_fall'))
add(sfx,whoosh(0.5,0.4),st('lab_jump'))
add(sfx,crash(0.9),st('lab_splash')); add(sfx,splash(0.5),st('lab_splash')+0.05); add(sfx,zap(2.0,0.08),st('lab_splash')+0.3)
add(sfx,zap(du('lab_hand'),0.1),st('lab_hand')); add(sfx,dong(0.3),st('lab_hand')+0.3)
add(sfx,groan(1.2,0.2,110),st('mirror')+du('mirror')*0.8)
add(sfx,door(0.4),st('fridge')+0.2)
for tt in (1.3,1.6,2.5,2.8,3.8,4.1): add(sfx,pop(0.25),st('fridge')+tt)
add(sfx,blip(1500,0.2),st('text_msg')+0.4); add(sfx,sfx_chime(0.2),st('text_msg')+3)
# day2
for i in range(int(du('day2_walk')/0.7)): add(sfx,thump(0.14),st('day2_walk')+i*0.7)
add(sfx,groan(2.0,0.4),st('day2_groan')+0.2)
for i in range(int(du('day2_emma')/0.45)): add(sfx,tick(0.12),st('day2_emma')+i*0.45)
add(sfx,scribble(1.5,0.1),st('plan')+0.6); add(sfx,scribble(1.5,0.08),st('plan')+1.7)
add(sfx,sfx_chime(0.2),st('rule1')+0.2); add(sfx,sfx_chime(0.2),st('rule2')+0.2)
for i in range(14): add(sfx,pop(0.12),st('rule2')+i*du('rule2')*0.8/14)
for i in range(int(du('rule3')*4)): add(sfx,thump(0.12),st('rule3')+i*0.25)
add(sfx,whoosh(du('rule3'),0.12),st('rule3')); add(sfx,blip(500,0.15),st('rule3')+0.2)
add(sfx,whoosh(0.6,0.3),st('dodgeball')+0.4); add(sfx,thump(0.7),st('dodgeball')+1.0); add(sfx,cheer(2.5,0.3),st('dodgeball')+2.4)
add(sfx,laugh(2.0,0.15),st('joke')+du('joke')*0.5); add(sfx,groan(1.2,0.2,120),st('joke')+du('joke')*0.55)
add(sfx,thump(0.6),st('bully')+0.8); add(sfx,crash(0.25),st('bully')+0.8)
add(sfx,heartbeat(du('noah_angry'),110,0.5),st('noah_angry')); add(sfx,zap(du('noah_angry'),0.06),st('noah_angry')+1)
add(sfx,roar(2.6,0.75),st('roar')+0.2); add(sfx,crack(0.4),st('roar')+0.5)
for i in range(8): add(sfx,tick(0.3),st('roar')+0.3+i*0.12)
for i in range(4): add(sfx,thump(0.2),st('roar')+1.9+i*0.25)
add(sfx,whoosh(0.5,0.3),st('news')); add(sfx,alarm(1.0,0.06),st('news')+0.2)
for i in range(10): add(sfx,pop(0.12),st('news')+1+i*0.4)
for i in range(6): add(sfx,blip(1200,0.08),st('emma_video')+0.5+i*0.6)
# day3
add(sfx,engine(du('vans'),0.35),st('vans')); add(sfx,siren(du('vans'),0.04),st('vans'))
for i in range(3): add(sfx,door(0.4),st('voss_arrive')+0.4+i*0.4)
for i in range(int(du('voss_arrive')/0.55)): add(sfx,thump(0.15),st('voss_arrive')+i*0.55)
add(sfx,lp(noise(du('roof')+du('roof_two')),2)*0.03,st('roof'))
for i in range(int(du('lab_night')/0.6)): add(sfx,tick(0.1),st('lab_night')+i*0.6)
add(sfx,click(0.4),st('lab_night')+0.2)
for i in range(5): add(sfx,thump(0.3),st('lab_hide')+0.3+i*0.6)
add(sfx,heartbeat(du('lab_hide'),130,0.4),st('lab_hide'))
add(sfx,pageflip(0.35),st('notebook')+0.1); add(sfx,scribble(3.5,0.06),st('notebook')+0.5); add(sfx,dong(0.3),st('notebook')+3.8)
add(sfx,sfx_chime(0.25),st('emma_smile')+1.5)
# climax
add(sfx,heartbeat(du('gym_return'),70,0.35),st('gym_return'))
add(sfx,groan(1.0,0.15,110),st('gym_two')+0.3)
add(sfx,heartbeat(du('gym_confess'),90,0.4),st('gym_confess'))
add(sfx,pop(0.4),st('kiss')+2.0); add(sfx,sfx_chime(0.35),st('kiss')+2.1); add(sfx,heartbeat(du('kiss'),120,0.5),st('kiss'))
M0=st('monitor'); MD=du('monitor')-0.4; tt=0.0
while tt<MD:
    bpm=40+145*(tt/MD)**1.2; add(sfx,blip(1000,0.22),M0+tt); add(sfx,heartbeat(0.5,bpm,0.35),M0+tt); tt+=60/bpm
add(sfx,whoosh(1.4,0.5),st('burst')-0.2); add(sfx,crash(0.6),st('burst')+0.8); add(sfx,sfx_chime(0.4),st('burst')+0.9); add(sfx,dong(0.4),st('burst')+0.9)
for i in range(3): add(sfx,thump(0.3),st('burst')+1.4+i*0.2)
add(sfx,cheer(du('human')+du('human_two'),0.25),st('human')+0.5)
for i in range(6): add(sfx,thump(0.14),st('voss_shock')+3+i*0.5)
add(sfx,door(0.4),st('voss_shock')+du('voss_shock')-0.6)
# ending
add(sfx,school_bell(1.5,0.1),st('epi')+0.3)
add(sfx,door(0.3),st('epi_glow')+0.3); add(sfx,zap(1.5,0.05),st('epi_glow')+du('epi_glow')*0.6)
add(sfx,pop(0.3),st('epi_date')+3.0); add(sfx,cheer(1.5,0.15),st('epi_date')+3.1)
add(sfx,zap(du('epi_jake'),0.05),st('epi_jake'))
add(sfx,pop(0.2),st('outro_q')+0.4); add(sfx,groan(1.0,0.15,110),st('outro_q')+1.5)
add(sfx,click(0.6),st('outro_logo')+4.6); add(sfx,sfx_chime(0.25),st('outro_logo')+4.7)
# voice
voice=np.zeros(N)
import scipy.signal as sig
for it in TL.items:
    if it['sp']=='-': continue
    a,sr=sf.read(f"lines/{it['i']:03d}.wav")
    a=sig.resample_poly(a,147,80)
    if it['sp']=='NT':   # inner thought echo
        e=np.zeros(len(a)+int(0.25*SR)); e[:len(a)]+=a; e[int(0.12*SR):int(0.12*SR)+len(a)]+=a*0.35; e[int(0.25*SR):]+=a[:len(e)-int(0.25*SR)]*0.15; a=e
    add(voice,a,it['start'])
# duck music under voice
venv=lp(np.abs(voice),int(0.15*SR)); venv=np.minimum(1,venv/0.03)
duck=1-0.6*lp(venv,int(0.3*SR))
music*=duck*0.55
sfx*=(1-0.5*lp(venv,int(0.3*SR)))*0.6
# silence at crash aftermath dip handled by 'none'
mix=voice*1.0+music+sfx*0.8
L=mix+0.0; R=mix.copy()
# slight stereo width for music
R=voice+music*0.95+np.roll(music,int(0.012*SR))*0.05+sfx*0.8
st_=np.stack([L,R],1); pk=np.max(np.abs(st_)); st_=np.tanh(st_*1.2)*0.9
# end fade
n=int(1.5*SR); st_[-n:]*=np.linspace(1,0,n)[:,None]
sf.write('mix.wav',st_.astype(np.float32),SR)
print('ok',T,pk)
