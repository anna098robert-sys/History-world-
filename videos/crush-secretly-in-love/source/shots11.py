import cairo, math, random
from shots10 import *
import shots10, bgs
S=shots10.S
def shot(name):
    def d(f): S[name]=f; return f
    return d

PINK=(1,0.35,0.65); CYAN=(0.35,0.9,1.0); RED=(1,0.2,0.25); GREEN=(0.3,1,0.55)
def fmt(sec,days=True):
    sec=max(0,int(sec)); d,r=divmod(sec,86400); h,r=divmod(r,3600); m,s=divmod(r,60)
    return (f"{d}d {h:02d}:{m:02d}:{s:02d}" if (days and d) else f"{h:02d}:{m:02d}:{s:02d}")
def glow_pill(ctx,x,y,txt,size,col,a=1.0,pad=None):
    w=text_width(ctx,txt,size,HF)+size*1.1; h=size*1.5
    ctx.set_source(radgrad(x,y,h*0.2,w*0.8,[(0,(*col,0.35*a)),(1,(*col,0))])); ctx.arc(x,y,w*0.8,0,6.28); ctx.fill()
    rrect(ctx,x-w/2,y-h/2,w,h,h/2); setc(ctx,(0.04,0.04,0.1,0.85*a)); ctx.fill_preserve(); setc(ctx,(*col,a)); ctx.set_line_width(max(2,size*0.08)); ctx.stroke()
    T(ctx,txt,x,y+size*0.36,size,(*[min(1,c+0.35) for c in col],a),HF)
def wt(txt,col=CYAN):
    def f(c,hl,hr):
        if hl: glow_pill(c,hl[0]+6,hl[1]-4,txt,20,col)
    return f
def arm_close(ctx,t,txt,col=CYAN,sleeve='#ff5aa8',skin='#ffd8c4',shake=0.0,label=None):
    # big forearm across the frame with a glowing timer on the wrist
    y=600+math.sin(t*1.3)*6
    ctx.save(); ctx.translate(math.sin(t*40)*shake,0)
    rrect(ctx,-200,y-130,1500,260,130); fill_stroke(ctx,skin,8,'#c8907a')
    rrect(ctx,-200,y-150,560,300,40); fill_stroke(ctx,sleeve,8)
    for i in range(4): ctx.move_to(250+i*30,y-150); ctx.line_to(250+i*30,y+150); setc(ctx,(0,0,0,0.12)); ctx.set_line_width(6); ctx.stroke()
    # hand
    ellipse(ctx,1420,y+10,190,150); fill_stroke(ctx,skin,8,'#c8907a')
    for i in range(4): rrect(ctx,1520,y-110+i*58,170,48,24); fill_stroke(ctx,skin,6,'#c8907a')
    # display
    ctx.set_source(radgrad(900,y,40,520,[(0,(*col,0.45)),(1,(*col,0))])); ctx.arc(900,y,520,0,6.28); ctx.fill()
    rrect(ctx,560,y-95,680,190,40); setc(ctx,'#0a0a18'); ctx.fill_preserve(); setc(ctx,col); ctx.set_line_width(7); ctx.stroke()
    fs=96 if len(txt)<=9 else (80 if len(txt)<=12 else 62)
    T(ctx,txt,900,y+fs*0.36,fs,tuple(min(1,c+0.4) for c in col),HF)
    if label: T(ctx,label,900,y-130,40,(1,1,1,0.9),HF)
    ctx.restore()
def day_pill(ctx,txt,lt):
    k=ease_out(clamp(lt/0.4)); rrect(ctx,60,50,260,80,40); setc(ctx,(0.05,0.05,0.12,0.75*k)); ctx.fill(); T(ctx,txt,190,105,46,(1,0.8,0.9,k),HF)
def crowd(ctx,t,seed=3,n=7,y=1080,s=0.8,timers=True,mode='mixed',a=1.0,lt=0.0):
    R=random.Random(seed)
    for i in range(n):
        x=120+i*(1680/(n-1))+R.uniform(-30,30); ss=s*R.uniform(0.9,1.1)
        sil(ctx,x,y,ss,COLS[i%5],head_down=R.random()<0.4)
        if timers:
            if mode=='choose': txt,col="CHOOSE",GREEN
            else:
                v=R.choice([R.uniform(60,600),R.uniform(3600,86400*3),R.uniform(86400*200,86400*9000)])-t
                txt=(f"{int(v//31536000)}y {int((v%31536000)//86400)}d" if v>86400*365 else fmt(v)); col=RED if v<3600 else (PINK if v<86400*30 else CYAN)
            glow_pill(ctx,x,y-330*ss,txt,26,col,a)
def train(ctx,x0,y,door=0.0,doorx=960,emma_in=None,t=0):
    # long carriage from x0 to x0+2400; door centered at doorx, opening amount door 0..1
    ctx.rectangle(x0,y-520,2600,500); setc(ctx,'#e8eef6'); ctx.fill()
    ctx.rectangle(x0,y-200,2600,40); setc(ctx,'#3a6ad8'); ctx.fill(); ctx.rectangle(x0,y-150,2600,14); setc(ctx,'#ff5aa8'); ctx.fill()
    for i in range(12):
        wx=x0+60+i*220
        if abs(wx+80-doorx)<200: continue
        rrect(ctx,wx,y-460,160,200,20); setc(ctx,'#2a3a5a'); ctx.fill(); ctx.move_to(wx+20,y-440); ctx.line_to(wx+70,y-440); ctx.line_to(wx+20,y-360); setc(ctx,(1,1,1,0.15)); ctx.fill()
    # doorway
    rrect(ctx,doorx-130,y-500,260,480,10); setc(ctx,'#ffeeb0'); ctx.fill()
    if emma_in: emma_in()
    w=130*(1-door)
    for k in (-1,1):
        xx=doorx+k*(130-w/2) if False else (doorx-130 if k<0 else doorx+130-w)
        ctx.rectangle(xx,y-500,w,480); setc(ctx,'#cfd8e6'); ctx.fill_preserve(); setc(ctx,'#8a98b0'); ctx.set_line_width(4); ctx.stroke()
        rrect(ctx,xx+15,y-460,max(0,w-30),180,10); setc(ctx,'#2a3a5a'); ctx.fill()
    ctx.rectangle(x0,y-20,2600,20); setc(ctx,'#3a3a4a'); ctx.fill()
def bg_platform(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffe0c0'),(1,'#f0c8b0')])); ctx.paint()
    ctx.rectangle(0,0,W,90); setc(ctx,'#5a4a6a'); ctx.fill()
    for x in range(-40,W,320):
        ctx.move_to(x,90); ctx.line_to(x+160,0); ctx.line_to(x+320,90); setc(ctx,'#7a6a8a'); ctx.set_line_width(10); ctx.stroke()
    for x in (180,960,1740): ctx.rectangle(x-26,90,52,800); setc(ctx,'#8a7a9a'); ctx.fill()
    rrect(ctx,700,130,520,90,14); setc(ctx,'#2a3a6a'); ctx.fill(); T(ctx,"CENTRAL STATION",960,192,48,'#ffffff',HF)
    ctx.arc(1420,180,60,0,6.28); fill_stroke(ctx,'#ffffff',6,'#2a2a3a')
    ctx.move_to(1420,180); ctx.line_to(1420,135); ctx.move_to(1420,180); ctx.line_to(1452,190); setc(ctx,'#2a2a3a'); ctx.set_line_width(6); ctx.stroke()
    ctx.rectangle(0,880,W,200); setc(ctx,'#b8a8a0'); ctx.fill(); ctx.rectangle(0,880,W,22); setc(ctx,'#ffd04a'); ctx.fill()
    for x in range(0,W,90): ctx.rectangle(x,902,4,178); setc(ctx,'#a89890'); ctx.fill()
bgs.BGS['platform']=bg_platform

# ================= HOOK =================
@shot('hook_title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,80,1100,[(0,'#2a1a4a'),(1,'#06040c')])); ctx.paint()
    R=random.Random(2)
    for i in range(40):
        x=R.uniform(0,W); y=(R.uniform(0,H)-lt*R.uniform(10,40))%H; v=R.uniform(30,9e6)-t
        glow_pill(ctx,x,y,fmt(v),R.uniform(14,26),R.choice([CYAN,PINK,RED]),0.5)
    overlay_tint(ctx,(0.02,0,0.06),0.35)
    k=ease_out(clamp((lt-0.2)/0.6))
    T(ctx,"WHAT IF EVERYONE HAD A COUNTDOWN",960,460,lerp(56,76,k),(1,1,1,k),HF,outline=(0.05,0,0.1,k),olw=10)
    T(ctx,"UNTIL THEIR BIGGEST MISTAKE?",960,570,lerp(56,76,k),(1,0.5,0.75,k),HF,outline=(0.05,0,0.1,k),olw=10)
    glow_pill(ctx,960,720,fmt(86400*6+41000-t*1.0),54,RED,k)
    if lt<0.5: overlay_tint(ctx,(0,0,0),1-lt/0.5)
    vignette(ctx,0.5)
@shot('hook_wrists')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,640,1.3),(960,560,1.0)); bg(ctx,'street_night')
    crowd(ctx,t,seed=5,n=8,y=1080,s=0.85)
    ctx.restore(); vignette(ctx,0.5)
