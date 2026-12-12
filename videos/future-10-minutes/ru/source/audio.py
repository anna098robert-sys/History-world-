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
def rainsnd(dur,v=0.06):
    n=noise(dur); return (lp(n,2)*0.7+n*0.15)*v
def thunder(v=0.5):
    d=2.5; n=lp(noise(d),30); t=np.arange(len(n))/SR; return n*np.exp(-t*1.4)*v*3
def strum(v=0.25,base=55):
    out=np.zeros(int(1.6*SR))
    for i,m in enumerate((base,base+7,base+12,base+16,base+19)): add(out,piano(midi(m),1.5,v*0.6),i*0.02)
    return out
music=np.zeros(N); sfx=np.zeros(N)
def honk(dur=0.9,v=0.3):
    t=np.arange(int(dur*SR))/SR; x=np.sign(np.sin(2*np.pi*370*t))+np.sign(np.sin(2*np.pi*466*t))
    return lp(x,6)*np.minimum(1,t/0.02)*np.minimum(1,(dur-t)/0.05)*v
def meow(v=0.2):
    d=0.6; t=np.arange(int(d*SR))/SR; f=600+500*np.sin(np.pi*t/d); x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.4*np.sin(4*np.pi*np.cumsum(f)/SR)
    return x*np.sin(np.pi*t/d)*v
def ticks(dur,v=0.1,rate=1.0):
    out=np.zeros(int(dur*SR)); k=0
    while k*rate<dur: add(out,tick(v*(1 if k%2==0 else 0.7)),k*rate); k+=1
    return out
def street(dur,v=0.05):
    x=lp(noise(dur),20); t=np.arange(len(x))/SR; return x*v*3*np.minimum(1,t/1)*np.minimum(1,(dur-t)/1)
def steps(dur,rate=0.28,v=0.14):
    out=np.zeros(int(dur*SR)); k=0
    while k*rate<dur: add(out,thump(v)*1.0,k*rate); add(out,click(v*0.8),k*rate); k+=1
    return out
def vis_in(t0):
    add(sfx,whoosh(0.9,0.35),t0); add(sfx,bell(midi(88),2.0,0.12),t0+0.1); add(sfx,bell(midi(95),2.0,0.08),t0+0.25)
def vis_out(t0): add(sfx,whoosh(0.6,0.25)[::-1],t0-0.6); add(sfx,pop(0.15),t0)
music=np.zeros(N); sfx=np.zeros(N)
order=[(0,'tension'),(st('title'),'mystery_hit'),(st('package'),'mystery'),(st('vision1'),'light'),(st('school_hall'),'festive'),
       (st('cafe_wide'),'tender'),(st('emma_panic'),'warm'),(st('night_room'),'mystery'),(st('vision_truck'),'tension'),
       (st('clock_959'),'crisis'),(st('note_back'),'mystery'),(st('close_watch')+du('close_watch')*0.5,'crisis'),
       (st('climax_cross'),'none'),(st('after')+1.0,'tender'),(st('epi_door'),'light'),(st('epi_eyes'),'mystery'),(st('outro_q'),'warm'),(T,'end')]
for (a,m),(b,_) in zip(order[:-1],order[1:]):
    if m=='none': continue
    if m=='mystery_hit':
        add(music,dong(0.25),a); add(music,sfx_chime(0.25),a+0.1)
        add(music,pad([midi(50),midi(57),midi(62),midi(65)],b-a+1,0.16,0.3),a); continue
    seg=np.zeros(N); section(m,a,b+1.0,seg)
    t=np.arange(N)/SR; w=np.clip((t-a+0.5)/1.0,0,1)*np.clip((b+0.5-t)/1.0,0,1)
    music+=seg*w
