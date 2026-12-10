import cairo, math, random
from lib import *
from chars import draw_char, CHARS, SKIN, draw_head
import bgs, bgs2
from bgs import bg, cherry_tree
import timeline as TL
TL.SPK['R']='reporter'
import base
from base import blink, cam, camlerp, fade, overlay_tint, speed_lines, caption_card, phone, hand_close, crowd, sparkles, PET, PET_FEW, PET_BIG, BANNER, vignette
def A(ctx,key,x,y,s,t,**kw):
    who=key.split('_')[0]
    kw.setdefault('mouth',TL.talk(who,t)); kw.setdefault('blink',blink(t,hash(who)%5)); kw.setdefault('t',t)
    draw_char(ctx,key,x,y,s,**kw)
S={}
def shot(name):
    def d(f): S[name]=f; return f
    return d
def tiled(ctx,name,off):
    s,sc=bgs.cached(name,bgs.BGS[name])
    off=off%W
    for k in (0,1):
        ctx.save(); ctx.translate(-off+k*W,0); ctx.scale(1/sc,1/sc); ctx.set_source_surface(s,0,0); ctx.paint(); ctx.restore()
def badge(ctx,kind,txt,lt,x=70,y=80):
    a=ease_out(clamp((lt-0.2)/0.5)); 
    if a<=0: return
    pro=kind=='PRO'; col='#2ac86a' if pro else '#ff3a5a'
    w=text_width(ctx,txt,40)+170
    ctx.save(); ctx.translate(x-(1-a)*300,y)
    rrect(ctx,0,0,w,84,42); setc(ctx,'#1a0e2a',0.85*a); ctx.fill_preserve(); setc(ctx,col,a); ctx.set_line_width(5); ctx.stroke()
    ctx.arc(46,42,28,0,6.28); setc(ctx,col,a); ctx.fill()
    setc(ctx,'#ffffff',a); ctx.set_line_width(8); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if pro: ctx.move_to(33,43); ctx.line_to(43,53); ctx.line_to(60,32); ctx.stroke()
    else: ctx.move_to(35,31); ctx.line_to(57,53); ctx.move_to(57,31); ctx.line_to(35,53); ctx.stroke()
    text(ctx,txt,92,57,40,(1,1,1,a),align='left')
    ctx.restore()
def flashes(ctx,t,n=12,area=(0,150,W,700),seed=0,alpha=1):
    R=random.Random(int(t*10)+seed)
    for i in range(n):
        if R.random()<0.5: continue
        x=R.uniform(area[0],area[2]); y=R.uniform(area[1],area[3])
        ctx.set_source(radgrad(x,y,0,40,[(0,(1,1,1,0.95*alpha)),(1,(1,1,1,0))])); ctx.arc(x,y,40,0,6.28); ctx.fill()
        setc(ctx,'#ffffff',alpha); star4(ctx,x,y,22); ctx.fill()
class Confetti:
    def __init__(s,n=120,seed=3):
        R=random.Random(seed); s.p=[(R.uniform(0,W),R.uniform(-H,0),R.uniform(150,320),R.uniform(0,6),R.choice(['#ff4fae','#ffd04a','#5ac8ff','#7aff9a','#ffffff','#c89aff'])) for i in range(n)]
    def draw(s,ctx,lt,alpha=1):
        for x,y,v,ph,c in s.p:
            yy=y+v*lt
            if yy>H+20 or yy<-20: continue
            ctx.save(); ctx.translate(x+math.sin(lt*2+ph)*30,yy); ctx.rotate(lt*3+ph); ctx.scale(1,abs(math.cos(lt*4+ph)))
            ctx.rectangle(-8,-5,16,10); setc(ctx,c,alpha); ctx.fill(); ctx.restore()
CONF=Confetti()
def rain(ctx,t,alpha=0.5,n=160):
    R=random.Random(1)
    setc(ctx,'#bcd8ff',alpha); ctx.set_line_width(2)
    for i in range(n):
        x=(R.uniform(0,W)+t*120)%W; y=(R.uniform(0,H)+t*1400)%(H+100)-50
        ctx.move_to(x,y); ctx.line_to(x-8,y+40); ctx.stroke()
def snow(ctx,t,alpha=0.8,n=120):
    R=random.Random(2)
    for i in range(n):
        x=(R.uniform(0,W)+math.sin(t+i)*30)%W; y=(R.uniform(0,H)+t*R.uniform(60,140))%H
        setc(ctx,'#ffffff',alpha); ctx.arc(x,y,R.uniform(3,7),0,6.28); ctx.fill()
def stopwatch(ctx,x,y,s,val=None):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.rectangle(-8,-62,16,14); setc(ctx,'#888'); ctx.fill()
    ctx.arc(0,0,50,0,6.28); fill_stroke(ctx,'#ff4fae',4); ctx.arc(0,0,38,0,6.28); fill_stroke(ctx,'#ffffff',3)
    if val: text(ctx,val,0,10,24,'#1a1a2a',font="DejaVu Sans Mono")
    else: setc(ctx,OL); ctx.set_line_width(4); ctx.move_to(0,0); ctx.line_to(0,-30); ctx.stroke()
    ctx.restore()
def milk(ctx,x,y,s=1):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-18,-60,36,80,10); fill_stroke(ctx,'#ffc0dc',3); ctx.rectangle(-10,-75,20,16); fill_stroke(ctx,'#ff4fae',3)
    text(ctx,"♥",0,-10,22,'#ff4fae',font="DejaVu Sans"); ctx.restore()
def medal(ctx,x,y,s,rot=0,back=False,spin=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    if spin is not None and abs(spin)<1:
        ctx.scale(max(abs(spin),0.03),1)
    ctx.arc(0,0,90,0,6.28)
    if back: ctx.set_source(radgrad(-20,-30,5,110,[(0,'#6a6a7a'),(1,'#2a2a3a')]))
    else: ctx.set_source(radgrad(-25,-30,5,110,[(0,'#fff6b0'),(0.6,'#f2c02a'),(1,'#b8860b')]))
    ctx.fill_preserve(); setc(ctx,'#5a3a00' if not back else '#111'); ctx.set_line_width(6); ctx.stroke()
    ctx.arc(0,0,66,0,6.28); setc(ctx,'#ffffff' if not back else '#000',0.3); ctx.set_line_width(4); ctx.stroke()
    if back:
        text(ctx,"PRESSURE",0,12,30,'#ff5a7a',font="Fredoka Light")
        setc(ctx,'#000'); ctx.set_line_width(3); ctx.move_to(-40,-60); ctx.line_to(-10,-20); ctx.line_to(-30,10); ctx.line_to(5,50); ctx.stroke()
    else: text(ctx,"1",0,30,90,'#8a5a00',font="Fredoka Light")
    ctx.restore()
def medal_on(ctx,hx,hy,s=0.35):
    # ribbon + medal hanging at chest point (hx,hy is neck)
    setc(ctx,'#2141c4'); ctx.set_line_width(10); ctx.move_to(hx-30,hy); ctx.line_to(hx,hy+90); ctx.line_to(hx+30,hy); ctx.stroke()
    medal(ctx,hx,hy+120,s)
def sign(text1,text2='♥'):
    def f(c,hl,hr):
        if not hl or not hr: return
        x=(hl[0]+hr[0])/2; y=min(hl[1],hr[1])-110
        c.save(); c.translate(x,y); c.rotate(math.sin(c.get_matrix()[4]*0.0+0)*0)
        rrect(c,-190,-90,380,180,12); fill_stroke(c,'#ffffff',5)
        text(c,text1,0,-8,44,'#ff3a9a',font="Fredoka Light"); text(c,text2,0,58,46,'#2141c4',font="Fredoka Light")
        c.restore()
    return f
def section_card(ctx,t,lt,D,part,title,icon):
    ctx.set_source(lingrad(0,0,W,H,[(0,'#2a1060'),(1,'#a0307a')])); ctx.paint()
    PET_BIG.draw(ctx,t,0.6)
    a=ease_out(clamp(lt/0.6)); b=ease_out(clamp((lt-0.3)/0.6))
    text(ctx,part,W/2,430,50,(1,0.8,0.95,a),font="Fredoka Light")
    ctx.save(); ctx.translate(W/2,580); sc=lerp(1.5,1,b); ctx.scale(sc,sc)
    text(ctx,title,0,0,150,(1,1,1,b),font="Fredoka Light",outline=(0.3,0.05,0.35,b),olw=18); ctx.restore()
    icon(ctx,W/2,780,b)
    sparkles(ctx,t,W/2,560,600,14,alpha=b)
    fade(ctx,lt,D,0.25,0.35)

# ================= HOOK =================
@shot('stad_crowd')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,380,1.5),(960,520,1.0)); bg(ctx,'stadium')
    text(ctx,"CARTER",960,400,70,'#ffd04a',font="Fredoka Light")
    flashes(ctx,t,20,(0,200,W,680)); ctx.restore(); vignette(ctx,0.5)
    if lt<1.0: overlay_tint(ctx,(0,0,0),1-lt)
