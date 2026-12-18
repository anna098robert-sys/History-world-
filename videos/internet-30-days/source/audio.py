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
def rumble(dur,v=0.3):
    x=lp(noise(dur),60); t=np.arange(len(x))/SR; return x*v*6*np.minimum(1,t/0.5)*np.minimum(1,(dur-t)/0.8)
def glitch_snd(dur=0.4,v=0.15):
    t=np.arange(int(dur*SR))/SR; f=200+rng.integers(0,8)*150
    x=np.sign(np.sin(2*np.pi*f*t))*(np.sin(2*np.pi*23*t)>0)+noise(dur)*0.3
    return x*v*np.minimum(1,(dur-t)/0.05)
def hum(dur,v=0.05):
    t=np.arange(int(dur*SR))/SR; return (np.sin(2*np.pi*60*t)+0.5*np.sin(2*np.pi*120*t))*v*np.minimum(1,t/1)*np.minimum(1,(dur-t)/1)
def beep_monitor(dur,v=0.12):
    out=np.zeros(int(dur*SR)); k=0
    while k*1.0<dur: add(out,blip(1000,v),k*1.0); k+=1
    return out
def shatter(v=0.6):
    out=np.zeros(int(2.5*SR)); add(out,crack(v),0); add(out,crash(v*0.8),0.05)
    for i in range(14): add(out,bell(midi(rng.integers(84,100)),0.8,0.05),0.05+i*0.08)
    return out
music=np.zeros(N); sfx=np.zeros(N)
def bzz(dur=0.5,v=0.25):
    n=int(dur*SR); t=np.arange(n)/SR; return np.sign(np.sin(2*np.pi*150*t))*0.5*v*(np.sin(2*np.pi*18*t)>0)*np.minimum(1,(n-np.arange(n))/(0.02*SR))
def ping(v=0.15,f=1568): return bell(f,0.5,v)
def bark(v=0.3):
    out=np.zeros(int(0.6*SR))
    for k in range(2):
        n=int(0.14*SR); t=np.arange(n)/SR; x=(np.sin(2*np.pi*(420-900*t)*t)+0.5*lp(noise(0.14),3)[:n])*np.exp(-t*18)*v; add(out,x,k*0.25)
    return out
def bikebell(v=0.2): return bell(midi(88),0.8,v)+np.concatenate([np.zeros(int(0.15*SR)),bell(midi(88),0.8,v)])[:int(0.8*SR)]
def crickets(dur,v=0.03):
    n=int(dur*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*4200*t)*(np.sin(2*np.pi*22*t)>0.3)*(np.sin(2*np.pi*0.7*t)>0)*v
def rewind(dur=1.2,v=0.2):
    n=int(dur*SR); t=np.arange(n)/SR; f=300+1800*t/dur; return np.sin(2*np.pi*np.cumsum(f)/SR)*0.3*v+lp(noise(dur),2)[:n]*0.4*v
order=[(0,'mystery'),(st('title'),'mystery_hit'),(st('d1'),'tender'),(st('send'),'tension'),(st('noah_window'),'mystery'),
       (st('d2'),'light'),(st('hall_blush'),'tender'),(st('d3'),'light'),(st('d5'),'warm'),(st('emma_note'),'mystery'),
       (st('d7'),'festive'),(st('curb'),'tender'),(st('d10'),'mystery'),(st('obs_freeze'),'tension'),(st('d15'),'tender'),(st('roof_sad'),'none'),
       (st('d20'),'mystery'),(st('door_apples'),'tension'),(st('conf_leave'),'none'),(st('d25'),'tender'),(st('town_bye'),'warm'),
       (st('d30'),'mystery'),(st('lights_on'),'tension'),(st('msg_text'),'tender'),(st('hands'),'warm'),(T,'end')]
for (a,m),(b,_) in zip(order[:-1],order[1:]):
    if m=='none': continue
    if m=='mystery_hit':
        add(music,dong(0.22),a); add(music,sfx_chime(0.25),a+0.1)
        add(music,pad([midi(53),midi(57),midi(60),midi(65)],b-a+1,0.14,0.3),a); continue
    seg=np.zeros(N); section(m,a,b+1.0,seg)
    t=np.arange(N)/SR; w=np.clip((t-a+0.5)/1.0,0,1)*np.clip((b+0.5-t)/1.0,0,1)
    music+=seg*w