@shot('hook_see')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#2a1a3a'),(1,'#06040c')])); ctx.paint()
    arm_close(ctx,t,fmt(3*3600+27*60-lt),RED,sleeve='#5a6a8a')
    # eyes peeking around
    R=random.Random(7)
    for i in range(7):
        x=R.uniform(100,1820); y=R.choice([R.uniform(80,300),R.uniform(850,1020)]); k=ease_out(clamp((lt-0.2-i*0.12)/0.4))
        if k<=0: continue
        for dx in (-30,30): ellipse(ctx,x+dx,y,22*k,26*k); setc(ctx,'#ffffff'); ctx.fill(); ctx.arc(x+dx+6*math.sin(t+i),y+4,10*k,0,6.28); setc(ctx,'#1a1a2a'); ctx.fill()
    vignette(ctx,0.6)
@shot('title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a1a5a'),(1,'#08040e')])); ctx.paint()
    k=ease_out(clamp(lt/0.6))
    for j,(s_,yy,col) in enumerate((("WHAT IF EVERYONE HAD A COUNTDOWN",420,'#ffffff'),("UNTIL THEIR",530,'#ffffff'),("BIGGEST MISTAKE?",660,'#ff7ab4'))):
        ctx.save(); ctx.translate(960,yy); ctx.scale(lerp(1.3,1,k),lerp(1.3,1,k)); T(ctx,s_,0,0,96 if j==2 else 70,col,HF,outline=(0.05,0,0.1),olw=10); ctx.restore()
    glow_pill(ctx,960,820,fmt(5*86400+3600*7+60*13-lt*7),44,CYAN,k)
    if lt<0.3: overlay_tint(ctx,(1,1,1),1-lt/0.3)
    vignette(ctx,0.5)

# ================= MORNING =================
@shot('clock_659')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(radgrad(960,600,60,1100,[(0,'#1a1a3a'),(1,'#04040a')])); ctx.paint()
    ctx.save(); ctx.translate(960,560); ctx.scale(lerp(1.0,1.15,u),lerp(1.0,1.15,u))
    rrect(ctx,-420,-200,840,400,60); setc(ctx,'#2a2a3a'); ctx.fill(); rrect(ctx,-380,-160,760,320,40); setc(ctx,'#08080e'); ctx.fill()
    txt="6:59" if u<0.7 else "7:00"; col=(1,0.3,0.3)
    ctx.set_source(radgrad(0,0,20,400,[(0,(1,0.2,0.2,0.3)),(1,(1,0.2,0.2,0))])); ctx.arc(0,0,400,0,6.28); ctx.fill()
    T(ctx,txt,0,90,240,col,HF); T(ctx,"AM",300,-90,44,col,HF)
    ctx.restore()
    if u>0.7: overlay_tint(ctx,(0.4,0.8,1),0.25*(1-clamp((u-0.7)*5)))
    vignette(ctx,0.55)
@shot('wake_wrist')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(620,640,1.6)); bg(ctx,'emma_room2')
    A(ctx,'emma',600,900,0.95,t,sit=True,face=0.2,look=(0.3,0.8),pose='hold',expr='half' if lt<D*0.5 else 'surprised',mouth=0,hand_obj=wt(fmt(6*86400+11*3600+40*60+20-lt),PINK))
    ctx.restore(); warm(ctx,0.06); vignette(ctx,0.45)
@shot('tick_close')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#ffd0e0'),(1,'#7a3a5a')])); ctx.paint()
    v=6*86400+11*3600+40*60+14-lt*1.0
    ctx.save(); ctx.translate(960,600); z=lerp(1.0,1.2,lt/D); ctx.scale(z,z); ctx.translate(-960,-600)
    arm_close(ctx,t,fmt(v),PINK); ctx.restore()
    if (lt%1.0)<0.08: overlay_tint(ctx,(1,1,1),0.08)
    vignette(ctx,0.5)
@shot('emma_wrist')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,2.3); bg(ctx,'emma_room2'); warm(ctx,0.05)
    A(ctx,'emma',960,1060,1.0,t,face=0.0,look=(0,0.7),pose='hold',expr='wide',hand_obj=wt(fmt(6*86400+11*3600+40*60+8-lt),PINK))
    ctx.restore(); vignette(ctx,0.5)
@shot('news')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a2a4a'),(1,'#141428')])); ctx.paint()
    rrect(ctx,260,120,1400,800,30); setc(ctx,'#0a0a10'); ctx.fill()
    ctx.save(); rrect(ctx,290,150,1340,740,16); ctx.clip()
    ctx.set_source(lingrad(0,150,0,890,[(0,'#1a3a8a'),(1,'#0a1a4a')])); ctx.paint()
    earth(ctx,t,1300,470,230,links=0.0)
    sil(ctx,640,900,1.15,'#3a3a5a'); rrect(ctx,420,700,440,200,10); setc(ctx,'#2a2a4a'); ctx.fill()
    ctx.rectangle(290,710,1340,90); setc(ctx,'#d8203a'); ctx.fill(); T(ctx,"BREAKING: GLOBAL COUNTDOWN",960,772,52,'#ffffff',HF)
    ctx.rectangle(290,800,1340,90); setc(ctx,'#ffffff'); ctx.fill()
    msg="WHAT DO THE NUMBERS MEAN?   •   EXPERTS: \"STAY CALM\"   •   EVERY HUMAN AFFECTED   •   "
    x=1630-((lt*260)%1800); T(ctx,msg+msg,x,860,40,'#1a1a2a',HF,align='left')
    ctx.restore()
    vignette(ctx,0.5)

# ================= WORLD =================
@shot('long_timer')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,560,1.3)); bg(ctx,'park_day')
    sil(ctx,960,1080,1.1,'#6a5a8a'); glow_pill(ctx,960,1080-360*1.1,"50y 9m 4d",44,CYAN)
    sil(ctx,500,1080,0.9,'#5a7a6a'); glow_pill(ctx,500,1080-330*0.9,"62y 1m 9d",30,CYAN,0.8)
    sil(ctx,1420,1080,0.95,'#8a5a5a'); glow_pill(ctx,1420,1080-330*0.95,"38y 4m 1d",30,CYAN,0.8)
    ctx.restore(); vignette(ctx,0.4)
@shot('short_timer')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,560,lerp(1.2,1.6,lt/D)); bg(ctx,'street_night'); overlay_tint(ctx,(0.2,0,0.05),0.35)
    sil(ctx,960,1080,1.1,'#3a3a5a'); a=0.7+0.3*abs(math.sin(t*6)); glow_pill(ctx,960,1080-360*1.1,fmt(192-lt),54,RED,a)
    ctx.restore(); vignette(ctx,0.6)