@shot('blocks')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,640,1.6),(900,600,2.2)); bg(ctx,'stadium')
    for i,k in enumerate(('runner1','runner2')): A(ctx,k,540+i*700,1080,0.95,t,lean=0.25,face=0.3,expr='determined',pose='down',mouth=0)
    A(ctx,'noah_run',900,1080,1.0,t,lean=0.25,face=0.15,expr='determined',pose='down',mouth=0,look=(0,-0.2))
    ctx.restore()
    caption_card(ctx,"LANE 4","Noah Carter · 17 · Maple Ridge",lt,y=130)
    vignette(ctx,0.6)
@shot('race')
def _(ctx,t,lt,D):
    sp=900; off=lt*sp
    tiled(ctx,'trackside',off)
    lanes=[(760,0.7,'runner0'),(840,0.78,'runner3'),(925,0.86,'noah_run'),(1010,0.94,'runner5'),(1080,1.0,'runner2')]
    prog=clamp(lt/(D-1.0))
    for i,(y,s,k) in enumerate(lanes):
        lead=(prog**1.5)*600 if k=='noah_run' else math.sin(i*1.7)*80-prog*60*i
        x=820+lead+(0 if k=='noah_run' else (i-2)*30)
        A(ctx,k,x,y+120,s*1.15,t,run=lt*2.6+i*0.3,lean=0.18,face=0.9,look=(1,0),expr='determined',mouth=0)
    # motion streaks
    R=random.Random(int(lt*20))
    for i in range(18):
        y=R.uniform(150,1050); x=R.uniform(0,W)
        setc(ctx,'#ffffff',0.25); ctx.set_line_width(R.uniform(2,5)); ctx.move_to(x,y); ctx.line_to(x+R.uniform(150,400),y); ctx.stroke()
    # finish line approaching
    fx=W+300-max(0,(lt-(D-2.0)))*1400
    if fx<W+50: ctx.rectangle(fx,680,22,400); setc(ctx,'#ffffff'); ctx.fill()
    # timer
    tm=min(9.79,lt/(D-1.0)*9.79)
    rrect(ctx,1560,60,300,90,14); setc(ctx,'#0a0a1a',0.85); ctx.fill(); text(ctx,f"{tm:5.2f}",1710,128,64,'#ffd04a',font="DejaVu Sans Mono")
    if lt<0.4: overlay_tint(ctx,(1,1,1),1-lt/0.4)
@shot('finish')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,660,1.5),(960,620,1.2)); bg(ctx,'stadium')
    a=clamp(lt/0.4)
    rrect(ctx,800,300,320,150,10); setc(ctx,'#0a0a1a'); ctx.fill()
    text(ctx,"9.79",960,395,90,(1,0.82,0.25,a),font="DejaVu Sans Mono"); text(ctx,"WORLD RECORD",960,438,26,(1,1,1,a))
    A(ctx,'noah_run',960,1080,1.15,t,pose='reachup',expr='happy',mouth=0.6,face=0)
    flashes(ctx,t,24,(0,150,W,800))
    ctx.restore(); CONF.draw(ctx,lt)
    if lt<0.15: overlay_tint(ctx,(1,1,1),0.9)
    k=ease_out(clamp(lt/0.5)); ctx.save(); ctx.translate(W/2,840); ctx.scale(k,k)
    rrect(ctx,-520,-80,1040,110,20); setc(ctx,'#2141c4',0.9); ctx.fill()
    text(ctx,"WORLD CHAMPION",0,0,86,'#ffd04a',font="Fredoka Light",outline=(0.35,0.1,0.0,1),olw=16); ctx.restore()
@shot('noah_search')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,520,2.3),(960,500,2.6)); bg(ctx,'stadium')
    lk=math.sin(lt*1.2)
    A(ctx,'noah_run',960,1080,1.1,t,face=lk*0.6,look=(lk,-0.2),pose='down',mouth=0,expr='normal')
    flashes(ctx,t,8,(0,150,W,800),alpha=0.5)
    ctx.restore(); vignette(ctx,0.55)
@shot('emma_sign')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.3),(960,560,1.5))
    s,sc=bgs.cached('trackside',bgs.BGS['trackside']); ctx.save(); ctx.translate(-480,-300); ctx.scale(1.5/sc,1.5/sc); ctx.set_source_surface(s,0,0); ctx.paint(); ctx.restore()
    crowd(ctx,t,1300,14,seed=3,color='#2a1440',scale=1.1,cheer=0.8)
    A(ctx,'emma',960,1180,1.05,t,pose='reachup',face=0,expr='happy' if lt>D*0.5 else 'normal',blush=0.5,mouth=0,hand_obj=sign("RUN, NOAH, RUN!","GO #4!"))
    crowd(ctx,t,1420,10,seed=8,color='#140a24',scale=1.3,cheer=0.8)
    ctx.restore(); flashes(ctx,t,6,alpha=0.4); vignette(ctx,0.45)
@shot('point')
def _(ctx,t,lt,D):
    h=D*0.45
    if lt<h:
        ctx.save(); camlerp(ctx,lt,h,(960,540,1.8),(960,520,2.0)); bg(ctx,'stadium')
        A(ctx,'noah_run',960,1080,1.1,t,pose='point',face=0.5,look=(1,-0.3),expr='happy',mouth=0)
        flashes(ctx,t,14,(0,150,W,800)); ctx.restore()
        speed_lines(ctx,1300,450,t,25,'#ffffff',0.3)
    else:
        l2=lt-h
        ctx.save(); camlerp(ctx,l2,D-h,(960,560,1.8),(960,540,2.1))
        s,sc=bgs.cached('trackside',bgs.BGS['trackside']); ctx.save(); ctx.translate(-480,-300); ctx.scale(1.5/sc,1.5/sc); ctx.set_source_surface(s,0,0); ctx.paint(); ctx.restore()
        A(ctx,'emma',960,1180,1.05,t,pose='cover' if l2<1.2 else 'chin',face=0,expr='wide' if l2<1.2 else 'happy',blush=1.0,mouth=0)
        ctx.restore()
        for i in range(6):
            x=700+i*110+math.sin(t*2+i)*20; y=600-((t*120+i*70)%420)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,30); setc(ctx,'#ff5aa8',0.85); ctx.fill(); ctx.restore()
        vignette(ctx,0.45)
    if lt>D-0.4: overlay_tint(ctx,(1,1,1),(lt-(D-0.4))/0.4)
@shot('title')
def _(ctx,t,lt,D):
    z=lerp(1.08,1.0,ease(lt/D))
    ctx.save(); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-W/2,-1067/2)
    ctx.set_source_surface(BANNER,0,0); ctx.paint(); ctx.restore()
    setc(ctx,'#1a0830',0.55); ctx.paint(); PET_BIG.draw(ctx,t,0.8)
    medal(ctx,W/2,250,0.9*ease_out(clamp(lt/0.6)) or 0.01,spin=math.cos(t*2))
    a1=ease_out((lt-0.4)/0.6); a2=ease_out((lt-1.1)/0.6)
    for (s_,y,a,col) in (("WHAT IF YOUR CRUSH",520,a1,'#ffffff'),("IS A WORLD CHAMPION?",660,a2,'#ffd04a')):
        if a<=0: continue
        ctx.save(); ctx.translate(W/2,y); sc=lerp(1.4,1,a); ctx.scale(sc,sc)
        text(ctx,s_,0,0,120,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.18,0.02,0.25,a),olw=18); ctx.restore()
    sparkles(ctx,t,W/2,540,700,16,alpha=0.9)
    if lt<0.5: overlay_tint(ctx,(1,1,1),1-lt/0.5)
    fade(ctx,lt,D,0,0.5)

# ================= BEFORE =================
@shot('dawn_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,580,1.1)); bg(ctx,'dawn')
    x=lerp(-100,2000,lt/D); A(ctx,'noah_run',x,800,0.45,t,run=lt*2.4,lean=0.15,face=0.9,mouth=0)
    ctx.restore(); PET_FEW.draw(ctx,t,0.6)
    caption_card(ctx,"6 MONTHS EARLIER","Maple Ridge · 5:00 a.m.",lt,y=130); fade(ctx,lt,D,0.5,0)
@shot('dawn_run')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960+lt*40,620,1.4); bg(ctx,'dawn')
    A(ctx,'noah_run',960+lt*40,1000,1.0,t,run=lt*2.4,lean=0.15,face=0.9,expr='determined',mouth=0,sweat=True)
    ctx.restore()
    u=lt/D
    if u<0.4: overlay_tint(ctx,(0.2,0.25,0.45),0.35); rain(ctx,t,0.6); text(ctx,"RAIN",160,130,50,(1,1,1,0.8),font="Fredoka Light")
    elif u<0.7: overlay_tint(ctx,(0.7,0.8,1.0),0.3); snow(ctx,t); text(ctx,"SNOW",160,130,50,(1,1,1,0.8),font="Fredoka Light")
    else: overlay_tint(ctx,(0.02,0.02,0.1),0.6); text(ctx,"DARKNESS",200,130,50,(1,1,1,0.8),font="Fredoka Light")
    speed_lines(ctx,960,540,t,14,'#ffffff',0.15,rin=600)