def page(t0,v=0.3): add(sfx,pageflip(v),t0)
def dcard(n): page(st(n)+0.05,0.35); add(sfx,whoosh(0.5,0.18),st(n))
for n in ('d1','d2','d3','d5','d7','d10','d15','d20','d25','d30'): dcard(n)
# hook
add(sfx,crickets(st('hook_rewind'),0.02),0)
add(sfx,ticks(du('hook_phone'),0.04,1.0),st('hook_phone')); add(sfx,glitch_snd(0.4,0.15),st('hook_phone')+du('hook_phone')*0.55)
add(sfx,hum(du('hook_space'),0.05),st('hook_space')); add(sfx,glitch_snd(0.6,0.08),st('hook_space')+du('hook_space')*0.4)
add(sfx,bzz(1.2,0.18),st('hook_vibe')+du('hook_vibe')*0.15); add(sfx,heartbeat(du('hook_vibe'),80,0.25),st('hook_vibe'))
add(sfx,whoosh(1.0,0.3),st('hook_vibe')+du('hook_vibe')*0.85); add(sfx,rewind(du('hook_rewind')*0.8,0.25),st('hook_rewind')+0.3)
add(sfx,dong(0.3),st('title')+0.1); add(sfx,glitch_snd(0.4,0.12),st('title')+1.2)
# day 1
add(sfx,meow(0.12),st('emma_bed')+du('emma_bed')*0.6)
for i in range(3): add(sfx,blip(1400,0.08),st('chat')+0.6+i*1.4)
add(sfx,click(0.35),st('send')+du('send')*0.55); add(sfx,whoosh(0.4,0.15),st('send')+du('send')*0.55)
add(sfx,glitch_snd(0.3,0.12),st('emma_panic')); add(sfx,crickets(du('noah_window')+du('noah_window2'),0.025),st('noah_window'))
# day 2
add(sfx,street(du('street_phones'),0.05),st('street_phones')); add(sfx,rumble(du('router'),0.12),st('router')); add(sfx,click(0.2),st('router')+0.3)
for i in range(5): add(sfx,bzz(0.3,0.1),st('phantom')+0.5+i*1.3)
add(sfx,steps(0.6,0.15,0.12),st('hall_emma')); add(sfx,pop(0.3),st('hall_foot')+du('hall_foot')*0.45); add(sfx,sfx_chime(0.2),st('hall_blush')+0.3)
# day 3
add(sfx,lp(noise(du('cafe_queue')),30)*0.05*3,st('cafe_queue')); add(sfx,beep_monitor(0.6,0.15),st('terminal')+0.3); add(sfx,alarm(0.5,0.08),st('terminal')+0.9)
for i in range(8): add(sfx,bell(midi(96+(i%3)),0.3,0.06),st('terminal')+du('terminal')*0.5+i*0.3)
add(sfx,ticks(du('gps'),0.03,1.0),st('gps'))
add(sfx,street(du('map_wide')+du('map_noah')+du('map_emma')+du('map_noah2')+du('map_flip')+du('numbers'),0.04),st('map_wide'))
add(sfx,rub(0.6,0.2),st('map_flip')+du('map_flip')*0.3); add(sfx,laugh(1.2,0.1),st('map_flip')+du('map_flip')*0.65)
# day 5
add(sfx,street(du('square')+du('notes_close'),0.04),st('square'))
for i in range(5): add(sfx,pageflip(0.2),st('notes_close')+i*0.35)
add(sfx,laugh(1.0,0.06),st('neighbors')+1.0); add(sfx,lp(noise(du('library_full')),40)*0.04*3,st('library_full'))
add(sfx,pageflip(0.25),st('emma_note')+0.3); add(sfx,heartbeat(du('noah_stare'),75,0.25),st('noah_stare'))
# day 7
add(sfx,school_bell(1.5,0.08),st('post_hq')+0.2)
add(sfx,bikebell(0.18),st('bike')+0.4); add(sfx,whoosh(1.5,0.15),st('bike'))
add(sfx,door(0.3),st('delivery')+0.2); add(sfx,splash(0.5),st('puddle')+du('puddle')*0.55); add(sfx,laugh(1.2,0.1),st('puddle')+du('puddle')*0.75)
for i in range(3): add(sfx,bark(0.25),st('dog')+0.6+i*1.8)
add(sfx,bikebell(0.15),st('dog')+2.0); add(sfx,pop(0.25),st('curb_push')+0.3)
# day 10
add(sfx,whoosh(1.0,0.15),st('follow')+0.4); add(sfx,steps(1.0,0.22,0.12),st('obs_caught'))
add(sfx,crickets(du('obs_caught')+du('obs_noah')+du('obs_emma')+du('obs_noah2')+du('obs_freeze'),0.02),st('obs_caught'))
add(sfx,heartbeat(du('obs_freeze'),70,0.35),st('obs_freeze')); add(sfx,dong(0.25),st('obs_freeze')+0.1)
# day 15
add(sfx,crickets(st('d20')-st('roof_wide'),0.015),st('roof_wide'))
add(sfx,laugh(1.4,0.1),st('roof_laugh')+0.1); add(sfx,heartbeat(du('roof_almost'),90,0.3),st('roof_almost'))
add(sfx,sfx_chime(0.3),st('roof_star')+0.3); add(sfx,whoosh(1.2,0.15),st('roof_star')+0.2)
# day 20
add(sfx,thump(0.4),st('room_wait')+du('room_wait')*0.68); page(st('room_wait')+du('room_wait')*0.72)
for i in range(3): page(st('fox_pages')+i*0.9,0.25)
add(sfx,door(0.4),st('door_apples')+0.1)
for i in range(6): add(sfx,thump(0.2),st('door_apples')+du('door_apples')*0.3+i*0.18)
add(sfx,heartbeat(du('conf_emma')+du('conf_noah'),95,0.25),st('conf_emma'))
add(sfx,steps(0.8,0.2,0.14),st('conf_leave')); add(sfx,crash(0.4),st('conf_leave')+du('conf_leave')*0.32)
# day 25
add(sfx,door(0.2),st('doormat')+0.2)
for n in ('letter1','letter3','letter5'): add(sfx,rub(0.5,0.12),st(n)+0.2); add(sfx,scribble(du(n)*0.6,0.05),st(n)+du(n)*0.25)
add(sfx,meow(0.15),st('letter3')+du('letter3')*0.6)
add(sfx,street(du('town_bye'),0.04),st('town_bye'))
# day 30
add(sfx,crickets(st('final_rise')-st('wait30'),0.02),st('wait30')); add(sfx,ticks(du('wait30'),0.04,1.5),st('wait30'))
add(sfx,steps(1.0,0.3,0.1),st('arrive'))
add(sfx,whoosh(1.2,0.3),st('lights_on')+du('lights_on')*0.35); add(sfx,sfx_chime(0.35),st('lights_on')+du('lights_on')*0.38)
for i in range(14): add(sfx,ping(0.07,[1568,1760,2093][i%3]),st('notif')+i*du('notif')*0.75/14)
add(sfx,bzz(1.0,0.2),st('notif')); add(sfx,sfx_chime(0.3),st('notif')+du('notif')*0.76)
add(sfx,bzz(0.8,0.2),st('noah_phone')+0.1); add(sfx,heartbeat(du('msg_reveal'),85,0.3),st('msg_reveal'))
add(sfx,dong(0.25),st('tw_noah')+0.1)
add(sfx,sfx_chime(0.3),st('hands')+0.4); add(sfx,click(0.2),st('phones_off')+0.5); add(sfx,click(0.2),st('phones_off')+0.8)
for i in range(12): add(sfx,bell(midi(84+(i*7)%12),1.2,0.05),st('final_sky')+0.3+i*0.35)
# voice
voice=np.zeros(N)
import scipy.signal as sig
for it in TL.items:
    if it['sp']=='-': continue
    a,sr=sf.read(f"lines/{it['i']:03d}.wav")
    a=sig.resample_poly(a,147,80)
    if False:   # (inner-thought echo from ep1 disabled)
        e=np.zeros(len(a)+int(0.25*SR)); e[:len(a)]+=a; e[int(0.12*SR):int(0.12*SR)+len(a)]+=a*0.35; e[int(0.25*SR):]+=a[:len(e)-int(0.25*SR)]*0.15; a=e
    add(voice,a*0.7,it['start'])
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