def bench(ctx,x,y,s=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    for i in range(3): rrect(ctx,-260,-150+i*34,520,24,6); fill_stroke(ctx,'#a86a3a',4)
    rrect(ctx,-270,-40,540,30,6); fill_stroke(ctx,'#a86a3a',4)
    for lx in (-230,210): ctx.rectangle(lx,-10,20,90); setc(ctx,'#3a3a4a'); ctx.fill()
    ctx.restore()
@shot('bench_man')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(960,600,1.35)); bg(ctx,'park_day')
    bench(ctx,960,920,1.0)
    setc(ctx,'#4a5a8a'); ctx.arc(960,610,58,0,6.28); ctx.fill(); rrect(ctx,890,670,140,200,50); ctx.fill(); rrect(ctx,900,840,180,50,20); ctx.fill(); rrect(ctx,1040,840,50,160,20); ctx.fill()
    v=180-u*170; glow_pill(ctx,960,500,fmt(v),46,RED)
    ctx.restore()
    # clock pulse
    if (lt%1)<0.1: overlay_tint(ctx,(1,0.3,0.3),0.04)
    vignette(ctx,0.45)
@shot('bench_zero')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,600,1.35); bg(ctx,'park_day'); overlay_tint(ctx,(0.1,0.1,0.3),0.2*clamp(u*3))
    bench(ctx,960,920,1.0)
    setc(ctx,'#4a5a8a'); ctx.arc(960,615,58,0,6.28); ctx.fill(); rrect(ctx,890,670,140,200,50); ctx.fill(); rrect(ctx,900,840,180,50,20); ctx.fill(); rrect(ctx,1040,840,50,160,20); ctx.fill()
    glow_pill(ctx,960,500,"00:00:00",46,(0.7,0.7,0.8))
    k=ease_out(clamp((u-0.35)/0.3))
    if k>0:
        for i,(bx,by,r) in enumerate(((1060,470,14),(1100,420,22))): ctx.arc(bx,by,r*k,0,6.28); setc(ctx,'#ffffff'); ctx.fill()
        ctx.save(); ctx.translate(1300,300); ctx.scale(k,k)
        ellipse(ctx,0,0,260,170); setc(ctx,'#ffffff'); ctx.fill()
        ctx.rectangle(-200,40,400,30); setc(ctx,'#a86a3a'); ctx.fill(); ctx.rectangle(-200,-120,400,160); setc(ctx,'#c8303a',0.25); ctx.fill()
        sil(ctx,-60,40,0.32,'#ff7ab4'); 
        for j in range(4): rrect(ctx,30+j*40,0,30,40,6); setc(ctx,'#8a8aa0'); ctx.fill()
        rrect(ctx,150,-10,30,50,6); setc(ctx,'#d8203a'); ctx.fill(); T(ctx,"?",165,-20,40,'#d8203a',HF)
        ctx.restore()
    ctx.restore(); vignette(ctx,0.5)
@shot('chaos')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#5a2a3a'),(1,'#10060a')])); ctx.paint()
    heads=["MISTAKE PANIC!","TIMER PARTIES SWEEP CITIES","\"I'M NOT LEAVING MY HOUSE\"","SCIENTISTS BAFFLED","COUNTDOWN CULTS?","WHAT'S YOUR NUMBER?"]
    for i,h in enumerate(heads):
        k=ease_out(clamp((lt-i*0.25)/0.5))
        if k<=0: continue
        R=random.Random(i)
        x=R.uniform(400,1520); y=R.uniform(260,820); rot=R.uniform(-0.3,0.3)+(1-k)*3
        ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(lerp(2.5,1,k),lerp(2.5,1,k))
        ctx.rectangle(-330,-170,660,340); fill_stroke(ctx,'#f4efe4',4,'#8a8070'); T(ctx,"THE DAILY",0,-110,36,'#2a2a2a',SF)
        ctx.rectangle(-300,-95,600,4); setc(ctx,'#2a2a2a'); ctx.fill()
        T(ctx,h,0,-30,38 if len(h)<20 else 28,'#c8203a',HF)
        for j in range(5): ctx.rectangle(-300,20+j*26,600 if j%2 else 520,10); setc(ctx,'#b8b0a0'); ctx.fill()
        ctx.restore()
    vignette(ctx,0.5)
@shot('billboard')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,460,1.25)); bg(ctx,'street_night')
    ctx.rectangle(940,520,40,500); setc(ctx,'#3a3a4a'); ctx.fill()
    rrect(ctx,460,140,1000,400,16); fill_stroke(ctx,'#1a3a8a',10,'#e8e8f0')
    ctx.set_source(radgrad(960,340,40,600,[(0,(0.5,0.8,1,0.35)),(1,(0.5,0.8,1,0))])); ctx.arc(960,340,600,0,6.28); ctx.fill()
    T(ctx,"MISTAKE PROTECTION™",960,250,70,'#ffd04a',HF); T(ctx,"Insure your biggest regret!",960,330,46,'#ffffff',BF)
    glow_pill(ctx,800,440,"from $99/month",34,CYAN); T(ctx,"*mistakes not included",1200,452,28,(1,1,1,0.6),BF)
    crowd(ctx,t,seed=9,n=6,y=1080,s=0.7)
    ctx.restore(); vignette(ctx,0.5)
@shot('dating_app')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#ffd0e8'),(1,'#8a3a6a')])); ctx.paint()
    phone_frame(ctx,960,560,1.0); setc(ctx,'#fff4f8'); ctx.fill()
    T(ctx,"heartsync",0,-330,46,'#ff4f8a',SF)
    rrect(ctx,-220,-290,440,90,20); setc(ctx,'#ffe0ec'); ctx.fill(); T(ctx,"FILTER: TIMER > 10 YEARS",0,-232,28,'#a43a6a',HF)
    k=ease(clamp((lt-0.6)/0.6))
    rrect(ctx,-200,-180,400,460,30); setc(ctx,'#ffffff'); ctx.fill_preserve(); setc(ctx,'#ffc0d8'); ctx.set_line_width(4); ctx.stroke()
    sil(ctx,0,170,0.9,'#8a6ab8'); glow_pill(ctx,0,-120,"4y 2m 11d",30,RED)
    if k>0:
        ctx.save(); ctx.translate(0,40); ctx.rotate(-0.3); T(ctx,"TOO SOON",0,0,64,(0.85,0.1,0.2,k),HF); ctx.restore()
    for j,(sym,col) in enumerate((("✕",'#d8203a'),("♥",'#ff4f8a'))):
        ctx.arc(-90+j*180,350,48,0,6.28); setc(ctx,'#ffffff'); ctx.fill_preserve(); setc(ctx,col); ctx.set_line_width(5); ctx.stroke(); T(ctx,sym,-90+j*180,368,48,col,"DejaVu Sans")
    ctx.restore(); vignette(ctx,0.5)
@shot('wrist_check')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(960,560,1.05)); bg(ctx,'square')
    for i,(x,flip) in enumerate(((420,0),(640,1),(1240,0),(1460,1))):
        col=COLS[i]; sil(ctx,x,1060,0.9,col)
        ax=x+(90 if not flip else -90); ay=1060-200*0.9
        ctx.move_to(x,1060-250*0.9); ctx.line_to(ax,ay-40); setc(ctx,col); ctx.set_line_width(26); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
        glow_pill(ctx,ax,ay-80,fmt(random.Random(i).uniform(4000,900000)-t),22,PINK if i%2 else CYAN)
    ctx.restore(); vignette(ctx,0.45)

# ================= EMMA =================
@shot('emma_intro')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,620,1.6)); bg(ctx,'school_front')
    A(ctx,'emma',960,1060,1.0,t,walk=t*1.0,face=0.3,look=(0.2,0.3),pose='hold',expr='normal',mouth=0,hand_obj=wt(fmt(6*86400+11*3600+40*60+2-lt),PINK))
    ctx.restore(); vignette(ctx,0.45)
@shot('emma_timer')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#ffd0e0'),(1,'#7a3a5a')])); ctx.paint()
    arm_close(ctx,t,"6d 11:40:00",PINK,label="SIX DAYS")
    vignette(ctx,0.5)
@shot('emma_worried')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.5,lt/D)); bg(ctx,'school_front')
    A(ctx,'emma',960,1060,1.0,t,face=0.0,look=(0,0.6),pose='hold',expr='worried',sweat=True,hand_obj=wt("6d 11:39:51",PINK))
    ctx.restore(); vignette(ctx,0.5)