@shot('dawn_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(980,540,1.55)); bg(ctx,'dawn')
    def obj(c,hl,hr):
        if hl: milk(c,hl[0],hl[1]-10,1.0); milk(c,hl[0]-30,hl[1]+5,0.9)
        if hr: stopwatch(c,hr[0],hr[1]-30,0.9)
    A(ctx,'emma',1000,1060,1.05,t,pose='hold',face=-0.2,expr='happy',blush=0.4,mouth=0,hand_obj=obj)
    ctx.restore(); PET_FEW.draw(ctx,t,0.7); vignette(ctx,0.35)
def dawn_pair(ctx,t,ek=None,nk=None):
    bg(ctx,'dawn')
    def obj(c,hl,hr):
        if hr: stopwatch(c,hr[0],hr[1]-30,0.9,"11.2")
    A(ctx,'noah_run',760,1060,1.05,t,**(nk or dict(face=0.5,look=(1,0),pose='hips',sweat=True,expr='normal')))
    A(ctx,'emma',1150,1060,1.0,t,hand_obj=obj,**(ek or dict(face=-0.5,look=(-1,0),pose='point',expr='normal',blush=0.3)))
@shot('dawn_two')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,620,1.5),(960,600,1.65))
    ek=dict(face=-0.5,look=(-1,0),pose='hips' if lt>D*0.7 else 'point',expr='happy' if (lt>D*0.75 and not TL.speaking('emma',t)) else 'normal',blush=0.4)
    dawn_pair(ctx,t,ek); ctx.restore(); PET_FEW.draw(ctx,t,0.6)
@shot('dawn_bench')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,640,1.3),(960,620,1.45)); bg(ctx,'dawn')
    ctx.rectangle(560,880,800,30); fill_stroke(ctx,'#8a9ab8',4)
    ph=math.sin(lt*1.4)
    A(ctx,'noah_run',800,1080,1.0,t,sit=True,face=0.4 if ph>0 else -0.2,look=(1,0) if ph>0 else (-1,0.3),blush=0.7,mouth=0)
    A(ctx,'emma',1130,1080,1.0,t,sit=True,flip=True,face=0.4 if ph<0 else -0.2,look=(1,0) if ph<0 else (-1,0.3),pose='clasp',blush=0.8,mouth=0)
    ctx.restore(); PET.draw(ctx,t,0.8)
    for i in range(3):
        x=960+math.sin(t+i*2)*60; y=500-((t*60+i*90)%260)
        ctx.save(); ctx.translate(x,y); heart(ctx,0,0,20); setc(ctx,'#ff7ac0',0.7); ctx.fill(); ctx.restore()
@shot('letter')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffcf9a'),(1,'#d87a8a')])); ctx.paint()
    op=ease(clamp((lt-0.5)/1.0)); rise=ease_out(clamp((lt-1.2)/0.8))
    ctx.save(); ctx.translate(960,600)
    rrect(ctx,-420,-20-rise*300,840,460,10); fill_stroke(ctx,'#fffdf6',5)
    if rise>0.1:
        a=clamp(rise)
        text(ctx,"NATIONAL TEAM SELECTION",0,60-rise*300,46,(0.1,0.15,0.4,a))
        text(ctx,"Dear Noah Carter, congratulations!",0,140-rise*300,36,(0.2,0.2,0.3,a),font="Pacifico",bold=False)
        text(ctx,"WORLD CHAMPIONSHIPS",0,230-rise*300,56,(0.85,0.2,0.4,a),font="Fredoka Light")
    ctx.rectangle(-440,0,880,420); fill_stroke(ctx,'#e8d0b0',5)
    ctx.move_to(-440,0); ctx.line_to(0,lerp(220,-200,op)); ctx.line_to(440,0); fill_stroke(ctx,'#d8bc98',5)
    ctx.restore()
    if rise>0.5: sparkles(ctx,t,960,350,500,14,color='#fff6a0')
    fade(ctx,lt,D,0.3,0.3)
@shot('dawn_close')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,2.0),(960,540,2.2))
    dawn_pair(ctx,t,dict(face=-0.5,look=(-1,0),pose='clasp',expr='normal',blush=0.5),dict(face=0.5,look=(1,0),pose='down',expr='worried'))
    ctx.restore(); PET_FEW.draw(ctx,t,0.7); vignette(ctx,0.45)

# ================= HIS LIFE =================
@shot('card_his')
def _(ctx,t,lt,D): section_card(ctx,t,lt,D,"PART ONE","HIS LIFE",lambda c,x,y,a: medal(c,x,y+40,0.7*a+0.01,spin=math.cos(t*2)))
def notif(ctx,x,y,w,title,body,a,col='#2141c4'):
    rrect(ctx,x,y,w,110,24); setc(ctx,'#ffffff',0.95*a); ctx.fill()
    ctx.arc(x+55,y+55,32,0,6.28); setc(ctx,col,a); ctx.fill()
    text(ctx,title,x+105,y+48,30,(0.1,0.1,0.2,a),align='left'); text(ctx,body,x+105,y+88,26,(0.3,0.3,0.4,a),align='left',bold=False)
@shot('phone_buzz')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffd8a0'),(1,'#f0a0b8')])); ctx.paint()
    sh=math.sin(t*60)*6
    items=[("Coach","CALL ME. NOW.",'#e83a3a'),("Mom","I can't stop crying!!",'#ff4fae'),("Sponsor offer","Let's talk contracts",'#2ac86a'),
           ("Morning Show","Live interview at 7?",'#f0a020'),("Emma","I TOLD YOU SO ♥",'#ff4fae'),("+ 9,847 more","notifications",'#7a5ad8')]
    def cont(c):
        c.set_source(lingrad(0,-385,0,385,[(0,'#2a1a5a'),(1,'#5a2a8a')])); c.paint()
        text(c,"6:02",0,-280,90,'#ffffff',font="Fredoka Light")
        for i,(a_,b_,col) in enumerate(items):
            k=clamp((lt-0.3-i*0.45)/0.25)
            if k>0: notif(c,-190,-200+i*120,380,a_,b_,k,col)
    phone(ctx,960+sh,560,1.15,cont,rot=0.02*math.sin(t*50))
    fade(ctx,lt,D,0.3,0)
@shot('followers')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,W,H,[(0,'#1a0e40'),(1,'#5a1a6a')])); ctx.paint()
    u=ease(clamp((lt-0.3)/(D-1.0))); n=int(2000*(1000**u))
    ctx.save(); ctx.translate(560,500); ctx.arc(0,0,200,0,6.28); setc(ctx,'#ffffff'); ctx.fill()
    ctx.arc(0,0,190,0,6.28); setc(ctx,'#6aa8ff'); ctx.fill_preserve(); ctx.clip()
    draw_head(ctx,CHARS['noah'],0,40,0,'happy',0,1,0.3,(0,0),0,t,False,None); ctx.restore()
    ctx.arc(700,630,40,0,6.28); setc(ctx,'#2a9aff'); ctx.fill(); setc(ctx,'#fff'); ctx.set_line_width(8); ctx.move_to(682,630); ctx.line_to(696,644); ctx.line_to(720,616); ctx.stroke()
    text(ctx,"@noahcarter",1260,380,60,'#ffffff',font="Fredoka Light")
    text(ctx,f"{n:,}",1260,560,140,'#ffd04a',font="DejaVu Sans Mono",outline=(0.3,0.1,0,1),olw=10)
    text(ctx,"FOLLOWERS",1260,640,50,'#ff9ad0')
    for i in range(10):
        x=1000+i*90; y=900-((t*200+i*80)%500)
        ctx.save(); ctx.translate(x,y); heart(ctx,0,0,22); setc(ctx,'#ff4fae',0.8); ctx.fill(); ctx.restore()
