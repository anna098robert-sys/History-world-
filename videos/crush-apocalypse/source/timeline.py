import json, numpy as np, soundfile as sf, os
from script import LINES, subtext
FPS=24
durs=json.load(open(os.path.join(os.path.dirname(__file__) or '.','durs.json')))
PRE={ 'title':0.0 }
EXTRA_AFTER={'apoc_wide':0.3,'apoc_city':0.2,'apoc_emma_close':0.4,'apoc_shatter':0.0,'title':4.5,'noah_sky':0.5,'noah_talk':0.6,'glitch_two':0.5,'msg_1':0.8,'msg_2':0.8,'lab_door':1.2,'tank_reveal':0.3,'tank_close':1.0,'emma_shock':0.5,'noah_cold':0.8,'vale_plead':0.6,'key_close':0.6,'emma_think':1.0,'clock_316':1.2,'sky_crack':0.6,'apoc_run':0.5,'noah_truth':0.6,'choice':1.4,'key_drop':1.4,'final_hug':1.4,'white_out':0.0,'hospital_wake':0.4,'noah_sad':0.6,'curtain':0.3,'noah_shock':0.4,'emma_wink':0.8,'cliff_screen':2.5,'outro_logo':5.0}
LEAD=1.2
items=[]; t=LEAD; cur=None
for i,(sp,txt,shot) in enumerate(LINES):
    newshot = shot is not None
    if newshot: cur=shot
    if i>0: t+= 0.85 if newshot else 0.42
    d=durs[i]['dur']
    items.append(dict(i=i,sp=sp,text=txt,shot=cur,newshot=newshot,start=t,end=t+d))
    t+=d
    nxt = LINES[i+1][2] if i+1<len(LINES) else 'END'
    if nxt is not None and cur in EXTRA_AFTER: t+=EXTRA_AFTER[cur]
TOTAL=t+0.3
# shots: contiguous spans
SHOTS=[]
for it in items:
    if it['newshot']:
        SHOTS.append(dict(name=it['shot'],start=None,lines=[]))
    SHOTS[-1]['lines'].append(it)
for k,s in enumerate(SHOTS):
    first=s['lines'][0]
    if k==0: s['start']=0.0
    else:
        prev_end=SHOTS[k-1]['lines'][-1]['end']
        s['start']=min(first['start']-0.25, prev_end+ (first['start']-prev_end)*0.5) if first['sp']!='-' else (max(prev_end+0.4, first['start']-2.6) if SHOTS[k-1]['lines'][0]['sp']=='-' else prev_end+0.4)
for k,s in enumerate(SHOTS):
    s['end']=SHOTS[k+1]['start'] if k+1<len(SHOTS) else TOTAL
    s['dur']=s['end']-s['start']
# envelopes
ENV={}
for it in items:
    if it['sp']=='-': continue
    a,sr=sf.read(f"lines/{it['i']:03d}.wav")
    hop=sr//FPS; n=len(a)//hop+1
    e=np.array([np.sqrt(np.mean(a[j*hop:(j+1)*hop]**2)) if j*hop<len(a) else 0 for j in range(n)])
    e=e/ (np.percentile(e,95)+1e-6)
    ENV[it['i']]=np.clip(e,0,1.2)
SPK={'E':'emma','NO':'noah','H':'harlan','J':'jake','V':'voss'}
def line_at(t):
    for it in items:
        if it['start']<=t<it['end']: return it
    return None
def talk(who,t):
    it=line_at(t)
    if not it or SPK.get(it['sp'])!=who: return 0.0
    e=ENV[it['i']]; j=int((t-it['start'])*FPS)
    v=e[j] if j<len(e) else 0
    # quantize-ish smoothing for cartoon look
    return float(min(1,v*1.1))
def speaking(who,t):
    it=line_at(t); return bool(it and SPK.get(it['sp'])==who)
# subtitle chunks
def chunks(it):
    txt=subtext(it['text']).strip()
    if not txt: return []
    import re
    parts=re.split(r'(?<=[\.\!\?])\s+',txt)
    out=[]; buf=''
    for p in parts:
        if len(buf)+len(p)+1<=86: buf=(buf+' '+p).strip()
        else:
            if buf: out.append(buf)
            while len(p)>86:
                cut=p.rfind(',',0,86)
                if cut<30: cut=p.rfind(' ',0,86)
                out.append(p[:cut+1].strip()); p=p[cut+1:].strip()
            buf=p
    if buf: out.append(buf)
    tot=sum(len(c) for c in out); res=[]; s=it['start']; D=it['end']-it['start']
    for c in out:
        d=D*len(c)/tot; res.append((s,s+d,c)); s+=d
    return res
SUBS=[]
for it in items:
    for s,e,c in chunks(it): SUBS.append((s,e+ (0.25 if True else 0),c,it['sp']))
def write_srt(path):
    def ts(x):
        h=int(x//3600); m=int(x%3600//60); s=x%60
        return f"{h:02d}:{m:02d}:{int(s):02d},{int((s-int(s))*1000):03d}"
    with open(path,'w') as f:
        for k,(s,e,c,sp) in enumerate(SUBS):
            e2=min(e,SUBS[k+1][0]) if k+1<len(SUBS) else e
            f.write(f"{k+1}\n{ts(s)} --> {ts(e2)}\n{c}\n\n")
if __name__=='__main__':
    print('TOTAL',TOTAL, len(SHOTS),'shots')
    for s in SHOTS: print(f"{s['name']:18s} {s['start']:7.2f} {s['dur']:6.2f}")