LIST=["Fail the math test","Get a bad haircut","Break Mom's vase","Miss the school trip","Tell Noah how I feel"]
def notebook_list(ctx,t,lt,D,cross_k,circle=0.0):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f6e8d8'),(1,'#e0ccb8')])); ctx.paint()
    rrect(ctx,420,60,1080,980,20); setc(ctx,'#fffdf6'); ctx.fill_preserve(); setc(ctx,'#c8b8a0'); ctx.set_line_width(4); ctx.stroke()
    for y in range(200,1020,110): ctx.rectangle(440,y+20,1040,3); setc(ctx,'#b8d0f0'); ctx.fill()
    ctx.rectangle(560,60,4,980); setc(ctx,'#ff9ab0'); ctx.fill()
    T(ctx,"My biggest mistake could be...",980,170,52,'#a43a6a',SF)
    for i,s_ in enumerate(LIST):
        y=310+i*150; T(ctx,s_,600,y,60 if i<4 else 62,'#2a2a4a',SF,align='left')
        if i<4:
            k=clamp(cross_k*4-i)
            if k>0: w=text_width(ctx,s_,60,SF); ctx.move_to(590,y-20); ctx.line_to(590+(w+20)*k,y-24); setc(ctx,'#d8203a'); ctx.set_line_width(8); ctx.stroke()
        elif circle>0:
            w=text_width(ctx,s_,62,SF); ctx.save(); ctx.translate(600+w/2,y-20); ctx.scale((w/2+50),70)
            ctx.arc(0,0,1,-1.6,-1.6+6.6*circle); ctx.restore(); setc(ctx,'#ff4f8a'); ctx.set_line_width(8); ctx.stroke()
@shot('emma_list')
def _(ctx,t,lt,D):
    ctx.save(); z=lerp(1.0,1.08,lt/D); ctx.translate(960,540); ctx.scale(z,z); ctx.translate(-960,-540)
    notebook_list(ctx,t,lt,D,ease(clamp((lt-D*0.45)/(D*0.5)))); ctx.restore(); vignette(ctx,0.4)
@shot('emma_list3')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,700,1.4),(900,910,2.0)); notebook_list(ctx,t,lt,D,1.0,ease(clamp(lt/(D*0.7)))); ctx.restore()
    hearts(ctx,t,1500,700,120,3) if lt>D*0.6 else None
    vignette(ctx,0.5)
@shot('noah_intro')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(1000,620,1.8)); bg(ctx,'street'); warm(ctx,0.05)
    A(ctx,'noah',1000,1060,1.0,t,face=-0.2,look=(-0.3,0),pose='wave',expr='happy',mouth=0,hand_obj=wt(fmt(6*86400+11*3600+38*60-lt),CYAN))
    ctx.restore(); vignette(ctx,0.45)
@shot('emma_decide')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.6,lt/D)); bg(ctx,'emma_room2'); night(ctx,0.3)
    A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0,0.2),pose='hips',expr='determined',mouth=0)
    ctx.restore(); vignette(ctx,0.55)
@shot('avoid1')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,580,1.2); bg(ctx,'park_day')
    A(ctx,'emma',lerp(300,1600,u),1000,0.85,t,walk=t*1.1,face=0.8,look=(1,0),pose='hold',expr='sad',mouth=0)
    sil(ctx,1700,1000,0.75,'#5a7aaa'); 
    ctx.restore(); day_pill(ctx,"DAY 1",lt); vignette(ctx,0.45)
@shot('avoid2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,580,1.1),(900,640,1.5)); bg(ctx,'library')
    A(ctx,'emma',900,1000,0.9,t,sit=True,face=0.2,look=(0.2,0.7),pose='hold',expr='sad',mouth=0,hand_obj=wt("4d 09:12:44",PINK))
    ctx.restore(); day_pill(ctx,"DAY 2",lt); vignette(ctx,0.45)
def door_out(ctx,t,nkw):
    bg(ctx,'doorstep'); A(ctx,'noah',960,1060,1.0,t,**nkw)
@shot('avoid3')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(960,600,1.5)); door_out(ctx,t,dict(face=-0.1,look=(0,-0.1),pose='point',expr='normal',mouth=0)); ctx.restore()
    for i in range(3):
        k=lt-0.5-i*0.35
        if 0<k<0.3: T(ctx,"knock",1300,300+i*90,50,(1,1,1,1-k/0.3),HF)
    day_pill(ctx,"DAY 3",lt); vignette(ctx,0.45)
@shot('noah_door')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.5,lt/D)); door_out(ctx,t,dict(face=0.0,look=(0.1,-0.1),pose='down',expr='sad')); ctx.restore(); vignette(ctx,0.5)
@shot('behind_door')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(900,700,1.5)); bg(ctx,'emma_room2'); night(ctx,0.35)
    rrect(ctx,760,240,380,760,10); fill_stroke(ctx,'#e8d8e8',6,'#8a6a8a'); ctx.arc(1100,640,14,0,6.28); setc(ctx,'#c8a040'); ctx.fill()
    ctx.rectangle(760,996,380,8); setc(ctx,'#fff0b0'); ctx.fill()
    for x in (880,1000): ellipse(ctx,x,1000,40,6); setc(ctx,(0,0,0,0.6)); ctx.fill()
    A(ctx,'emma',950,1060,0.9,t,sit=True,face=0.0,look=(0,0.6),pose='clasp',expr='sad',mouth=0)
    ctx.restore()
    for i in range(2):
        y=560+((lt*30+i*80)%200); ctx.move_to(880+i*120,y); ctx.line_to(880+i*120,y+30); setc(ctx,(0.6,0.8,1,0.0)); ctx.stroke()
    vignette(ctx,0.6)

# ================= NOAH =================
@shot('twist1')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1000,600,2.0),shake=3,t=t); bg(ctx,'noah_room'); night(ctx,0.4)
    A(ctx,'noah',1000,1060,1.0,t,face=0.0,look=(0,0.7),pose='hold',expr='surprised',mouth=0,hand_obj=wt(fmt(3*86400+2*3600+15*60-lt),CYAN))
    ctx.restore(); speed_lines(ctx,1000,560,t,30,alpha=0.25,rin=420); vignette(ctx,0.6)
def wristside(ctx,t,txt,col,sleeve,side):
    ctx.save(); ctx.rectangle(side*960,0,960,H); ctx.clip(); ctx.translate(side*960+480,540); ctx.scale(0.62,0.62); ctx.translate(-900,-600)
    ctx.set_source(radgrad(900,600,60,1300,[(0,'#3a2a5a'),(1,'#0a0612')])); ctx.paint()
    arm_close(ctx,t,txt,col,sleeve=sleeve); ctx.restore()
@shot('same_timer')
def _(ctx,t,lt,D):
    v=3*86400+2*3600+14*60+52-lt
    wristside(ctx,t,fmt(v),PINK,'#ff5aa8',0); wristside(ctx,t,fmt(v),CYAN,'#2a4ad8',1)
    ctx.rectangle(952,0,16,H); setc(ctx,'#ffffff'); ctx.fill()
    T(ctx,"EMMA",480,200,56,'#ff9ac8',HF); T(ctx,"NOAH",1440,200,56,'#8ad0ff',HF)
    k=ease_out(clamp((lt-D*0.5)/0.4)); 
    if k>0: T(ctx,"=",960,600,lerp(0,160,k),'#ffd04a',HF,outline=(0,0,0),olw=10)
    vignette(ctx,0.5)
@shot('noah_realize')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.6,lt/D)); bg(ctx,'noah_room'); night(ctx,0.3)
    A(ctx,'noah',960,1060,1.0,t,face=0.1,look=(0.2,0.2),pose='chin1',expr='determined')
    ctx.restore(); vignette(ctx,0.55)
@shot('noah_board')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1100,500,1.3)); bg(ctx,'noah_room'); night(ctx,0.2)
    rrect(ctx,1080,160,700,480,10); fill_stroke(ctx,'#c8a070',8,'#7a5a3a')
    notes=[(1180,260,"SAME SECOND?!"),(1460,250,"EMMA"),(1240,450,"3 DAYS"),(1600,470,"WHY??")]
    for i,(x,y,s_) in enumerate(notes): paper_note(ctx,x,y,230,130,['#fff6a0','#ffd0e8','#c8f0ff','#d8ffd0'][i],[s_],rot=(i%2-0.5)*0.12,size=34)
    for a_,b_ in ((0,1),(1,2),(2,3),(0,3)): ctx.move_to(*notes[a_][:2]); ctx.line_to(*notes[b_][:2]); setc(ctx,'#d8203a'); ctx.set_line_width(4); ctx.stroke()
    A(ctx,'noah',800,1060,1.0,t,face=0.6,look=(1,-0.4),pose='point',expr='determined',mouth=0)
    ctx.restore(); vignette(ctx,0.45)