@shot('pro_money')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.1))
    ctx.set_source(lingrad(0,0,0,H,[(0,'#8ac8ff'),(1,'#ffe0f0')])); ctx.paint()
    ctx.rectangle(0,820,W,260); setc(ctx,'#7ac87a'); ctx.fill()
    # house
    ctx.rectangle(1150,480,520,360); fill_stroke(ctx,'#ffe0b8',5); ctx.move_to(1110,490); ctx.line_to(1410,280); ctx.line_to(1710,490); ctx.close_path(); fill_stroke(ctx,'#c84a4a',5)
    ctx.rectangle(1360,660,110,180); fill_stroke(ctx,'#8a5a3a',4); ctx.rectangle(1200,560,110,90); fill_stroke(ctx,'#bfe6ff',4); ctx.rectangle(1520,560,110,90); fill_stroke(ctx,'#bfe6ff',4)
    A(ctx,'mom',760,1040,1.0,t,pose='clasp',expr='happy',blush=0.5,mouth=0)
    A(ctx,'noah',520,1040,1.0,t,pose='hips',expr='happy',face=0.4,mouth=0)
    ctx.restore()
    k=clamp((lt-D*0.55)/0.3)
    if k>0:
        ctx.save(); ctx.translate(1410,620); ctx.rotate(-0.2); s=lerp(2.2,1,ease_out(k)); ctx.scale(s,s)
        rrect(ctx,-200,-60,400,120,12); setc(ctx,'#e8203a',k); ctx.set_line_width(10); ctx.stroke()
        text(ctx,"PAID OFF",0,28,80,(0.9,0.12,0.22,k),font="Fredoka Light"); ctx.restore()
    R=random.Random(1)
    for i in range(14):
        x=R.uniform(0,W); y=(R.uniform(-H,0)+lt*R.uniform(200,350))
        if 0<y<H: ctx.arc(x,y,22,0,6.28); fill_stroke(ctx,'#ffd04a',3,'#a87a00'); text(ctx,"$",x,y+10,28,'#a87a00')
    badge(ctx,'PRO',"Sponsors & money",lt)
def landmark(ctx,kind,x,y,s):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); setc(ctx,'#2a1a4a')
    if kind=='paris':
        ctx.move_to(-120,0); ctx.curve_to(-60,-120,-20,-300,-8,-520); ctx.line_to(8,-520); ctx.curve_to(20,-300,60,-120,120,0); ctx.line_to(60,0); ctx.curve_to(40,-60,-40,-60,-60,0); ctx.close_path(); ctx.fill()
        ctx.rectangle(-70,-190,140,14); ctx.fill(); ctx.rectangle(-45,-330,90,12); ctx.fill()
    elif kind=='tokyo':
        ctx.move_to(-110,0); ctx.line_to(-6,-560); ctx.line_to(6,-560); ctx.line_to(110,0); ctx.close_path(); setc(ctx,'#e8503a'); ctx.fill()
        setc(ctx,'#ffffff'); ctx.rectangle(-55,-250,110,22); ctx.fill(); ctx.rectangle(-30,-400,60,16); ctx.fill()
    else:
        for i,(bx,bh) in enumerate(((-200,300),(-120,460),(-40,380),(40,560),(120,340),(200,420))):
            ctx.rectangle(bx-36,-bh,72,bh); ctx.fill()
        ctx.move_to(40,-560); ctx.line_to(40,-660); ctx.set_line_width(6); ctx.stroke()
    ctx.restore()
def billboard(ctx,x,y,s,t,txt):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.rectangle(-8,0,16,200); setc(ctx,'#3a3a4a'); ctx.fill()
    rrect(ctx,-230,-170,460,180,10); fill_stroke(ctx,'#2141c4',5)
    ctx.save(); ctx.translate(-130,-40); ctx.scale(0.75,0.75); draw_head(ctx,CHARS['noah'],0,0,0.3,'happy',0,1,0.2,(0,0),0,t,False,None); ctx.restore()
    text(ctx,"NOAH",80,-90,56,'#ffd04a',font="Fredoka Light"); text(ctx,txt,80,-35,28,'#ffffff'); ctx.restore()
@shot('world')
def _(ctx,t,lt,D):
    off=lerp(0,3840,ease(lt/D))
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffb88a'),(0.5,'#ff8ab8'),(1,'#7a4ab8')])); ctx.paint()
    ctx.save(); ctx.translate(-off,0)
    for i,(k,txt) in enumerate((('tokyo','TOKYO'),('paris','PARIS'),('ny','NEW YORK'))):
        cx=960+i*1920
        landmark(ctx,k,cx-300,900,1.2); billboard(ctx,cx+300,700,1.1,t,"FASTEST ALIVE")
        text(ctx,txt,cx,200,90,'#ffffff',font="Fredoka Light",outline=(0.3,0.05,0.35,1),olw=12)
    ctx.rectangle(-200,900,W*4,200); setc(ctx,'#2a1a4a'); ctx.fill()
    ctx.restore()
    px=lerp(-200,W+200,(lt*0.4)%1); ctx.save(); ctx.translate(px,330+math.sin(t)*20)
    ellipse(ctx,0,0,110,24); fill_stroke(ctx,'#ffffff',4); ctx.move_to(-20,0); ctx.line_to(-60,-80); ctx.line_to(10,0); fill_stroke(ctx,'#ffffff',4)
    ctx.move_to(-90,0); ctx.line_to(-110,-40); ctx.line_to(-70,0); fill_stroke(ctx,'#ff4fae',3); ctx.restore()
    badge(ctx,'PRO',"Travel the world",lt)
@shot('kids')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(960,600,1.3)); bg(ctx,'dawn')
    for i in range(3): A(ctx,'kid',lerp(-200,2100,((lt*0.18)+i*0.25)%1),1000-i*40,0.65,t,run=lt*3+i,lean=0.18,face=0.9,expr='happy',mouth=0)
    ctx.restore(); badge(ctx,'PRO',"He inspires kids",lt)
@shot('kids_track')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,580,1.2)); bg(ctx,'dawn')
    rrect(ctx,560,230,800,150,16); fill_stroke(ctx,'#2141c4',6); text(ctx,"NOAH CARTER TRACK",960,330,64,'#ffd04a',font="Fredoka Light")
    cut=lt>D*0.55
    setc(ctx,'#e8203a'); ctx.set_line_width(14)
    if not cut: ctx.move_to(200,760); ctx.line_to(1720,760); ctx.stroke()
    else: ctx.move_to(200,760); ctx.line_to(900,800); ctx.stroke(); ctx.move_to(1020,800); ctx.line_to(1720,760); ctx.stroke()
    A(ctx,'noah',960,1060,1.0,t,pose='hold',face=0,expr='happy',mouth=0)
    for i,x in enumerate((420,620,1300,1500)): A(ctx,'kid',x,1080,0.62,t,pose='reachup' if cut else 'down',expr='happy',mouth=0.4 if cut else 0)
    ctx.restore()
    if cut: CONF.draw(ctx,lt-D*0.55)
    badge(ctx,'PRO',"Gives back to his town",lt)
@shot('tv')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a2a'),(1,'#2a2a3a')])); ctx.paint()
    rrect(ctx,180,80,1560,900,30); setc(ctx,'#0a0a10'); ctx.fill()
    ctx.save(); rrect(ctx,220,120,1480,820,10); ctx.clip()
    ctx.translate(220,120); ctx.scale(1480/W,820/H)
    ctx.save(); cam(ctx,960,560,1.8); bg(ctx,'stadium'); A(ctx,'noah',960,1080,1.1,t,face=0.2,pose='hold',expr='normal'); ctx.restore()
    rrect(ctx,60,880,1100,140,10); setc(ctx,'#e8203a'); ctx.fill(); text(ctx,"NOAH CARTER",90,945,60,'#ffffff',align='left',font="Fredoka Light")
    text(ctx,"100m WORLD CHAMPION · 9.79",90,1000,34,'#ffe0e0',align='left')
    rrect(ctx,1660,60,200,80,10); setc(ctx,'#e8203a'); ctx.fill(); text(ctx,"LIVE",1760,118,50,'#ffffff')
    ctx.restore()
@shot('medal_flip')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,900,[(0,'#3a2a6a'),(1,'#0a0618')])); ctx.paint()
    ang=ease(clamp((lt-0.6)/1.6))*math.pi
    c=math.cos(ang)
    medal(ctx,960,520,2.4,back=c<0,spin=c)
    if c>0: sparkles(ctx,t,960,520,300,10,color='#fff6a0',alpha=c)
    vignette(ctx,0.6)