# hook
add(sfx,street(st('title'),0.05),0)
add(sfx,engine(du('hook_truck')+1.0,0.25),st('hook_truck')-0.5); add(sfx,heartbeat(du('hook_truck'),100,0.35),st('hook_truck')); add(sfx,honk(1.2,0.35),st('hook_truck')+du('hook_truck')*0.8); add(sfx,thump(0.5),st('hook_truck')+du('hook_truck')*0.8); vis_in(st('hook_truck'))
add(sfx,click(0.5),st('hook_wind')+0.5); add(sfx,ticks(du('hook_wind'),0.12,0.5),st('hook_wind')); vis_in(st('hook_wind')+du('hook_wind')*0.55)
add(sfx,heartbeat(du('hook_emma'),90,0.4),st('hook_emma'))
add(sfx,ticks(du('hook_watch'),0.18,0.5),st('hook_watch'))
add(sfx,steps(du('hook_run'),0.22,0.16),st('hook_run'))
add(sfx,whoosh(1.0,0.35),st('title')-0.4); add(sfx,sfx_chime(0.3),st('title')+0.3)
# morning
add(sfx,click(0.4),st('package')+2.0); add(sfx,tear_snd(0.3),st('package')+3.0)
add(sfx,pageflip(0.3),st('note')+0.3); add(sfx,ticks(du('note'),0.06,1.0),st('note'))
add(sfx,click(0.5),st('wind')+du('wind')*0.4); add(sfx,ticks(du('wind'),0.14,0.5),st('wind')+du('wind')*0.4)
vis_in(st('vision1')); add(sfx,meow(0.18),st('vision1')+3.5); add(sfx,crash(0.35),st('vision1')+du('vision1')*0.75); vis_out(st('juice_real'))
add(sfx,meow(0.2),st('juice_real')+0.6); add(sfx,crash(0.45),st('juice_real')+1.6); add(sfx,splash(0.25),st('juice_real')+1.7)
add(sfx,sfx_chime(0.2),st('realize')+1.0)
# school
add(sfx,school_bell(2.0,0.15),st('school_hall')); vis_in(st('quiz_vision')); vis_out(st('quiz_real'))
add(sfx,scribble(1.5,0.1),st('quiz_real')+1.5); add(sfx,sfx_chime(0.25),st('quiz_real')+du('quiz_real')-1.5)
add(sfx,door(0.4),st('bucket')+0.8); add(sfx,splash(0.5),st('bucket')+1.2); add(sfx,laugh(2.0,0.15),st('bucket')+2.0)
add(sfx,whoosh(0.5,0.2),st('lily_ninja')+1.0)
for i in range(int(du('rps')*2.2)): add(sfx,pop(0.15),st('rps')+i/2.2)
add(sfx,laugh(1.5,0.12),st('rps_two')+1.0)
# cafe
add(sfx,street(du('cafe_wide')+du('cafe_real')+du('scarf')+20,0.015),st('cafe_wide'))
add(sfx,bell(midi(84),1.5,0.1),st('cafe_wide')+0.3)
vis_in(st('cafe_vision')); add(sfx,sfx_chime(0.2),st('cafe_vision2')+0.5)
add(sfx,heartbeat(du('emma_panic'),110,0.45),st('emma_panic')); vis_out(st('emma_panic'))
add(sfx,rub(1.0,0.12),st('scarf')+1.0)
# night
add(sfx,ticks(du('night_room'),0.05,1.0),st('night_room'))
add(sfx,click(0.5),st('wind2')+0.3); add(sfx,ticks(du('wind2'),0.15,0.5),st('wind2'))
vis_in(st('vision_truck')); add(sfx,engine(du('vision_truck'),0.3),st('vision_truck')+1.0)
add(sfx,honk(1.2,0.35),st('vision_truck')+du('vision_truck')*0.8); add(sfx,thump(0.5),st('vision_truck')+du('vision_truck')*0.8)
vis_out(st('call'))
add(sfx,ring(du('call'),0.1),st('call')); add(sfx,blip(800,0.2),st('voicemail')+0.2); add(sfx,blip(800,0.2),st('voicemail')+du('voicemail')-0.4)
add(sfx,dong(0.25),st('clock_959')); add(sfx,ticks(du('clock_959'),0.18,0.5),st('clock_959'))
add(sfx,door(0.5),st('run_street')); add(sfx,street(du('run_street')+du('run_check')+du('note_back')+du('note_back2')+du('close_watch'),0.04),st('run_street'))
add(sfx,steps(du('run_street')+du('run_check')*0.5,0.24,0.16),st('run_street'))
add(sfx,pageflip(0.3),st('note_back')+0.4)
add(sfx,heartbeat(du('note_back2'),76,0.25),st('note_back2'))
add(sfx,click(0.8),st('close_watch')+du('close_watch')*0.46); add(sfx,thump(0.4),st('close_watch')+du('close_watch')*0.46)
add(sfx,steps(du('close_watch')*0.4+du('run_park'),0.2,0.18),st('close_watch')+du('close_watch')*0.6)
add(sfx,lp(noise(du('run_park')),30)*0.06*3,st('run_park'))
# climax: near-silence, then truck
add(sfx,heartbeat(du('climax_cross'),120,0.5),st('climax_cross')); add(sfx,engine(du('climax_cross')+1.5,0.35),st('climax_cross'))
add(sfx,honk(1.6,0.45),st('pull')+du('pull')*0.3); add(sfx,whoosh(1.2,0.6),st('pull')+du('pull')*0.4)
add(sfx,crash(0.7),st('crush')+du('crush')*0.28); add(sfx,crack(0.5),st('crush')+du('crush')*0.3)
for i in range(8): add(sfx,bell(midi(96+i%3*2),0.6,0.05),st('crush')+du('crush')*0.32+i*0.12)
add(sfx,engine(3.0,0.2)[::-1],st('crush')+du('crush')*0.35)
add(sfx,street(du('after')+du('scarf_give')+du('emma_smile')+du('hug'),0.02),st('after'))
add(sfx,sfx_chime(0.25),st('scarf_give')+du('scarf_give')*0.45); add(sfx,sfx_chime(0.3),st('hug')+0.3)
# epilogue
add(sfx,school_bell(2.0,0.12),st('epi_door')); add(sfx,steps(du('epi_door')*0.8,0.4,0.08),st('epi_door'))
add(sfx,door(0.4),st('epi_stop')+0.6); add(sfx,splash(0.5),st('epi_stop')+1.0)
add(sfx,zap(1.0,0.1),st('epi_eyes')+du('epi_eyes')*0.45); add(sfx,bell(midi(95),2.0,0.12),st('epi_eyes')+du('epi_eyes')*0.45)
add(sfx,ticks(du('epi_gear'),0.12,0.5),st('epi_gear')); add(sfx,dong(0.2),st('epi_gear')+du('epi_gear')-1.5)
add(sfx,pop(0.2),st('outro_q')+0.4)
add(sfx,click(0.6),st('outro_logo')+4.6); add(sfx,sfx_chime(0.25),st('outro_logo')+4.7)
# voice
voice=np.zeros(N)
import scipy.signal as sig
for it in TL.items:
    if it['sp']=='-': continue
    a,sr=sf.read(f"lines/{it['i']:03d}.wav")
    a=sig.resample_poly(a,147,80)
    if False:   # (inner-thought echo from ep1 disabled)
        e=np.zeros(len(a)+int(0.25*SR)); e[:len(a)]+=a; e[int(0.12*SR):int(0.12*SR)+len(a)]+=a*0.35; e[int(0.25*SR):]+=a[:len(e)-int(0.25*SR)]*0.15; a=e
    add(voice,a*0.62,it['start'])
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