# ================= LAST DAY =================
def suitcase(ctx,x,y,s=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); rrect(ctx,-120,-200,240,200,20); fill_stroke(ctx,'#ff7ab4',6,'#a43a6a')
    rrect(ctx,-50,-240,100,50,14); setc(ctx,'#a43a6a'); ctx.set_line_width(10); ctx.stroke(); ctx.rectangle(-122,-110,244,14); setc(ctx,'#a43a6a'); ctx.fill(); ctx.restore()
@shot('emma_pack')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(800,640,1.5)); bg(ctx,'emma_room2'); warm(ctx,0.08)
    suitcase(ctx,1100,1000,1.2)
    A(ctx,'emma',760,1060,1.0,t,face=0.4,look=(0.6,0.5),pose='hold',expr='sad',mouth=0,hand_obj=wt("00:51:07",RED))
    ctx.restore(); day_pill(ctx,"DAY 6",lt); vignette(ctx,0.45)
def station(ctx,t,door=1.0,emma=None,noah=None,train_x=-600,emma_in=None):
    bg(ctx,'platform'); train(ctx,train_x,880,door=door,doorx=1300,emma_in=emma_in,t=t)
    if emma: emma()
    if noah: noah()
@shot('station_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(1100,600,1.15)); station(ctx,t,door=1.0,emma=lambda: (suitcase(ctx,1050,1030,0.6),A(ctx,'emma',920,1060,0.85,t,face=0.5,look=(0.6,-0.3),pose='down',expr='sad',mouth=0)))
    ctx.restore(); vignette(ctx,0.4)
@shot('station_wrist')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,2.3); station(ctx,t,emma=lambda: A(ctx,'emma',960,1060,1.0,t,face=0.0,look=(0,0.7),pose='hold',expr='worried',mouth=0,hand_obj=wt(fmt(720-lt),RED)))
    ctx.restore(); vignette(ctx,0.55)
@shot('noah_run')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.4:
        ctx.save(); cam(ctx,960,620,2.3); bg(ctx,'street'); A(ctx,'noah',960,1060,1.0,t,face=0.0,look=(0,0.7),pose='hold',expr='surprised',mouth=0,hand_obj=wt(fmt(720-lt),RED)); ctx.restore()
    else:
        ctx.save(); cam(ctx,960+((lt*400)%400),580,1.2); bg(ctx,'street'); 
        A(ctx,'noah',960+((lt*400)%400)+120*math.sin(0),1060,0.95,t,face=0.85,run=lt*3.6,lean=0.25,expr='determined',mouth=0); ctx.restore()
        speed_lines(ctx,960,560,t,20,alpha=0.2,rin=500)
    vignette(ctx,0.45)
@shot('noah_run2')
def _(ctx,t,lt,D):
    u=lt/D; bgn=['park_day','street','platform'][min(2,int(u*3))]
    ctx.save(); cam(ctx,960,580,1.15); bg(ctx,bgn)
    A(ctx,'noah',lerp(200,1700,(u*3)%1),1060,0.95,t,face=0.85,run=lt*4,lean=0.3,expr='determined',mouth=0)
    ctx.restore(); speed_lines(ctx,960,560,t,26,alpha=0.25,rin=480); vignette(ctx,0.45)
@shot('emma_train')
def _(ctx,t,lt,D):
    u=lt/D; k=ease(clamp(u*1.3))
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.1),(1300,600,1.5))
    if k<1: station(ctx,t,door=1.0,emma=lambda: A(ctx,'emma',lerp(1000,1300,k),lerp(1060,880,k),lerp(0.85,0.75,k),t,walk=t*1.0,face=0.6,look=(1,0),pose='down',expr='sad',mouth=0))
    else: station(ctx,t,door=1.0,emma_in=lambda: A(ctx,'emma',1300,880,0.75,t,face=-0.3,look=(-0.4,0.1),pose='down',expr='sad',mouth=0))
    ctx.restore(); vignette(ctx,0.45)
def emma_inside(t,expr='sad',look=(-0.4,0.1),pose='down',hand=None,ctx=None):
    return lambda: A(ctx,'emma',1300,880,0.75,t,face=-0.3,look=look,pose=pose,expr=expr,mouth=0,**({'hand_obj':hand} if hand else {}))
@shot('doors')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1300,560,1.6); station(ctx,t,door=lerp(1.0,0.7,ease(u)),emma_in=emma_inside(t,ctx=ctx)); ctx.restore()
    if (lt%0.6)<0.3: ctx.arc(1660,120,22,0,6.28); setc(ctx,'#ff3a3a'); ctx.fill()
    vignette(ctx,0.5)
@shot('noah_shout')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,700,620,2.2); station(ctx,t,door=0.7,emma_in=emma_inside(t,ctx=ctx)); 
    A(ctx,'noah',700,1060,1.0,t,face=0.6,look=(1,-0.2),pose='reach',expr='determined',sweat=True); ctx.restore(); vignette(ctx,0.5)
@shot('ten_sec')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#5a1a2a'),(1,'#0a0408')])); ctx.paint()
    arm_close(ctx,t,fmt(10-lt*0.6),RED,shake=3)
    vignette(ctx,0.6)
@shot('choice')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1300,580,2.3); station(ctx,t,door=lerp(0.7,0.55,u),emma_in=emma_inside(t,expr='worried',look=(-0.8 if (lt%2)<1 else 0.6,0.1),pose='clasp',ctx=ctx)); ctx.restore()
    overlay_tint(ctx,(0.1,0,0.1),0.15); vignette(ctx,0.6)
@shot('three_two')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a0a1a'),(1,'#050204')])); ctx.paint()
    n=3-min(2,int(lt/(D/3))); k=(lt%(D/3))/(D/3)
    ctx.save(); ctx.translate(960,560); sc=lerp(1.4,1.0,ease_out(clamp(k*3))); ctx.scale(sc,sc)
    ctx.set_source(radgrad(0,0,20,400,[(0,(1,0.2,0.3,0.35)),(1,(1,0.2,0.3,0))])); ctx.arc(0,0,400,0,6.28); ctx.fill()
    T(ctx,str(n),0,130,380,(1,0.4,0.45,1-k*0.5),HF); ctx.restore()
    vignette(ctx,0.6)
@shot('step_off')
def _(ctx,t,lt,D):
    u=lt/D; k=ease(clamp(u*2))
    ctx.save(); cam(ctx,1100,600,1.4)
    bg(ctx,'platform'); train(ctx,-600,880,door=lerp(0.55,0.0,ease(clamp((u-0.3)*2))),doorx=1300)
    A(ctx,'emma',lerp(1300,1100,k),lerp(880,1060,k)-math.sin(k*math.pi)*80,lerp(0.75,0.95,k),t,face=-0.5,look=(-1,0),pose='reach',expr='determined',mouth=0)
    A(ctx,'noah',650,1060,0.95,t,face=0.6,look=(1,0),pose='reach',expr='surprised',mouth=0)
    ctx.restore(); vignette(ctx,0.45)
@shot('zero_flash')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#ffffff'),(1,'#ffd0e0')])); ctx.paint()
    glow_pill(ctx,960,560,"00:00:00",110,(1,0.4,0.6))
    overlay_tint(ctx,(1,1,1),clamp(1-lt/0.6))

# ================= REVEAL =================
@shot('timer_zero')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a2a5a'),(1,'#0a0612')])); ctx.paint()
    arm_close(ctx,t,"00:00:00",(0.8,0.8,0.9))
    if int(t*8)%5==0:
        R=random.Random(int(t*8))
        for i in range(6): ctx.rectangle(560,R.uniform(500,700),680,R.uniform(3,10)); setc(ctx,(1,1,1,0.3)); ctx.fill()
    vignette(ctx,0.55)
@shot('avoided')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#1a4a3a'),(1,'#04100a')])); ctx.paint()
    arm_close(ctx,t,"MISTAKE AVOIDED",GREEN)
    sparkles(ctx,t,900,600,500,14,color='#c8ffd8')
    vignette(ctx,0.5)