@shot('con_schedule')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a2a4a'),(1,'#4a2a5a')])); ctx.paint()
    ctx.save(); ctx.translate(500,520); ctx.arc(0,0,260,0,6.28); fill_stroke(ctx,'#ffffff',8)
    for i in range(12): a=i/12*6.28; ctx.move_to(math.sin(a)*220,-math.cos(a)*220); ctx.line_to(math.sin(a)*245,-math.cos(a)*245); ctx.set_line_width(6); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(12); ctx.move_to(0,0); ctx.line_to(math.sin(t*1.5)*130,-math.cos(t*1.5)*130); ctx.stroke()
    ctx.set_line_width(7); ctx.move_to(0,0); ctx.line_to(math.sin(t*18)*200,-math.cos(t*18)*200); ctx.stroke(); ctx.restore()
    for i,(tm,s_) in enumerate((("6:00","Interviews"),("8:00","Training"),("13:00","Photo shoot"),("17:00","Sponsor meeting"),("0:00","Flight to Rome"))):
        k=clamp((lt-0.4-i*0.7)/0.3)
        if k>0:
            rrect(ctx,950,180+i*150,780,110,20); setc(ctx,'#ffffff',0.92*k); ctx.fill()
            text(ctx,tm,1000,255+i*150,50,(0.85,0.2,0.4,k),align='left',font="DejaVu Sans Mono"); text(ctx,s_,1210,255+i*150,50,(0.1,0.1,0.2,k),align='left')
    badge(ctx,'CON',"No free time",lt,y=60)
@shot('con_fans')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,560,1.5)); bg(ctx,'hallway')
    A(ctx,'noah',960,1060,1.05,t,pose='cover',expr='worried',sweat=True,mouth=0)
    R=random.Random(4)
    for i in range(16):
        x=R.uniform(0,W); s=R.uniform(0.9,1.3); y=1080+R.uniform(0,120)
        setc(ctx,'#1a0c2a'); ctx.arc(x,y-300*s,60*s,0,6.28); ctx.fill(); rrect(ctx,x-90*s,y-240*s,180*s,300*s,50*s); ctx.fill()
        px=x+(50 if x<960 else -50)*s; py=y-380*s+math.sin(t*3+i)*10
        rrect(ctx,px-30*s,py-50*s,60*s,100*s,8*s); setc(ctx,'#111'); ctx.fill()
        if R.random()<0.5 or int(t*6+i)%3==0: rrect(ctx,px-24*s,py-42*s,48*s,84*s,6*s); setc(ctx,'#bfe6ff'); ctx.fill()
    ctx.restore(); flashes(ctx,t,10,alpha=0.6); badge(ctx,'CON',"No privacy",lt)
@shot('hotel')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(1000,620,1.45)); bg(ctx,'hotel')
    def obj(c,hl,hr):
        if hr:
            c.save(); c.translate(hr[0]-20,hr[1]-60); rrect(c,-40,-70,80,140,10); fill_stroke(c,'#111',3)
            rrect(c,-32,-60,64,120,6); setc(c,'#ffc0dc'); c.fill(); c.save(); c.translate(0,0); c.scale(0.25,0.25); draw_head(c,CHARS['emma'],0,0,0,'happy',0,1,0.4,(0,0),0,t,False,None); c.restore(); c.restore()
            c.set_source(radgrad(hr[0]-20,hr[1]-60,10,250,[(0,(0.6,0.8,1,0.3)),(1,(0.6,0.8,1,0))])); c.arc(hr[0]-20,hr[1]-60,250,0,6.28); c.fill()
    A(ctx,'noah',960,1060,1.0,t,sit=True,face=0.2,look=(0.3,0.6),pose='phone',expr='sad',mouth=0,hand_obj=obj)
    ctx.restore(); overlay_tint(ctx,(0.05,0.05,0.25),0.25); vignette(ctx,0.65)
    badge(ctx,'CON',"Loneliness",lt)

# ================= HER LIFE =================
@shot('card_her')
def _(ctx,t,lt,D):
    def ic(c,x,y,a):
        c.save(); c.translate(x,y+40); s=a*2+0.01; c.scale(s,s); heart(c,0,0,40); setc(c,'#ff4fae'); c.fill(); c.restore()
    section_card(ctx,t,lt,D,"PART TWO","HER LIFE",ic)
@shot('her_room')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1200,600,1.3)); bg(ctx,'room')
    A(ctx,'emma',1450,1060,1.0,t,sit=True,flip=True,face=0.3,look=(-0.5,0.4),pose='write',mouth=0)
    rrect(ctx,1250,600,260,110,8); fill_stroke(ctx,'#ddd',3)
    ctx.restore(); fade(ctx,lt,D,0.4,0)
@shot('viral')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,W,H,[(0,'#1a0e40'),(1,'#4a1a5a')])); ctx.paint()
    second=TL.line_at(t) and 'Who is' in TL.line_at(t)['text']
    def cont(c):
        c.set_source(lingrad(0,-385,0,385,[(0,'#ffffff'),(1,'#f4f0ff')])); c.paint()
        c.save(); c.rectangle(-205,-330,410,400); c.clip(); c.translate(-205,-330); c.scale(410/W,400/H*1.3)
        c.save(); cam(c,960,540,1.0); bg(c,'stadium'); draw_char(c,'noah_run',700,1080,1.0,pose='point',face=0.6,expr='happy',t=t)
        draw_char(c,'emma',1350,1100,0.8,pose='reachup',expr='happy',blush=0.6,t=t,hand_obj=sign("RUN, NOAH!","GO #4!")); c.restore(); c.restore()
        v=int(30_000_000*ease(clamp(lt/(D*0.5))))
        text(c,f"{v:,} views",-180,120,32,'#1a1a2a',align='left'); 
        heart(c,-160,190,22); setc(c,'#ff3a6a'); c.fill(); text(c,"4.2M",-120,200,28,'#555',align='left')
    phone(ctx,700,540,1.15,cont)
    comments=["WHO IS SHE??","the pink bow girl!!","#PinkBowGirl","he pointed at HER","I need her name","this is a movie"]
    for i,cm in enumerate(comments):
        k=clamp((lt-1.0-i*0.6)/0.3)
        if k>0:
            y=200+i*120
            rrect(ctx,1120,y,620,90,45); setc(ctx,'#ffffff',0.92*k); ctx.fill(); text(ctx,cm,1430,y+60,40,(0.85,0.15,0.5,k))
    if second:
        k=clamp((t-[x for x in TL.items if 'Who is' in x['text']][0]['start'])/0.4)
        overlay_tint(ctx,(0.05,0,0.1),0.6*k)
        ctx.save(); ctx.translate(W/2,540); ctx.scale(lerp(1.5,1,k),lerp(1.5,1,k))
        text(ctx,"WHO IS THE GIRL",0,-30,110,(1,1,1,k),font="Fredoka Light",outline=(0.3,0,0.3,k),olw=14)
        text(ctx,"WITH THE PINK BOW?",0,100,110,(1,0.5,0.8,k),font="Fredoka Light",outline=(0.3,0,0.3,k),olw=14); ctx.restore()
@shot('pro_vip')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.4),(960,540,1.6)); bg(ctx,'stadium')
    A(ctx,'emma',960,1080,1.1,t,pose='hold',expr='happy',blush=0.5,mouth=0)
    # lanyard badge
    setc(ctx,'#ff4fae'); ctx.set_line_width(8); ctx.move_to(930,1080-1.1*1.0*0.96*380+20); ctx.line_to(960,700); ctx.line_to(990,1080-1.1*0.96*380+20); ctx.stroke()
    rrect(ctx,900,690,120,150,10); fill_stroke(ctx,'#ffd04a',4); text(ctx,"VIP",960,750,48,'#1a1a2a',font="Fredoka Light"); text(ctx,"EMMA",960,800,26,'#c8205a')
    ctx.restore(); sparkles(ctx,t,960,500,500,14,color='#fff6a0'); flashes(ctx,t,8,alpha=0.5)
    badge(ctx,'PRO',"Front row & VIP access",lt)
@shot('vlog')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,580,1.3); bg(ctx,'dawn')
    dance=lambda tt: (((40+30*math.sin(tt*6))*1,-100+60*math.sin(tt*6)),((40-30*math.sin(tt*6)),-100-60*math.sin(tt*6)))
    A(ctx,'noah_run',960,1060,1.0,t,pose=dance,expr='happy',face=math.sin(t*3)*0.4,mouth=0,walk=t*1.5)
    ctx.restore()
    # camera UI
    setc(ctx,'#ffffff',0.9); ctx.set_line_width(6)
    for (x,y,dx,dy) in ((80,80,1,1),(W-80,80,-1,1),(80,H-80,1,-1),(W-80,H-80,-1,-1)):
        ctx.move_to(x,y+dy*80); ctx.line_to(x,y); ctx.line_to(x+dx*80,y); ctx.stroke()
    if int(t*2)%2==0: ctx.arc(150,160,18,0,6.28); setc(ctx,'#ff2a4a'); ctx.fill()
    text(ctx,"REC",230,175,40,'#ffffff',align='left')
    v=int(1000+ 240000*clamp(lt/D)); text(ctx,f"{v:,} watching",W-150,175,36,'#ffffff',align='right')
    badge(ctx,'PRO',"Her videos go viral",lt,y=230)