@shot('reveal_world')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.12)); bg(ctx,'square'); warm(ctx,0.08)
    crowd(ctx,t,seed=12,n=7,y=1080,s=0.85,mode='mixed' if u<0.45 else 'choose')
    ctx.restore()
    if 0.4<u<0.5: overlay_tint(ctx,(1,1,1),0.3)
    vignette(ctx,0.45)
def plat_two(ctx,t,ekw,nkw,train_x=-600):
    bg(ctx,'platform'); train(ctx,train_x,880,door=0.0,doorx=train_x+1900)
    A(ctx,'noah',780,1060,0.95,t,**nkw); A(ctx,'emma',1140,1060,0.92,t,**ekw)
@shot('reveal_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,620,1.4)); plat_two(ctx,t,dict(face=-0.6,look=(-1,0),pose='clasp',expr='sad',blush=0.4,mouth=0),dict(face=0.6,look=(1,0),pose='down',expr='normal',mouth=0),train_x=-600-lt*500)
    ctx.restore(); vignette(ctx,0.45)
@shot('emma_confess')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1140,620,lerp(2.3,2.5,lt/D)); plat_two(ctx,t,dict(face=-0.4,look=(-0.8,-0.2),pose='clasp',expr='worried',blush=0.8),dict(face=0.6,look=(1,0),pose='down',expr='normal',mouth=0),train_x=-4000)
    ctx.restore(); vignette(ctx,0.5)
@shot('noah_confess')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,780,620,lerp(2.3,2.5,lt/D)); plat_two(ctx,t,dict(face=-0.4,look=(-0.8,-0.2),pose='clasp',expr='happy',blush=0.8,mouth=0),dict(face=0.4,look=(0.8,-0.2),pose='down',expr='happy',blush=0.6,sweat=True),train_x=-4000)
    ctx.restore(); vignette(ctx,0.5)
@shot('end_sunset')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,620,1.4)); bg(ctx,'hill_sunset')
    A(ctx,'noah',860,1000,0.85,t,face=0.4,look=(0.6,-0.3),pose='down',expr='happy',blush=0.5,mouth=0)
    A(ctx,'emma',1060,1000,0.82,t,face=-0.4,look=(-0.6,-0.3),pose='down',expr='happy',blush=0.6,mouth=0)
    ctx.restore(); warm(ctx,0.12); hearts(ctx,t,960,380,160,4,col='#ffb0d0'); vignette(ctx,0.45)

# ======== v2: Noah sees timers above heads ========
def ht(ctx,x,y,s,txt,col,a=1.0,size=30):
    # timer above a character standing at (x,y) with scale s
    glow_pill(ctx,x,y-650*s+math.sin(ctx_t[0]*2)*6*s,txt,size,col,a)
ctx_t=[0.0]
def A2(ctx,key,x,y,s,t,timer=None,**kw):
    A(ctx,key,x,y,s,t,**kw)
    if timer:
        ctx_t[0]=t; txt,col=timer[0],timer[1]; a=timer[2] if len(timer)>2 else 1.0
        ht(ctx,x,y,s,txt,col,a,size=timer[3] if len(timer)>3 else 30)
@shot('noah_eyes')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,560,lerp(2.6,3.4,lt/D)); bg(ctx,'noah_room'); night(ctx,0.5)
    A(ctx,'noah',960,1060,1.0,t,face=0.0,look=(0,0),pose='down',expr='wide',mouth=0)
    ctx.restore()
    k=clamp((lt-D*0.4)/0.5)
    for x in (860,1060):
        ctx.set_source(radgrad(x,520,5,160,[(0,(0.4,0.9,1,0.7*k)),(1,(0.4,0.9,1,0))])); ctx.arc(x,520,160,0,6.28); ctx.fill()
    vignette(ctx,0.6)
def street_people(ctx,t,seed=5,n=6,y=1060,s=0.8,mode='mixed',a=1.0):
    crowd(ctx,t,seed=seed,n=n,y=y,s=s,mode=mode,a=a)
@shot('noah_sees')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.15)); bg(ctx,'street')
    crowd(ctx,t,seed=21,n=7,y=1080,s=0.8,a=clamp(u*3))
    ctx.restore()
    # window frame foreground
    setc(ctx,'#3a2a4a'); ctx.rectangle(0,0,W,60); ctx.fill(); ctx.rectangle(0,1020,W,60); ctx.fill(); ctx.rectangle(0,0,60,H); ctx.fill(); ctx.rectangle(W-60,0,60,H); ctx.fill(); ctx.rectangle(940,0,40,H); ctx.fill()
    vignette(ctx,0.45)
@shot('tick_head')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,760,lerp(2.0,2.2,lt/D)); bg(ctx,'street'); 
    sil(ctx,960,1000,1.0,'#6a5a8a'); glow_pill(ctx,960,1000-330,fmt(2*86400+5*3600+31*60+44-lt),40,CYAN)
    ctx.restore()
    if (lt%1.0)<0.08: overlay_tint(ctx,(1,1,1),0.06)
    vignette(ctx,0.5)
@shot('noah_rub')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.5,lt/D)); bg(ctx,'noah_room'); warm(ctx,0.04)
    A(ctx,'noah',960,1060,1.0,t,face=0.0,look=(0.5,-0.2) if lt>D*0.4 else (0,0),pose='cover' if lt<D*0.25 else 'shrug',expr='surprised')
    ctx.restore(); vignette(ctx,0.5)
@shot('long_timer')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,560,1.3)); bg(ctx,'street'); warm(ctx,0.04)
    sil(ctx,960,990,1.1,'#3a5a9a'); glow_pill(ctx,960,990-350*1.1,"41y 2m 7d",44,CYAN)
    rrect(ctx,1030,900,150,120,14); fill_stroke(ctx,'#a86a3a',5)
    A(ctx,'noah',420,1060,0.85,t,face=0.5,look=(1,-0.4),pose='down',expr='surprised',mouth=0)
    ctx.restore(); vignette(ctx,0.4)
def crosswalk_scene(ctx,t,u,grab=0.0,car_x=None,timer_a=1.0,txt="00:00:11"):
    bg(ctx,'street_night') if False else bg(ctx,'street')
    for i in range(7): ctx.rectangle(700+i*80,960,50,120); setc(ctx,'#ffffff',0.85); ctx.fill()
    gx=lerp(1000,880,grab)
    sil(ctx,gx,975,0.85,'#c86a9a',head_down=True,phone=True)
    if timer_a>0: glow_pill(ctx,gx,975-330*0.85,txt,34,RED,timer_a)
    A(ctx,'noah',lerp(560,720,grab),1060,0.9,t,face=0.6,look=(1,0),pose='reach' if grab>0 else 'down',expr='determined' if grab>0 else 'worried',mouth=0)
    if car_x is not None: car(ctx,car_x,1060,1.1,color='#c84a4a',facing=-1,t=t,wheel=t*30)
@shot('crosswalk')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,620,1.45)); crosswalk_scene(ctx,t,lt/D,txt=fmt(11-lt*0.5)); ctx.restore(); vignette(ctx,0.45)
@shot('crosswalk2')
def _(ctx,t,lt,D):
    u=lt/D; g=ease(clamp(u/0.2)); cx=lerp(2400,-600,clamp((u-0.15)/0.3))
    ctx.save(); cam(ctx,960,600,1.1,shake=6 if 0.2<u<0.4 else 0,t=t)
    crosswalk_scene(ctx,t,u,grab=g,car_x=cx,timer_a=1-clamp((u-0.5)/0.35),txt="00:00:03")
    ctx.restore()
    if 0.2<u<0.42: speed_lines(ctx,960,800,t,20,alpha=0.3,rin=300)
    vignette(ctx,0.45)
def bench_scene(ctx,t,u,man=True,txt="00:03:00",ta=1.0):
    bg(ctx,'park_day'); bench(ctx,1100,920,1.0)
    if man:
        setc(ctx,'#4a5a8a'); ctx.arc(1100,610,58,0,6.28); ctx.fill(); rrect(ctx,1030,670,140,200,50); ctx.fill(); rrect(ctx,1040,840,180,50,20); ctx.fill(); rrect(ctx,1180,840,50,160,20); ctx.fill()
        rrect(ctx,1135,560,30,60,6); setc(ctx,'#1a1a2a'); ctx.fill()
        if ta>0: glow_pill(ctx,1100,500,txt,40,RED,ta)