@shot('brave')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,540,1.5))
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a1a5a'),(1,'#7a2a8a')])); ctx.paint()
    for x in (300,1620):
        ctx.move_to(x,0); ctx.line_to(x-200,H); ctx.line_to(x+200,H); ctx.close_path(); setc(ctx,'#ffffff',0.08); ctx.fill()
    A(ctx,'emma',960,1080,1.1,t,pose='hips',expr='happy',blush=0.3,mouth=0)
    ctx.move_to(1150,1080); ctx.line_to(1150,640); ctx.set_line_width(8); setc(ctx,'#333'); ctx.stroke(); ellipse(ctx,1150,620,26,36); fill_stroke(ctx,'#555',3)
    ctx.restore(); flashes(ctx,t,6,alpha=0.5); badge(ctx,'PRO',"She found her confidence",lt)
@shot('con_comments')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(900,560,1.6)); bg(ctx,'room')
    def obj(c,hl,hr):
        if hr: c.save(); c.translate(hr[0]-20,hr[1]-60); rrect(c,-40,-70,80,140,10); fill_stroke(c,'#111',3); rrect(c,-32,-60,64,120,6); setc(c,'#bfe6ff'); c.fill(); c.restore()
    A(ctx,'emma',800,1060,1.05,t,sit=True,pose='phone',face=0.1,look=(0.3,0.6),expr='sad',mouth=0,hand_obj=obj)
    ctx.restore()
    cms=["she's just lucky","so boring lol","he could do better","not enough","who even is she??","lucky girl, that's all"]
    for i,cm in enumerate(cms):
        k=clamp((lt-0.6-i*0.7)/0.3)
        if k>0:
            y=(150+i*125-lt*20)
            rrect(ctx,1100,y,700,90,45); setc(ctx,'#2a1020',0.9*k); ctx.fill(); setc(ctx,'#ff3a5a',k); ctx.set_line_width(3); rrect(ctx,1100,y,700,90,45); ctx.stroke()
            text(ctx,cm,1450,y+60,40,(1,0.75,0.8,k))
    overlay_tint(ctx,(0.1,0,0.15),0.15); badge(ctx,'CON',"Online judgment",lt,y=60)
@shot('invisible')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.2),(1100,560,1.5)); bg(ctx,'stadium')
    ctx.set_source(radgrad(760,560,50,500,[(0,(1,1,0.9,0.5)),(1,(1,1,0.9,0))])); ctx.paint()
    A(ctx,'noah_run',760,1080,1.0,t,pose='reachup',expr='happy',mouth=0.3)
    a=lerp(1,0.25,ease(clamp(lt/D)))
    ctx.push_group(); A(ctx,'emma',1300,1080,0.95,t,pose='clasp',expr='sad',face=-0.4,look=(-1,0),mouth=0); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    flashes(ctx,t,14,(400,200,1100,900))
    ctx.restore(); vignette(ctx,0.5)

# ================= THEM =================
@shot('card_them')
def _(ctx,t,lt,D):
    def ic(c,x,y,a):
        for k in (-1,1): c.save(); c.translate(x+k*45*a,y+40); s=a*1.5+0.01; c.scale(s,s); heart(c,0,0,36); setc(c,'#ff4fae' if k<0 else '#5a8aff'); c.fill(); c.restore()
    section_card(ctx,t,lt,D,"PART THREE","THEM",ic)
@shot('them_intro')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,540,1.25)); bg(ctx,'room')
    ctx.save(); ctx.translate(960,500); ctx.rotate(-0.05)
    rrect(ctx,-330,-300,660,620,8); fill_stroke(ctx,'#ffffff',5)
    ctx.save(); ctx.rectangle(-300,-270,600,480); ctx.clip(); ctx.translate(-300,-270); ctx.scale(600/W,480/H*1.4)
    bg(ctx,'dawn'); draw_char(ctx,'noah_run',760,1080,1.0,face=0.4,expr='happy',blush=0.5,t=t); draw_char(ctx,'emma',1150,1080,0.95,face=-0.4,expr='happy',blush=0.6,pose='chin',t=t)
    ctx.restore(); text(ctx,"us, day 1",0,270,40,'#3a2a5a',font="Pacifico",bold=False); ctx.restore()
    ctx.restore(); vignette(ctx,0.5)
@shot('map')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#4a3a7a'),(1,'#2a1e4a')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,540,1.1))
    rrect(ctx,180,120,1560,840,10); fill_stroke(ctx,'#bfe6ff',8,'#8a6a4a')
    setc(ctx,'#9ad89a')
    for (x,y,rx,ry) in ((520,380,220,140),(600,700,120,180),(960,330,120,100),(1000,620,140,190),(1350,380,260,160),(1500,720,110,80)):
        smooth_poly(ctx,[(x+rx*math.cos(a)*(1+0.15*math.sin(a*3)),y+ry*math.sin(a)*(1+0.12*math.cos(a*5))) for a in [i/10*6.28 for i in range(10)]]); setc(ctx,'#9ad89a'); ctx.fill()
    pins=[(560,380,"New York"),(960,320,"Paris"),(1040,360,"Rome"),(1480,390,"Tokyo"),(1520,730,"Sydney"),(700,700,"Rio")]
    for i,(x,y,n) in enumerate(pins):
        k=ease_out(clamp((lt-0.5-i*0.6)/0.3))
        if k<=0: continue
        ctx.save(); ctx.translate(x,y-(1-k)*80)
        ctx.move_to(0,0); ctx.line_to(0,-40); ctx.set_line_width(4); setc(ctx,'#555'); ctx.stroke(); ctx.arc(0,-46,16,0,6.28); setc(ctx,'#ff4fae'); ctx.fill()
        text(ctx,n,0,-72,26,'#3a2a5a'); ctx.restore()
    # postcard
    k=clamp((lt-2)/0.5)
    if k>0:
        ctx.save(); ctx.translate(1450,880); ctx.rotate(0.1); rrect(ctx,-200,-120,400,240,8); fill_stroke(ctx,'#fffdf6',4)
        text(ctx,"Wish you were here.",0,-20,30,'#3a2a5a',font="Pacifico",bold=False); text(ctx,"— N ♥",80,50,30,'#ff4fae',font="Pacifico",bold=False); ctx.restore()
    ctx.restore(); badge(ctx,'PRO',"Romantic postcards",lt,y=40)
def mini_clock(ctx,x,y,r,h,m,label):
    ctx.arc(x,y,r,0,6.28); fill_stroke(ctx,'#ffffff',5)
    setc(ctx,OL); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(8)
    ctx.move_to(x,y); ctx.line_to(x+math.sin(h/12*6.28)*r*0.5,y-math.cos(h/12*6.28)*r*0.5); ctx.stroke()
    ctx.set_line_width(5); ctx.move_to(x,y); ctx.line_to(x+math.sin(m/60*6.28)*r*0.8,y-math.cos(m/60*6.28)*r*0.8); ctx.stroke()
    text(ctx,label,x,y+r+50,36,'#ffffff')
@shot('split_clock')
def _(ctx,t,lt,D):
    for side in (0,1):
        ctx.save(); ctx.rectangle(side*W/2,0,W/2,H); ctx.clip()
        ctx.translate(side*W/2,0); ctx.scale(0.5,1); ctx.translate(W*0.0,0)
        ctx.save(); cam(ctx,960,540,1.0)
        if side==0: bg(ctx,'hotel'); A(ctx,'noah',960,1060,1.1,t,sit=True,pose='phone',expr='half',mouth=0)
        else: bg(ctx,'room'); A(ctx,'emma',450,1000,1.0,t,sit=True,pose='phone',expr='half',mouth=0,blink=0.0 if lt<D*0.4 else 0.4)
        ctx.restore(); ctx.restore()
    setc(ctx,'#ffffff'); ctx.rectangle(W/2-4,0,8,H); ctx.fill()
    mini_clock(ctx,480,200,90,(15+lt*2)%12,(lt*120)%60,"TOKYO")
    mini_clock(ctx,1440,200,90,(3+lt*2)%12,(lt*120)%60,"MAPLE RIDGE")
    badge(ctx,'CON',"Distance & time zones",lt,y=560,x=700)
def facecall(ctx,key,x,y,w,h,t,glitch=0,**kw):
    ctx.save(); rrect(ctx,x,y,w,h,30); ctx.clip()
    ctx.translate(x,y); ctx.scale(w/W*1.0,h/H*1.0)
    ctx.save(); cam(ctx,960,620,2.6); bg(ctx,'hotel' if key=='noah' else 'room'); A(ctx,key,960,1080,1.0,t,**kw); ctx.restore()
    ctx.restore()
    if glitch:
        R=random.Random(int(t*10))
        for i in range(4):
            if R.random()<0.5: ctx.rectangle(x,y+R.uniform(0,h),w,R.uniform(4,20)); setc(ctx,'#ffffff',0.3); ctx.fill()
    rrect(ctx,x,y,w,h,30); setc(ctx,'#ffffff'); ctx.set_line_width(6); ctx.stroke()