@shot('bench_man')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1000,600,1.0),(1000,600,1.3)); bench_scene(ctx,t,lt/D,txt=fmt(180-lt))
    A(ctx,'noah',600,1060,0.9,t,face=0.5,look=(1,-0.2),pose='down',expr='worried',mouth=0)
    ctx.restore(); vignette(ctx,0.45)
@shot('bench_go')
def _(ctx,t,lt,D):
    u=lt/D; k=ease(clamp((u-0.55)/0.4))
    ctx.save(); cam(ctx,900,600,1.25); bg(ctx,'park_day'); bench(ctx,1100,920,1.0)
    mx=lerp(1100,2100,k)
    setc(ctx,'#4a5a8a')
    if k<=0:
        ctx.arc(1100,610,58,0,6.28); ctx.fill(); rrect(ctx,1030,670,140,200,50); ctx.fill(); rrect(ctx,1040,840,180,50,20); ctx.fill(); rrect(ctx,1180,840,50,160,20); ctx.fill()
        glow_pill(ctx,1100,500,"00:01:12",40,RED)
    else:
        sil(ctx,mx,1060,0.9,'#4a5a8a'); glow_pill(ctx,mx,1060-330*0.9,"00:01:10",36,RED,1-k)
    A(ctx,'noah',700,1060,0.9,t,face=0.5,look=(1,-0.2),pose='point' if u<0.55 else 'down',expr='determined' if u<0.55 else 'happy')
    ctx.restore(); vignette(ctx,0.45)
@shot('square_timers')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.15)); bg(ctx,'square')
    crowd(ctx,t,seed=31,n=8,y=1080,s=0.8)
    A(ctx,'noah',960,1060,0.95,t,face=0.0,look=(0,-0.6),pose='down',expr='worried',mouth=0)
    ctx.restore(); vignette(ctx,0.45)
DATE="MARCH 14  ·  2 YEARS AGO"
@shot('emma_intro')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(1160,600,1.4)); bg(ctx,'school_front')
    crowd(ctx,t,seed=41,n=4,y=1080,s=0.7,a=0.8)
    A(ctx,'emma',1160,1060,0.95,t,walk=t*1.0,face=-0.3,look=(-0.2,0),pose='hold',expr='happy',mouth=0)
    A(ctx,'noah',560,1060,0.95,t,face=0.6,look=(1,-0.1),pose='down',expr='normal',mouth=0)
    ctx.restore(); vignette(ctx,0.45)
@shot('emma_head')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,2.0),(960,460,2.1)); bg(ctx,'school_front')
    A(ctx,'emma',960,1060,1.0,t,face=0.0,look=(0.2,0),pose='hold',expr='happy',mouth=0)
    k=clamp((lt-D*0.3)/0.4)
    for i in range(6):
        a=t*2+i*1.05; ctx.arc(960+math.cos(a)*120,360+math.sin(a)*24,6,0,6.28); setc(ctx,(1,1,1,0.6*k)); ctx.fill()
    ctx.restore(); vignette(ctx,0.5)
@shot('emma_date')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,460,2.1),(960,500,1.8)); bg(ctx,'school_front')
    A(ctx,'emma',960,1060,1.0,t,face=0.0,look=(0.2,0),pose='hold',expr='happy',mouth=0)
    a=0.65+0.35*abs(math.sin(t*3)); glow_pill(ctx,960,360,DATE,30,RED,a*ease_out(clamp(lt/0.5)))
    ctx.restore(); vignette(ctx,0.55)
@shot('noah_confused')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.5,lt/D)); bg(ctx,'school_front')
    A(ctx,'noah',960,1060,1.0,t,face=0.3,look=(0.5,-0.6),pose='chin1',expr='worried')
    ctx.restore(); vignette(ctx,0.5)
@shot('emma_smile')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,580,1.5)); bg(ctx,'school_front')
    A(ctx,'noah',760,1060,0.95,t,face=0.5,look=(1,-0.2),pose='down',expr='worried',mouth=0)
    A2(ctx,'emma',1160,1060,0.92,t,timer=(DATE,RED,0.7+0.3*abs(math.sin(t*3)),24),face=-0.5,look=(-1,0),pose='wave',expr='happy',mouth=0)
    ctx.restore(); vignette(ctx,0.45)
@shot('noah_board')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1100,500,1.3)); bg(ctx,'noah_room'); night(ctx,0.2)
    rrect(ctx,1080,160,700,480,10); fill_stroke(ctx,'#c8a070',8,'#7a5a3a')
    notes=[(1200,260,"MARCH 14?"),(1470,250,"2 YEARS AGO"),(1240,460,"EMMA"),(1600,470,"WHAT HAPPENED?")]
    for i,(x,y,s_) in enumerate(notes): paper_note(ctx,x,y,240,130,['#fff6a0','#ffd0e8','#c8f0ff','#d8ffd0'][i],[s_],rot=(i%2-0.5)*0.12,size=30)
    for a_,b_ in ((0,1),(1,2),(2,3),(0,3)): ctx.move_to(*notes[a_][:2]); ctx.line_to(*notes[b_][:2]); setc(ctx,'#d8203a'); ctx.set_line_width(4); ctx.stroke()
    A(ctx,'noah',800,1060,1.0,t,face=0.6,look=(1,-0.4),pose='point',expr='determined',mouth=0)
    ctx.restore(); vignette(ctx,0.45)
@shot('old_photos')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a2a5a'),(1,'#0a0612')])); ctx.paint()
    phone_frame(ctx,960,560,1.0); setc(ctx,'#14141e'); ctx.fill()
    T(ctx,"Photos · March 14",0,-330,32,'#ffffff',HF)
    ctx.save(); rrect(ctx,-200,-280,400,300,16); ctx.clip()
    ctx.set_source(lingrad(0,-280,0,20,[(0,'#3a2a6a'),(1,'#8a4a8a')])); ctx.paint()
    for i in range(12): ctx.arc(-200+i*36,-250+(i%3)*14,7,0,6.28); setc(ctx,['#ffd04a','#ff7ab4','#7ad0ff'][i%3]); ctx.fill()
    T(ctx,"SPRING DANCE",0,-170,44,'#ffffff',HF)
    for j in range(5): sil(ctx,-160+j*80,40,0.42,COLS[j])
    ctx.restore()
    for j in range(6): rrect(ctx,-200+(j%3)*136,50+(j//3)*136,128,128,10); setc(ctx,['#5a4a8a','#8a4a6a','#4a6a8a'][j%3]); ctx.fill()
    ctx.restore(); vignette(ctx,0.5)
def flash_scene(ctx,t,ekw,letter_k=1.0):
    bg(ctx,'festival'); 
    A(ctx,'emma',960,1060,1.0,t,**ekw)
    overlay_tint(ctx,(0.6,0.45,0.25),0.25)
def flash_frame(ctx):
    vignette(ctx,0.7,color=(0.15,0.1,0.05))
    T(ctx,"2 YEARS AGO",960,90,40,(1,0.95,0.85,0.8),HF)
def letter_hold(c,hl,hr):
    if hl and hr:
        x=(hl[0]+hr[0])/2; y=(hl[1]+hr[1])/2
        c.save(); c.translate(x,y-30); rrect(c,-55,-38,110,76,6); fill_stroke(c,'#fffaf0',4,'#c8a888'); c.move_to(-55,-38); c.line_to(0,5); c.line_to(55,-38); setc(c,'#c8a888'); c.set_line_width(3); c.stroke()
        c.arc(0,8,10,0,6.28); setc(c,'#ff4f8a'); c.fill(); c.restore()
@shot('flash_letter')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.5))
    if u<0.6: flash_scene(ctx,t,dict(face=0.0,look=(0.4,-0.3),pose='hold',expr='worried',blush=0.6,mouth=0,hand_obj=letter_hold))
    else:
        bg(ctx,'festival'); A(ctx,'emma',lerp(960,200,ease((u-0.6)/0.4)),1060,1.0,t,walk=t*1.0,face=-0.8,look=(-1,0.4),pose='hold',expr='sad',mouth=0,hand_obj=letter_hold); overlay_tint(ctx,(0.6,0.45,0.25),0.25)
    ctx.restore(); flash_frame(ctx)
@shot('flash_letter2')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#e8d0b0'),(1,'#6a4a2a')])); ctx.paint()
    ctx.save(); ctx.translate(960,560); ctx.rotate(-0.05); z=lerp(1.0,1.1,lt/D); ctx.scale(z,z)
    rrect(ctx,-500,-300,1000,600,14); fill_stroke(ctx,'#fffaf0',8,'#c8a888')
    ctx.move_to(-500,-300); ctx.line_to(0,40); ctx.line_to(500,-300); setc(ctx,'#c8a888'); ctx.set_line_width(6); ctx.stroke()
    ctx.arc(0,60,46,0,6.28); setc(ctx,'#ff4f8a'); ctx.fill()
    k=ease_out(clamp((lt-0.3)/0.6)); T(ctx,"To Noah",0,220,110,(0.6,0.2,0.4,k),SF)
    ctx.restore(); flash_frame(ctx)
@shot('noah_shock')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.6,lt/D)); bg(ctx,'noah_room'); night(ctx,0.35)
    A(ctx,'noah',960,1060,1.0,t,face=0.0,look=(0,0.2),pose='hold',expr='wide',blush=0.5)
    ctx.restore(); vignette(ctx,0.55)
def bathroom(ctx,t,timer_a=0.0,txt="00:15:00",nkw=None):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a3a5a'),(1,'#1a2440')])); ctx.paint()
    for x in range(0,W,120):
        for y in range(0,H,120): rrect(ctx,x+4,y+4,112,112,6); setc(ctx,'#34466a'); ctx.fill()
    rrect(ctx,560,120,800,760,30); fill_stroke(ctx,'#c8d8e8',10,'#8a9ab0')
    ctx.save(); rrect(ctx,580,140,760,720,24); ctx.clip()
    ctx.set_source(lingrad(0,140,0,860,[(0,'#8aa0c0'),(1,'#5a6a8a')])); ctx.paint()
    A(ctx,'noah',960,1110,1.15,t,**(nkw or dict(face=0.0,look=(0,0),pose='down',expr='half',mouth=0)))
    if timer_a>0: glow_pill(ctx,960,420,txt,44,RED,timer_a)
    ctx.move_to(640,160); ctx.line_to(820,160); ctx.line_to(640,400); setc(ctx,(1,1,1,0.15)); ctx.fill()
    ctx.restore()
    rrect(ctx,460,900,1000,200,20); setc(ctx,'#e8eef6'); ctx.fill()
@shot('mirror')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,520,1.3)); bathroom(ctx,t); ctx.restore(); night(ctx,0.15); vignette(ctx,0.55)
@shot('mirror2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.3),(960,480,1.7)); bathroom(ctx,t,timer_a=ease_out(clamp(lt/0.6))*(0.7+0.3*abs(math.sin(t*4))),txt=fmt(900-lt),nkw=dict(face=0.0,look=(0,-0.4),pose='down',expr='wide',mouth=0)); ctx.restore(); vignette(ctx,0.6)
@shot('noah_realize')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.6,lt/D)); bg(ctx,'noah_room'); night(ctx,0.35)
    A2(ctx,'noah',960,1060,1.0,t,timer=(fmt(880-lt),RED),face=0.1,look=(0.2,0.2),pose='chin1',expr='determined')
    ctx.restore(); vignette(ctx,0.55)
@shot('noah_run')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960+((lt*400)%400),580,1.2); bg(ctx,'street_night')
    A(ctx,'noah',960+((lt*400)%400),1060,0.95,t,face=0.85,run=lt*3.6,lean=0.25,expr='determined',mouth=0); ctx.restore()
    speed_lines(ctx,960,560,t,20,alpha=0.2,rin=500); vignette(ctx,0.5)
@shot('noah_run2')
def _(ctx,t,lt,D):
    u=lt/D; bgn=['stairwell','street_night','house_night'][min(2,int(u*3))]
    ctx.save(); cam(ctx,960,580,1.15); bg(ctx,bgn)
    A2(ctx,'noah',lerp(200,1700,(u*3)%1),1060,0.95,t,timer=(fmt(60-lt*3),RED,1.0,26),face=0.85,run=lt*4,lean=0.3,expr='determined',mouth=0)
    ctx.restore(); speed_lines(ctx,960,560,t,26,alpha=0.25,rin=480); vignette(ctx,0.5)
def door_night(ctx,t,nkw,ekw=None,timer=None,etimer=None):
    bg(ctx,'doorstep'); night(ctx,0.45)
    if ekw:
        ctx.set_source(radgrad(1250,600,20,500,[(0,(1,0.85,0.5,0.35)),(1,(1,0.85,0.5,0))])); ctx.arc(1250,600,500,0,6.28); ctx.fill()
        A2(ctx,'emma',1180,1060,0.95,t,timer=etimer,**ekw)
    A2(ctx,'noah',760 if ekw else 960,1060,1.0,t,timer=timer,**nkw)
@shot('knock')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(960,560,1.5)); door_night(ctx,t,dict(face=-0.1,look=(0,-0.1),pose='point',expr='worried',mouth=0),timer=(fmt(14-lt),RED)); ctx.restore()
    for i in range(3):
        k=lt-0.6-i*0.35
        if 0<k<0.3: T(ctx,"knock",1350,320+i*90,50,(1,1,1,1-k/0.3),HF)
    vignette(ctx,0.5)
EMMA_K=dict(face=-0.5,look=(-1,0),pose='hold',expr='surprised')
@shot('emma_door')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1180,620,2.3); door_night(ctx,t,dict(face=0.5,look=(1,0),pose='down',expr='worried',mouth=0),ekw=dict(EMMA_K),etimer=(DATE,RED,0.8,24)); ctx.restore(); vignette(ctx,0.5)
@shot('noah_confess1')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,lerp(2.3,2.5,lt/D)); door_night(ctx,t,dict(face=0.5,look=(1,-0.1),pose='down',expr='determined'),ekw=dict(EMMA_K,mouth=0),timer=(fmt(8-lt*0.5),RED)); ctx.restore(); vignette(ctx,0.5)
@shot('emma_shock')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1180,620,2.4); door_night(ctx,t,dict(face=0.5,look=(1,0),pose='down',expr='worried',mouth=0),ekw=dict(face=-0.5,look=(-1,0),pose='cover',expr='wide',blush=0.8),etimer=(DATE,RED,0.8,24)); ctx.restore(); vignette(ctx,0.5)
@shot('noah_confess')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,lerp(2.3,2.6,lt/D)); door_night(ctx,t,dict(face=0.5,look=(1,-0.1),pose='down',expr='happy',blush=0.7),ekw=dict(EMMA_K,mouth=0),timer=("00:00:02",RED)); ctx.restore(); vignette(ctx,0.5)
@shot('date_fade')
def _(ctx,t,lt,D):
    u=lt/D; a=(1-clamp((u-0.25)/0.45))*(0.6+0.4*abs(math.sin(t*9)))
    ctx.save(); camlerp(ctx,lt,D,(1000,560,1.6),(960,600,1.3)); door_night(ctx,t,dict(face=0.5,look=(1,-0.1),pose='down',expr='happy',blush=0.7,mouth=0),ekw=dict(face=-0.5,look=(-1,0),pose='clasp',expr='happy',blush=0.9,mouth=0),timer=("00:00:01",RED,a) if a>0.01 else None,etimer=(DATE,RED,a,24) if a>0.01 else None); ctx.restore()
    if 0.45<u<0.7: sparkles(ctx,t,980,300,400,12,color='#ffd0e8')
    vignette(ctx,0.5)
@shot('end_door')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,600,1.0)); door_night(ctx,t,dict(face=0.5,look=(1,-0.2),pose='down',expr='happy',blush=0.6,mouth=0),ekw=dict(face=-0.5,look=(-1,-0.2),pose='clasp',expr='happy',blush=0.8,mouth=0)); ctx.restore()
    hearts(ctx,t,970,380,140,3,col='#ffb0d0'); vignette(ctx,0.5)