@shot('call')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0a2a'),(1,'#2a1a4a')])); ctx.paint()
    facecall(ctx,'noah',140,140,780,780,t,glitch=1,face=0.2,expr='half',pose='down')
    facecall(ctx,'emma',1000,140,780,780,t,glitch=1,face=-0.2,expr='happy' if TL.speaking('emma',t) else 'half',pose='down',blush=0.4)
    text(ctx,"3:07 AM",W/2,90,50,'#ffffff',font="DejaVu Sans Mono")
    for i in range(4):
        h=(i+1)*14; ctx.rectangle(1700+i*20,1000-h,14,h); setc(ctx,'#ffffff' if i<1 else '#555'); ctx.fill()
    text(ctx,"poor connection",1500,1000,30,'#ffaaaa')
@shot('magazine')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffe0ec'),(1,'#d8b0d0')])); ctx.paint()
    k=ease_out(clamp(lt/0.6))
    ctx.save(); ctx.translate(960,560); ctx.rotate(lerp(0.6,-0.04,k)); s=lerp(0.2,1,k); ctx.scale(s,s)
    rrect(ctx,-420,-520,840,1040,6); setc(ctx,'#ffffff'); ctx.fill()
    ctx.save(); ctx.rectangle(-400,-400,800,900); ctx.clip(); ctx.translate(-400,-400); ctx.scale(800/W*1.0,900/H)
    ctx.set_source(lingrad(0,0,0,H,[(0,'#3a1a5a'),(1,'#8a2a6a')])); ctx.paint(); flashes(ctx,1.0,12,seed=3)
    draw_char(ctx,'noah',700,1200,1.4,face=0.3,expr='normal',pose='down',t=t); draw_char(ctx,'sienna',1250,1200,1.35,face=-0.4,pose='wave',expr='happy',t=t)
    ctx.restore()
    text(ctx,"STAR WEEKLY",0,-430,96,'#e8203a',font="Fredoka Light")
    rrect(ctx,-380,250,760,220,10); setc(ctx,'#000000',0.75); ctx.fill()
    text(ctx,"CHAMPION & POP STAR",0,330,62,'#ffd04a',font="Fredoka Light"); text(ctx,"SECRET ROMANCE?",0,420,74,'#ffffff',font="Fredoka Light")
    text(ctx,"Noah Carter & Sienna Vale",0,-340,36,'#ffffff')
    ctx.restore()
    badge(ctx,'CON',"Rumors",lt)
@shot('emma_sad')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1200,560,1.4),(1250,560,1.7)); bg(ctx,'room')
    A(ctx,'emma',1450,1060,1.0,t,sit=True,flip=True,face=0.3,look=(0.6,0.3),pose='clasp',expr='sad',mouth=0)
    ctx.restore(); overlay_tint(ctx,(0.05,0.05,0.2),0.45); rain(ctx,t,0.35,90); vignette(ctx,0.7)
    # phone buzzing ignored
    if int(t*2)%3==0: text(ctx,"Noah calling…",420,900,36,(0.8,0.9,1,0.8))
@shot('loss')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.2),(960,580,1.5)); bg(ctx,'stadium')
    rrect(ctx,800,300,320,150,10); setc(ctx,'#0a0a1a'); ctx.fill(); text(ctx,"4th",960,395,90,'#ff5a7a',font="DejaVu Sans Mono"); text(ctx,"CARTER  10.21",960,438,26,'#ffffff')
    for i,k in enumerate(('runner1','runner3','runner5')): A(ctx,k,300+i*500 if i<2 else 1650,1060,0.85,t,pose='reachup',expr='happy',mouth=0.4)
    A(ctx,'noah_run',960,1080,1.05,t,pose='hips',expr='sad',face=0,look=(0,0.6),sweat=True,mouth=0)
    ctx.restore(); overlay_tint(ctx,(0.1,0.1,0.3),0.4); rain(ctx,t,0.5); vignette(ctx,0.6)
@shot('loss_news')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a3a'),(1,'#3a1a3a')])); ctx.paint()
    heads=["SHOCK: CARTER FINISHES 4th","Is the champion finished?","Coach: 'Unacceptable'","Fans: 'Where is the pink bow girl?'","Sponsors 'concerned'"]
    for i,h in enumerate(heads):
        k=clamp((lt-0.2-i*0.6)/0.3)
        if k<=0: continue
        y=160+i*170; x=200+(i%2)*200
        ctx.save(); ctx.translate(x+(1-k)*-400,y); rrect(ctx,0,0,1300,130,12); setc(ctx,'#ffffff',0.95); ctx.fill()
        rrect(ctx,0,0,24,130,4); setc(ctx,'#e8203a'); ctx.fill(); text(ctx,h,50,82,52,'#1a1a2a',align='left'); ctx.restore()
    badge(ctx,'CON',"Huge pressure",lt,y=60,x=1300)
@shot('reporter')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.6),(960,560,1.8)); bg(ctx,'stadium')
    def mic(c,hl,hr):
        if hr: c.save(); c.translate(hr[0],hr[1]); c.rotate(-0.9); c.rectangle(-6,0,12,-90); setc(c,'#222'); c.fill(); ellipse(c,0,-100,18,24); fill_stroke(c,'#555',3); c.restore()
    A(ctx,'reporter',1320,1080,1.0,t,pose='reach',face=-0.5,look=(-1,0),flip=True,hand_obj=mic)
    A(ctx,'noah_run',820,1080,1.05,t,pose='down',face=0.3,look=(0.2,0.5),expr='sad',sweat=True)
    ctx.restore(); overlay_tint(ctx,(0.1,0.1,0.3),0.35); rain(ctx,t,0.4); flashes(ctx,t,5,alpha=0.4); vignette(ctx,0.6)

# ================= RESOLUTION =================
@shot('train')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(900,560,1.3)); bg(ctx,'train')
    for i in range(3):
        ctx.save(); rrect(ctx,100+i*620,150,520,420,40); ctx.clip()
        R=random.Random(i)
        for j in range(12):
            x=((R.uniform(0,2000)-t*900)%2200)-100; y=R.uniform(200,520)
            ctx.set_source(radgrad(x,y,0,30,[(0,(1,0.85,0.5,0.9)),(1,(1,0.8,0.5,0))])); ctx.arc(x,y,30,0,6.28); ctx.fill()
        ctx.restore()
    A(ctx,'noah',820,1080,1.05,t,sit=True,face=0.6,look=(1,-0.2),pose='down',expr='worried',mouth=0)
    ctx.restore(); vignette(ctx,0.6)
    caption_card(ctx,"THE LAST TRAIN","back to Maple Ridge",lt,y=130); fade(ctx,lt,D,0.4,0)
@shot('dawn_return')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(700,560,1.0),(1250,640,1.6)); bg(ctx,'dawn')
    for k in range(5): ctx.rectangle(1000,560+k*30,560,14); setc(ctx,'#8a9ab8'); ctx.fill()
    A(ctx,'emma',1300,780,0.6,t,sit=True,pose='hold',face=-0.4,expr='normal',mouth=0,hand_obj=lambda c,hl,hr: stopwatch(c,hr[0],hr[1]-20,0.8) if hr else None)
    ctx.restore(); PET.draw(ctx,t,0.8); fade(ctx,lt,D,0.6,0)
@shot('reunion')
def _(ctx,t,lt,D):
    it=TL.line_at(t); txt=it['text'] if it else ''
    c0=(960,600,1.5)
    if TL.speaking('noah',t): c0=(820,560,2.2)
    elif TL.speaking('emma',t): c0=(1120,560,2.2)
    ctx.save(); cam(ctx,*c0); bg(ctx,'dawn')
    A(ctx,'noah',800,1060,1.05,t,face=0.5,look=(1,0),pose='down' if 'Time me' not in txt else 'point',expr='worried' if 'late' in txt else 'normal',blush=0.4)
    A(ctx,'emma',1130,1060,1.0,t,face=-0.5,look=(-1,0),pose='hips' if 'late' in txt else 'clasp',expr='normal',blush=0.5 if 'late' not in txt else 0.2,
      hand_obj=lambda c,hl,hr: stopwatch(c,hr[0],hr[1]-20,0.8) if hr else None)
    ctx.restore(); PET.draw(ctx,t,0.8); vignette(ctx,0.35)
@shot('last_lap')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960+lt*30,620,1.35); bg(ctx,'dawn')
    A(ctx,'noah',960+lt*30,1000,1.0,t,run=lt*1.4,lean=0.15,face=0.9,expr='happy',mouth=0)
    ctx.restore(); overlay_tint(ctx,(1,0.8,0.5),0.15); PET_BIG.draw(ctx,t*0.5,0.8); speed_lines(ctx,960,540,t,10,'#fff3c0',0.2,rin=600)
@shot('finish_line')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.8),(1100,540,2.0)); bg(ctx,'dawn')
    drop=clamp((lt-1.0)/0.6)
    A(ctx,'emma',1100,1060,1.0,t,pose='hold' if drop<0.1 else 'clasp',face=-0.5,look=(-1,0),expr='happy',blush=0.8,mouth=0)
    if drop>0: stopwatch(ctx,1180,lerp(820,1030,drop**2),0.8)
    ctx.restore(); PET.draw(ctx,t,0.9)
    if lt>D*0.5: sparkles(ctx,t,960,450,500,12,color='#ffd0ea')
@shot('confess')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,560,2.0),(940,540,2.3)); bg(ctx,'dawn')
    A(ctx,'noah',800,1060,1.05,t,face=0.5,look=(1,0),pose='clasp',blush=0.9)
    A(ctx,'emma',1130,1060,1.0,t,face=-0.5,look=(-1,0),pose='clasp',blush=0.8,expr='wide' if lt>D*0.7 else 'normal',mouth=0)
    ctx.restore(); PET.draw(ctx,t,0.9); vignette(ctx,0.4)
@shot('yes')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,2.0),(960,600,1.4)); bg(ctx,'dawn')
    hug=lt>D*0.45
    A(ctx,'noah',lerp(800,880,ease(clamp((lt-D*0.45)/0.5))),1060,1.05,t,face=0.5,look=(1,0),pose='reach' if hug else 'down',expr='happy',blush=0.9,mouth=0)
    A(ctx,'emma',lerp(1130,1060,ease(clamp((lt-D*0.45)/0.5))),1060,1.0,t,face=-0.5,look=(-1,0),pose='reach' if hug else 'hips',expr='happy',blush=0.9)
    ctx.restore(); PET.draw(ctx,t,1.0); PET_BIG.draw(ctx,t,0.6)
    if hug:
        k=clamp((lt-D*0.45)/0.5)
        for i in range(10):
            x=960+math.sin(i*1.7+t)*380; y=700-((t*100+i*60)%600)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,26*k); setc(ctx,'#ff6ab8',0.85*k); ctx.fill(); ctx.restore()
    fade(ctx,lt,D,0,0.5)

# ================= EPILOGUE =================
@shot('podium')
def _(ctx,t,lt,D):
    h=D*0.5
    if lt<h:
        ctx.save(); camlerp(ctx,lt,h,(960,560,1.0),(960,500,1.3)); bg(ctx,'stadium')
        for (x,w,hh,n) in ((960,260,180,"1"),(680,260,120,"2"),(1240,260,90,"3")):
            ctx.rectangle(x-w/2,1080-hh-60,w,hh+60); fill_stroke(ctx,'#ffffff',5); text(ctx,n,x,1080-hh+30,70,'#2141c4',font="Fredoka Light")
        A(ctx,'runner3',680,1080-180,0.8,t,pose='down',expr='happy',mouth=0); A(ctx,'runner0',1240,1080-150,0.8,t,pose='down',expr='happy',mouth=0)
        A(ctx,'noah_run',960,1080-240,0.85,t,pose='point',face=0.5,expr='happy',mouth=0,hand_obj=lambda c,hl,hr: medal_on(c,0,0,0.01) if False else None)
        medal(ctx,960,1080-240-0.85*290,0.3)
        ctx.restore(); CONF.draw(ctx,lt); flashes(ctx,t,12)
    else:
        l2=lt-h
        ctx.save(); camlerp(ctx,l2,D-h,(960,380,2.2),(960,380,2.0)); bg(ctx,'stadium')
        ctx.save(); rrect(ctx,800,300,320,150,10); ctx.clip(); ctx.translate(800,300); ctx.scale(320/W*1.0,150/H*1.0*1.6)
        bg(ctx,'trackside'); draw_char(ctx,'emma',960,1080,1.2,pose='reachup',expr='happy',blush=0.8,t=t,hand_obj=sign("RUN, NOAH!","GO #4!")); ctx.restore()
        rrect(ctx,800,410,320,40,6); setc(ctx,'#ff4fae'); ctx.fill(); text(ctx,"EMMA  #PinkBowGirl",960,440,22,'#ffffff')
        ctx.restore(); flashes(ctx,t,10,alpha=0.6)
@shot('summary')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,W,H,[(0,'#2a1060'),(1,'#7a2a7a')])); ctx.paint()
    it=TL.line_at(t); second=it and 'front row' in it['text']
    tilt=0.0
    pros=["Front row seats","Flights","Flashing lights"]; cons=["Distance","Rumors","Pressure"]
    if second:
        u=(t-it['start'])/(it['end']-it['start'])
        tilt=math.sin(t*1.5)*0.06
    ctx.save(); ctx.translate(960,420)
    ctx.move_to(-40,560); ctx.line_to(0,0); ctx.line_to(40,560); ctx.close_path(); setc(ctx,'#ffd04a'); ctx.fill()
    ctx.rotate(tilt); ctx.rectangle(-600,-10,1200,20); setc(ctx,'#ffd04a'); ctx.fill()
    for side,items,col in ((-1,pros,'#2ac86a'),(1,cons,'#ff3a5a')):
        x=side*560; ctx.save(); ctx.translate(x,0); ctx.rotate(-tilt)
        setc(ctx,'#ffd04a'); ctx.set_line_width(4); ctx.move_to(0,0); ctx.line_to(-150,220); ctx.move_to(0,0); ctx.line_to(150,220); ctx.stroke()
        ellipse(ctx,0,230,190,30); setc(ctx,'#ffd04a'); ctx.fill()
        if second:
            for j,s_ in enumerate(items):
                k=clamp((u*2-(0.15 if side<0 else 1.0)-j*0.2)/0.2)
                if k>0:
                    rrect(ctx,-170,160-j*80-60,340,64,32); setc(ctx,col,k); ctx.fill(); text(ctx,s_,0,160-j*80-16,34,(1,1,1,k))
        ctx.restore()
    ctx.restore()
    if not second:
        q=ease_out(clamp(lt/0.6)); text(ctx,"So… what really changes?",W/2,150,80,(1,1,1,q),font="Fredoka Light",outline=(0.3,0,0.3,q),olw=12)
@shot('final_hug')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.6),(960,600,1.05)); bg(ctx,'dawn')
    A(ctx,'noah',860,1060,1.05,t,face=0.5,look=(1,0),pose='reach',expr='happy',blush=0.7,mouth=0)
    A(ctx,'emma',1080,1060,1.0,t,face=-0.5,look=(-1,0),pose='chin',expr='happy',blush=0.8,mouth=0)
    neck=(1080,1060-1.0*0.96*380+10)
    setc(ctx,'#2141c4'); ctx.set_line_width(9); ctx.move_to(neck[0]-30,neck[1]); ctx.line_to(neck[0],neck[1]+90); ctx.line_to(neck[0]+30,neck[1]); ctx.stroke()
    medal(ctx,neck[0],neck[1]+125,0.38)
    ctx.restore(); PET.draw(ctx,t,1.0); PET_BIG.draw(ctx,t,0.6); sparkles(ctx,t,1080,760,200,8,color='#fff6a0')
    fade(ctx,lt,D,0,0.6)
@shot('outro_q')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.05)); bg(ctx,'stadium')
    A(ctx,'noah_run',560,1060,1.05,t,face=0.4,look=(1,0),pose='down',blush=0.4,mouth=0)
    A(ctx,'emma',1360,1060,1.0,t,face=-0.4,look=(-1,0),pose='chin',blush=0.6,mouth=0)
    ctx.restore(); PET.draw(ctx,t,0.9)
    a=ease_out(clamp((lt-0.4)/0.6))
    ctx.save(); ctx.translate(960,330); ctx.scale(lerp(0.7,1,a),lerp(0.7,1,a))
    rrect(ctx,-600,-150,1200,260,40); setc(ctx,'#2a1040',0.85*a); ctx.fill_preserve(); setc(ctx,'#ff6ac0',a); ctx.set_line_width(5); ctx.stroke()
    text(ctx,"Would you date a world champion…",0,-50,62,(1,1,1,a),font="Fredoka Light")
    text(ctx,"or is it too much pressure?",0,40,62,(1,0.6,0.85,a),font="Fredoka Light")
    ctx.restore()
    k=clamp((lt-1.5)/0.4); text(ctx,"COMMENT BELOW",960,560+math.sin(t*4)*6,44,(1,0.9,0.5,k),outline=(0.2,0,0.3,k),olw=8)
    fade(ctx,lt,D,0.4,0)
S['outro_logo']=base.S['outro_logo']
