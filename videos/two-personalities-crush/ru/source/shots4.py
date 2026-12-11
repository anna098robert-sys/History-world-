import cairo, math, random
from lib import *
from chars import draw_char, CHARS, SKIN, draw_head
import bgs, bgs2, bgs3, bgs4
from bgs import bg, desk
import timeline as TL
TL.SPK['NT']='nate'; TL.SPK['L']='lily'
from s2lib import *
import base
S={}
def shot(name):
    def d(f): S[name]=f; return f
    return d
SP=TL.speaking
def head(ctx,key,x,y,s,t,face=0,expr='normal',blush=0,look=(0,0),mouth=None,ms=None,brow=0):
    who=key.split('_')[0]
    m=TL.talk(who,t) if mouth is None else mouth
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    c=CHARS[key]
    if c['hair'] in ('emma','lily'): draw_head(ctx,c,0,0,face,expr,m,blink(t,hash(who)%5),blush,look,brow,t,False,ms,back_only=True)
    draw_head(ctx,c,0,0,face,expr,m,blink(t,hash(who)%5),blush,look,brow,t,False,ms); ctx.restore()
def hearts(ctx,t,cx,cy,spread=160,n=5,col='#ff5aa8',a=0.85,size=22):
    for i in range(n):
        x=cx+math.sin(t*2+i*1.3)*spread; y=cy-((t*90+i*70)%300)
        ctx.save(); ctx.translate(x,y); heart(ctx,0,0,size); setc(ctx,col,a*(1-((t*90+i*70)%300)/300)); ctx.fill(); ctx.restore()
def qmarks(ctx,t,cx,cy,r=160,n=5,a=1):
    for i in range(n):
        ang=t*1.5+i*6.28/n; text(ctx,"?",cx+math.cos(ang)*r,cy+math.sin(ang)*r*0.4,70,(1,1,1,a),font="Fredoka Light",outline=(0.2,0.1,0.4,a),olw=10)
def night_rain(ctx,t,k=0.45): overlay_tint(ctx,(0.05,0.08,0.25),k); rain(ctx,t,0.6,220)
def lightning(ctx,lt,at): 
    d=lt-at
    if 0<d<0.12 or 0.2<d<0.28: overlay_tint(ctx,(0.9,0.95,1),0.6)
def milk_cat(ctx,x,y,s=1,cat=True,heart_=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.move_to(10,-75); ctx.line_to(30,-150); ctx.set_line_width(8); setc(ctx,'#ffffff'); ctx.stroke(); ctx.set_line_width(3); setc(ctx,OL); ctx.move_to(10,-75); ctx.line_to(30,-150); ctx.stroke()
    if cat:
        cx,cy=24,-128; ctx.arc(cx,cy,9,0,6.28); setc(ctx,'#ffffff'); ctx.fill_preserve(); setc(ctx,OL); ctx.set_line_width(1.5); ctx.stroke()
        for k in (-1,1): ctx.move_to(cx+k*8,cy-5); ctx.line_to(cx+k*6,cy-13); ctx.line_to(cx+k*2,cy-8); ctx.stroke()
        ctx.arc(cx-3,cy,1.2,0,6.28); ctx.arc(cx+3,cy,1.2,0,6.28); setc(ctx,OL); ctx.fill()
    rrect(ctx,-36,-80,72,110,10); fill_stroke(ctx,'#ffc0dc',4); ctx.move_to(-36,-80); ctx.line_to(0,-104); ctx.line_to(36,-80); ctx.close_path(); fill_stroke(ctx,'#ff8ac0',4)
    text(ctx,"MILK",0,-30,22,'#ff3a9a',font="Fredoka Light")
    ctx.save(); ctx.translate(0,0); heart(ctx,0,4,10); setc(ctx,'#ff3a9a'); ctx.fill(); ctx.restore()
    if heart_: ctx.save(); ctx.translate(-50,-120); heart(ctx,0,0,16); setc(ctx,'#ff3a6a'); ctx.fill(); ctx.restore()
    ctx.restore()
def umbrella(col='#ff6ab8'):
    def f(c,hl,hr):
        h=hr or hl
        if not h: return
        x,y=h
        c.move_to(x,y+20); c.line_to(x,y-330); c.set_line_width(6); setc(c,'#3a2a2a'); c.stroke()
        c.save(); c.translate(x,y-330)
        c.move_to(-240,0); c.curve_to(-240,-170,240,-170,240,0)
        for k in range(4,-5,-2): c.curve_to(k*30+40,-30,k*30+20,-30,k*30,0) if False else None
        for k in range(6): xa=240-k*80; c.curve_to(xa-20,-25,xa-60,-25,xa-80,0)
        c.close_path(); fill_stroke(c,col,5); c.restore()
    return f
def guitar(c,hl,hr):
    x=(hl[0]+hr[0])/2 if hl and hr else 0; y=(hl[1]+hr[1])/2 if hl and hr else 0
    c.save(); c.translate(x,y); c.rotate(-0.5)
    ellipse(c,-40,10,70,56); fill_stroke(c,'#d8783a',4); ellipse(c,-40,10,20,18); setc(c,OL); c.fill()
    c.rectangle(20,0,170,18); fill_stroke(c,'#6a3a1a',3); c.restore()
def books(c,hl,hr):
    if hl and hr:
        mx=(hl[0]+hr[0])/2; my=(hl[1]+hr[1])/2-20
        for j,col in enumerate(('#ffd04a','#5a8ae8','#e85a5a')): rrect(c,mx-70,my-j*26,140,24,4); fill_stroke(c,col,3)
def card(ctx,t,lt,D,small,big,sub,g0,g1,acc):
    ctx.set_source(lingrad(0,0,W,H,[(0,g0),(1,g1)])); ctx.paint()
    PET_FEW.draw(ctx,t,0.5)
    a=ease_out(clamp(lt/0.5)); b=ease_out(clamp((lt-0.25)/0.5)); c=ease_out(clamp((lt-0.6)/0.5))
    text(ctx,small,W/2,400,52,(*hexc(acc)[:3],a),font="Fredoka Light")
    ctx.save(); ctx.translate(W/2,560); sc=lerp(1.5,1,b); ctx.scale(sc,sc)
    text(ctx,big,0,0,150,(1,1,1,b),font="Fredoka Light",outline=(0.1,0.05,0.2,b),olw=18); ctx.restore()
    text(ctx,sub,W/2,690,46,(1,1,1,0.85*c))
    fade(ctx,lt,D,0.2,0.3)

# ===== HOOK =====
@shot('rain_hook')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,420,1.35)); bg(ctx,'school_front'); ctx.restore()
    night_rain(ctx,t,0.55); lightning(ctx,lt,1.2); vignette(ctx,0.6)
    if lt<0.6: overlay_tint(ctx,(0,0,0),1-lt/0.6)
@shot('phone_two')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0e1030'),(1,'#1a1438')])); ctx.paint(); rain(ctx,t,0.35,120)
    def cont(c):
        c.set_source(lingrad(0,-385,0,385,[(0,'#22243e'),(1,'#2e2450')])); c.paint()
        text(c,"Noah",0,-300,40,'#ffffff',font="Fredoka Light"); text(c,"11:47 PM",0,-255,24,(0.7,0.7,0.85,1))
        k1=clamp((lt-0.2)/0.25); k2=clamp((lt-0.45)/0.25)
        for k,y,col,l1,l2 in ((k1,-170,'#3a7aff',"Meet me on the roof.","Now."),(k2,-20,'#ff3a5a',"DON'T go to the roof.","Please.")):
            if k<=0: continue
            c.save(); c.translate(0,y); c.scale(lerp(0.6,1,k),lerp(0.6,1,k))
            rrect(c,-180,-50,360,120,26); setc(c,col,k); c.fill()
            text(c,l1,0,0,30,(1,1,1,k)); text(c,l2,0,40,30,(1,1,1,k)); c.restore()
            text(c,"11:47 PM",140,y+90,20,(0.7,0.7,0.85,k))
    s=lerp(1.05,1.25,ease(lt/D)); phone(ctx,960,560,s,cont,rot=math.sin(t)*0.02)
    if lt>1: text(ctx,"same second.",1500,900,50,(1,1,1,clamp(lt-1)),font="Pacifico",bold=False)
    vignette(ctx,0.6)
@shot('emma_stairs')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(700,700,1.4),(900,500,1.15)); bg(ctx,'stairwell')
    A(ctx,'emma',600,1080,1.0,t,face=0.5,look=(0.6,-0.6),pose='phone',expr='worried',mouth=0)
    ctx.restore(); rain(ctx,t,0.15,60); vignette(ctx,0.6)
@shot('hook_split')
def _(ctx,t,lt,D):
    k=ease_out(clamp(lt/0.8))
    ctx.save(); ctx.move_to(0,0); ctx.line_to(W/2+120,0); ctx.line_to(W/2-120,H); ctx.line_to(0,H); ctx.close_path(); ctx.clip()
    ctx.save(); cam(ctx,700,560,1.6); bg(ctx,'classroom'); setc(ctx,'#ffd8a0',0.25); ctx.paint()
    A(ctx,'noah',lerp(250,420,k),1060,1.0,t,face=0.4,pose='clasp',expr='happy',blush=0.7,mouth=0,hand_obj=books); ctx.restore()
    text(ctx,"MORNING NOAH",380,170,60,'#ffffff',font="Fredoka Light",outline=(0.6,0.3,0.1,1),olw=12); ctx.restore()
    ctx.save(); ctx.move_to(W/2+120,0); ctx.line_to(W,0); ctx.line_to(W,H); ctx.line_to(W/2-120,H); ctx.close_path(); ctx.clip()
    ctx.save(); cam(ctx,1250,560,1.6); bg(ctx,'cafeteria'); setc(ctx,'#1a1a50',0.35); ctx.paint()
    A(ctx,'nate',lerp(1720,1540,k),1060,1.0,t,face=-0.4,pose='hips',expr='smirk',mouth=0); ctx.restore()
    text(ctx,"AFTERNOON NOAH",1540,170,60,'#7fe8ff',font="Fredoka Light",outline=(0.05,0.1,0.3,1),olw=12); ctx.restore()
    ctx.move_to(W/2+120,0); ctx.line_to(W/2-120,H); setc(ctx,'#ffffff'); ctx.set_line_width(10); ctx.stroke()
    vignette(ctx,0.4)
@shot('hook_door')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1300,600,1.5),(1380,450,2.0)); bg(ctx,'stairwell')
    A(ctx,'emma',1180,840,1.0,t,face=0.4,look=(1,-0.3),pose='reach' if lt>D*0.6 else 'phone',expr='determined')
    ctx.restore(); vignette(ctx,0.5)
    if lt>D-0.5: overlay_tint(ctx,(1,1,1),(lt-(D-0.5))/0.5)
@shot('title')
def _(ctx,t,lt,D):
    z=lerp(1.08,1.0,ease(lt/D))
    ctx.save(); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-W/2,-1067/2); ctx.set_source_surface(BANNER,0,0); ctx.paint(); ctx.restore()
    setc(ctx,'#140a2a',0.55); ctx.paint()
    a1=ease_out(clamp((lt-0.3)/0.6)); a2=ease_out(clamp((lt-1.0)/0.6))
    for (s_,y,a,col) in (("WHAT IF MY CRUSH",470,a1,'#ffffff'),("HAD TWO PERSONALITIES?",620,a2,'#7fe8ff')):
        if a<=0: continue
        ctx.save(); ctx.translate(W/2,y); sc=lerp(1.4,1,a); ctx.scale(sc,sc)
        if col!='#ffffff':
            for dx,cc in ((-6,(1,0.3,0.7,0.7*a)),(6,(0.3,0.9,1,0.7*a))): text(ctx,s_,dx,0,112,cc,font="Fredoka Light")
        text(ctx,s_,0,0,112,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.08,0.04,0.2,a),olw=18); ctx.restore()
    if lt<0.5: overlay_tint(ctx,(1,1,1),1-lt/0.5)
    fade(ctx,lt,D,0,0.5)

@shot('card_morning')
def _(ctx,t,lt,D): card(ctx,t,lt,D,"PERSONALITY #1","MORNING NOAH","sweet · shy · strawberry milk",'#ff9a6a','#ff6aa8','#fff2c0')
@shot('card_afternoon')
def _(ctx,t,lt,D): card(ctx,t,lt,D,"PERSONALITY #2","AFTERNOON NOAH","bold · cool · trouble",'#141436','#3a1a6a','#7fe8ff')
@shot('card_invest')
def _(ctx,t,lt,D): card(ctx,t,lt,D,"PART 3","THE INVESTIGATION","clues · red string · one confused dog",'#2a1a1a','#6a1a2a','#ff8a8a')
@shot('card_roof')
def _(ctx,t,lt,D):
    card(ctx,t,lt,D,"PART 4","THE ROOFTOP","Friday night",'#0a1030','#1a2a5a','#9ad0ff'); rain(ctx,t,0.4,140)

# ===== ACT 1 =====
def class2(ctx,t,ek=None,nk=None,nx=620,milk_on=True,warm=True,nkey='noah'):
    bg(ctx,'classroom')
    if warm: setc(ctx,'#ffd8a0',0.18); ctx.paint()
    A(ctx,'emma',1080,1060,0.96,t,sit=True,**(ek or dict(face=-0.3,look=(-1,0),pose='clasp',expr='happy')))
    desk(ctx,1080,900,1.0)
    if milk_on: milk_cat(ctx,1170,895,0.8)
    if nk is not False: A(ctx,nkey,nx,1060,1.0,t,**(nk or dict(face=0.4,look=(1,0),pose='clasp',blush=0.6)))
@shot('morning_hall')
def _(ctx,t,lt,D):
    x=lerp(300,1000,lt/D)
    ctx.save(); camlerp(ctx,lt,D,(900,560,1.05),(1000,580,1.2)); bg(ctx,'hallway'); setc(ctx,'#ffd8a0',0.2); ctx.paint()
    A(ctx,'lily',1550,1060,0.9,t,face=-0.5,pose='wave',expr='happy',mouth=0)
    A(ctx,'noah',x,1060,1.0,t,face=0.6,walk=lt,pose='clasp',expr='happy',blush=0.3,mouth=0,hand_obj=books)
    ctx.restore(); fade(ctx,lt,D,0.3,0)
@shot('milk')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1150,800,2.6),(1120,720,1.8)); class2(ctx,t,nk=False,ek=dict(face=0,look=(0.4,0.6),pose='chin',expr='happy',blush=0.4,mouth=0)); ctx.restore()
    rrect(ctx,1520,60,340,110,16); setc(ctx,'#1a1a2a',0.8); ctx.fill(); text(ctx,"7:58 AM",1690,135,60,'#ffd04a',font="DejaVu Sans Mono")
    if lt>D*0.6:
        a=clamp((lt-D*0.6)/0.4); ctx.save(); ctx.translate(560,340); rrect(ctx,-200,-70,400,140,30); setc(ctx,'#ffffff',0.9*a); ctx.fill()
        text(ctx,"tiny cat",-40,15,50,(1,0.3,0.6,a),font="Pacifico",bold=False); ctx.restore()
@shot('shy')
def _(ctx,t,lt,D):
    sp=SP('emma',t)
    ctx.save(); cam(ctx,840 if not sp else 1000,580,1.7)
    class2(ctx,t,nk=dict(face=0.4,look=(1,0),pose='wave' if lt<1.5 else 'clasp',expr='wide' if lt<1 else 'happy',blush=0.9,sweat=True),
           ek=dict(face=-0.4,look=(-1,0),pose='chin',expr='happy',blush=0.4)); ctx.restore()
@shot('trip')
def _(ctx,t,lt,D):
    ph=(lt%(D/2))/(D/2); fall=clamp((ph-0.3)/0.25)
    ctx.save(); cam(ctx,800,600,1.4,shake=8 if 0.55<ph<0.65 else 0,t=t); bg(ctx,'classroom'); setc(ctx,'#ffd8a0',0.18); ctx.paint()
    ctx.save(); ctx.translate(560,1060); ctx.rotate(-fall*1.3); ctx.translate(-560,-1060)
    A(ctx,'noah',600,1060,1.0,t,face=0.5,pose='reachup' if fall>0 else 'clasp',expr='wide' if fall>0 else 'happy',blush=0.6,mouth=0); ctx.restore()
    ctx.save(); ctx.translate(760,1000); ctx.rotate(fall*0.6); rrect(ctx,-60,-140,120,20,4); fill_stroke(ctx,'#b07a48',3); ctx.rectangle(-60,-120,14,120); ctx.rectangle(46,-120,14,120); setc(ctx,'#6a4a3a'); ctx.fill(); ctx.restore()
    A(ctx,'emma',1250,1060,0.96,t,face=-0.5,pose='cover',expr='wide' if fall>0.5 else 'happy',mouth=0)
    ctx.restore()
    if ph>0.55: text(ctx,"THUD!" if lt<D/2 else "THUD! x2",700,260,110,'#ffffff',font="Fredoka Light",outline=(0.4,0.1,0.3,1),olw=14)
@shot('library')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.15),(960,560,1.3))
    base.lib_scene(ctx,t,noah=dict(x=760,y=1080,s=1.0,sit=True,face=0.4,look=(1,0.2),pose='write',blush=0.5),emma=dict(x=1160,y=1080,s=0.96,sit=True,face=-0.3,look=(-0.5,0.5),pose='chin',expr='happy',blush=0.3,mouth=0))
    ctx.restore()
    items=[("Birthday: May 3",'#ff8ac0'),("Fav song: Starlight",'#7fe8ff'),("Pigeons = NO",'#ffd04a')]
    for i,(s_,col) in enumerate(items):
        k=ease_out(clamp((lt-D*0.35-i*0.9)/0.4))
        if k<=0: continue
        x=[400,960,1520][i]; y=200+math.sin(t*2+i)*8
        ctx.save(); ctx.translate(x,y); ctx.scale(k,k); rrect(ctx,-230,-55,460,110,55); fill_stroke(ctx,'#ffffff',5,col)
        text(ctx,s_,0,15,40,'#2a1a3a',font="Fredoka Light"); ctx.restore()
    if lt<D*0.35: text(ctx,"2 + 2 = 5?",500,220,54,'#ffffff',font="Pacifico",bold=False,outline=(0.2,0.1,0.3,1),olw=8)
@shot('notebook_heart')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffe8f4'),(1,'#f8c8e0')])); ctx.paint()
    ctx.save(); ctx.translate(960,540); ctx.rotate(0.03)
    rrect(ctx,-620,-430,1240,860,16); fill_stroke(ctx,'#fffdf6',6)
    setc(ctx,'#9ab4e0',0.5); ctx.set_line_width(2)
    for j in range(13): ctx.move_to(-580,-330+j*60); ctx.line_to(580,-330+j*60); ctx.stroke()
    R=random.Random(4); n=int(clamp(lt/(D*0.7))*70)
    for i in range(n):
        x=R.uniform(-540,540); y=R.uniform(-360,380); s=R.uniform(12,30)
        ctx.save(); ctx.translate(x,y); ctx.rotate(R.uniform(-0.4,0.4)); heart(ctx,0,0,s); setc(ctx,R.choice(['#ff3a7a','#ff7ab0','#e0306a'])); ctx.fill(); ctx.restore()
        if i%9==4: text(ctx,"E",x,y+s*0.6,s*0.9,'#ffffff')
    ctx.restore()
    if lt>D*0.7:
        k=ease_out(clamp((lt-D*0.7)/0.4)); head(ctx,'noah',1650,lerp(1300,950,k),2.2,t,face=-0.3,expr='wide',blush=1.0,mouth=0); text(ctx,"!!",1400,700,120,(1,0.2,0.4,k),font="Fredoka Light")
@shot('emma_feel')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1080,520,2.2),(1080,560,1.6)); class2(ctx,t,nk=False,ek=dict(face=0,look=(0,0),pose='chin',expr='happy' if u<0.7 else 'normal',blush=0.7 if u<0.7 else 0.2,mouth=0)); ctx.restore()
    if u<0.7: hearts(ctx,t,1080,420,200,6)
    else:
        k=clamp((u-0.7)/0.15); overlay_tint(ctx,(0.05,0.05,0.25),0.35*k)
        rrect(ctx,1520,60,340,110,16); setc(ctx,'#1a1a2a',0.85*k); ctx.fill(); text(ctx,"12:30 PM",1690,135,60,(0.5,0.9,1,k),font="DejaVu Sans Mono")

# ===== ACT 2 =====
def caf(ctx,t,actors,tint=0.18):
    bg(ctx,'cafeteria'); setc(ctx,'#1a1a50',tint); ctx.paint()
    for a in actors:
        a=dict(a); k=a.pop('key'); A(ctx,k,a.pop('x'),a.pop('y'),a.pop('s'),t,**a)
def table(ctx,x=960,y=880,w=1100):
    ctx.rectangle(x-w/2,y,w,34); fill_stroke(ctx,'#e8a86a',4); ctx.rectangle(x-w/2+30,y+34,w-60,200); setc(ctx,'#c8884a'); ctx.fill()
@shot('caf_entrance')
def _(ctx,t,lt,D):
    x=lerp(200,900,ease(clamp(lt/D)))
    turn=lambda xx: 'wide' if abs(x-xx)<600 else 'normal'
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(900,560,1.15))
    caf(ctx,t,[dict(key='lily',x=1250,y=1060,s=0.9,face=-0.6,look=(-1,0),expr=turn(1250),mouth=0,pose='cover'),
               dict(key='jake',x=1500,y=1060,s=0.95,face=-0.6,look=(-1,0),expr=turn(1500),mouth=0),
               dict(key='sienna',x=1720,y=1060,s=0.9,face=-0.6,look=(-1,0),expr='wide',mouth=0.4,pose='clasp'),
               dict(key='nate',x=x,y=1060,s=1.0,face=0.6,look=(1,0),walk=lt*0.55,pose='down',expr='smirk',mouth=0)],0.3)
    ctx.restore()
    ctx.set_source(radgrad(x*1.0,540,50,500,[(0,(0.6,0.9,1,0.15)),(1,(0.6,0.9,1,0))])); ctx.paint()
    if lt<1.2: text(ctx,"SLOW MOTION",1700,120,30,(1,1,1,0.5))
    fade(ctx,lt,D,0.3,0)
@shot('caf_jacket')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,600,1.4),(900,470,2.3))
    caf(ctx,t,[dict(key='nate',x=900,y=1060,s=1.0,face=0.2,look=(0.3,0),pose='hips',expr='smirk',mouth=0)],0.3); ctx.restore()
    if lt>D*0.75: sparkles(ctx,t,960,520,60,4,color='#ffffff',alpha=1)
    vignette(ctx,0.5)
def caf_two(ctx,t,lt,D,c0,c1,nk,ek):
    ctx.save(); camlerp(ctx,lt,D,c0,c1)
    caf(ctx,t,[dict(key='nate',x=760,y=1080,s=1.0,sit=True,**nk),dict(key='emma',x=1170,y=1080,s=0.96,sit=True,**ek)]); table(ctx,960,880)
    ctx.restore()
@shot('caf_red')
def _(ctx,t,lt,D):
    caf_two(ctx,t,lt,D,(800,560,2.0),(860,560,1.7),dict(face=0.5,look=(1,0),pose='point',expr='smirk'),dict(face=-0.5,look=(-1,0),pose='clasp',expr='wide',mouth=0))
@shot('caf_emma')
def _(ctx,t,lt,D):
    c=(1120,540,2.1) if SP('emma',t) else (800,540,2.1)
    ctx.save(); cam(ctx,*c)
    caf(ctx,t,[dict(key='nate',x=760,y=1080,s=1.0,sit=True,face=0.5,look=(1,0),pose='hips',expr='smirk'),dict(key='emma',x=1170,y=1080,s=0.96,sit=True,face=-0.5,look=(-1,0),pose='hips',expr='normal',brow=1,blush=0.4)]); table(ctx)
    ctx.restore()
@shot('caf_blush')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1170,520,2.4),(1170,500,2.8))
    caf(ctx,t,[dict(key='emma',x=1170,y=1080,s=0.96,sit=True,face=-0.2,look=(-0.5,0.3),pose='cover',expr='happy' if lt<D*0.6 else 'worried',blush=1.0,mouth=0)]); table(ctx); ctx.restore()
    hearts(ctx,t,1000,400,250,6)
@shot('arm_wrestle')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.55:
        ctx.set_source(lingrad(0,0,0,H,[(0,'#2a1a4a'),(1,'#1a1030')])); ctx.paint(); speed_lines(ctx,960,540,t,30,'#ffffff',0.25)
        ang=0 if u<0.25 else 1.2*ease(clamp((u-0.25)/0.2))
        ctx.save(); ctx.translate(960,700); ctx.rotate(ang)
        hand_close(ctx,-30,-200,1.1,'#26262e',rot=2.3)
        hand_close(ctx,30,-200,1.1,'#c8202a',rot=0.84)
        ctx.restore()
        ctx.rectangle(0,760,W,320); setc(ctx,'#c8884a'); ctx.fill()
        text(ctx,"NATE..." if False else "AFTERNOON NOAH",420,150,46,'#7fe8ff',font="Fredoka Light"); text(ctx,"JAKE",1550,150,46,'#ff8a8a',font="Fredoka Light")
        if u>0.4: text(ctx,"SLAM!",960,420,140,'#ffffff',font="Fredoka Light",outline=(0.4,0.1,0.1,1),olw=16)
        rrect(ctx,800,30,320,90,14); setc(ctx,'#000',0.7); ctx.fill(); text(ctx,f"0:0{min(2,int(u/0.45*2))}",960,95,54,'#ffd04a',font="DejaVu Sans Mono")
    else:
        ctx.save(); cam(ctx,1150,560,1.8)
        caf(ctx,t,[dict(key='nate',x=760,y=1080,s=1.0,sit=True,face=0.4,pose='hips',expr='smirk',mouth=0),dict(key='jake',x=1200,y=1080,s=1.0,sit=True,face=-0.5,look=(-1,0),pose='reachup',expr='wide',sweat=True)]); table(ctx); ctx.restore()
@shot('guitar')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,580,1.15),(960,580,1.3)); bg(ctx,'music')
    A(ctx,'nate',760,1080,1.0,t,sit=True,face=0.2,pose='hold',expr='smirk',mouth=0,hand_obj=guitar)
    for i,(k,x) in enumerate((('lily',1150),('sienna',1400),('emma',1650))):
        f=clamp((lt-1.5-i*0.6)/0.3)
        ctx.save(); ctx.translate(x,1060); ctx.rotate(-0.25*f*(i!=2)); ctx.translate(-x,-1060)
        A(ctx,k,x,1060,0.92,t,face=-0.5,look=(-1,0),pose='clasp',expr='happy',blush=0.8,mouth=0); ctx.restore()
        if f>0: hearts(ctx,t+i,x,560,60,2,size=18)
    ctx.restore()
    for i in range(6):
        y=500-((t*120+i*60)%400); x=760+math.sin(t*2+i)*200+i*40
        text(ctx,"♪",x,y,60,(0.5,0.3,0.9,0.8),font="DejaVu Sans")
@shot('milk_spit')
def _(ctx,t,lt,D):
    yuck=SP('nate',t) or lt>D*0.55
    def mk(c,hl,hr):
        if hr and not yuck: milk_cat(c,hr[0],hr[1]+10,0.5,cat=False)
    ctx.save(); cam(ctx,960,560,1.7)
    caf(ctx,t,[dict(key='nate',x=760,y=1080,s=1.0,sit=True,face=0.5,look=(1,0),pose='hold' if not yuck else 'cover',expr='angry' if yuck else 'smirk',mouth_shape='frown' if yuck else None),
               dict(key='emma',x=1170,y=1080,s=0.96,sit=True,face=-0.5,look=(-1,0),pose='reach' if not yuck else 'clasp',expr='happy' if not yuck else 'wide',mouth=0,hand_obj=mk)]); table(ctx)
    if yuck: milk_cat(ctx,1000,870,0.8,cat=False)
    ctx.restore()
    if yuck: text(ctx,"BLEH!",600,250,110,'#9aff5a',font="Fredoka Light",outline=(0.1,0.2,0.05,1),olw=14)
@shot('emma_shock')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a1a5a'),(1,'#0a0618')])); ctx.paint(); speed_lines(ctx,960,540,t,40,'#ffffff',0.3,rin=420)
    z=lerp(1.6,2.0,ease(clamp(lt/1.0)))
    head(ctx,'emma',800,600,z,t,face=0,expr='wide',mouth=0,blush=0.2)
    if lt>D*0.4:
        k=ease_out(clamp((lt-D*0.4)/0.4))
        ctx.save(); ctx.translate(1420,380); ctx.scale(k,k)
        ellipse(ctx,0,0,330,220); fill_stroke(ctx,'#ffffff',5)
        for i,(dx,dy,r) in enumerate(((-260,220,30),(-330,300,18))): ctx.arc(dx,dy,r,0,6.28); fill_stroke(ctx,'#ffffff',4)
        head(ctx,'noah',-90,40,0.75,t,face=0.3,expr='happy',blush=0.8,mouth=0); milk_cat(ctx,90,110,1.1)
        heart(ctx,0,-120,24); setc(ctx,'#ff3a7a'); ctx.fill()
        ctx.restore()
@shot('next_morning')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(1000,580,1.3))
    class2(ctx,t,nk=dict(face=0.4,look=(1,0.3),pose='reach' if lt<D*0.5 else 'clasp',expr='happy',blush=0.9,mouth=0),nx=lerp(500,700,clamp(lt/2)),milk_on=lt>D*0.45,
           ek=dict(face=-0.5,look=(-1,0),pose='chin',expr='normal',mouth=0)); ctx.restore()
    fade(ctx,lt,D,0.3,0)
@shot('next_two')
def _(ctx,t,lt,D):
    sp=SP('emma',t)
    ctx.save(); cam(ctx,1080 if sp else 720,560,2.0)
    class2(ctx,t,nx=700,nk=dict(face=0.4,look=(1,0),pose='cover' if not sp else 'clasp',expr='wide',blush=1.0,sweat=True),
           ek=dict(face=-0.5,look=(-1,0),pose='point' if sp else 'chin',expr='normal',brow=1)); ctx.restore()
@shot('pros_cons')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#fff0f8'),(1,'#f0d0e8')])); ctx.paint()
    ctx.save(); ctx.translate(960,540); ctx.rotate(-0.02)
    rrect(ctx,-700,-460,1400,920,16); fill_stroke(ctx,'#fffdf6',6)
    setc(ctx,'#9ab4e0',0.4); ctx.set_line_width(2)
    for j in range(14): ctx.move_to(-660,-360+j*60); ctx.line_to(660,-360+j*60); ctx.stroke()
    text(ctx,"Noah: the list",0,-380,64,'#ff3a9a',font="Pacifico",bold=False)
    text(ctx,"PROS",-340,-270,64,'#22a85a',font="Fredoka Light"); text(ctx,"CONS",340,-270,64,'#e0304a',font="Fredoka Light")
    ctx.move_to(0,-320); ctx.line_to(0,420); setc(ctx,'#ccaacc'); ctx.set_line_width(4); ctx.stroke()
    import ru
    pros=["2 crushes for the","price of 1!","one writes poems","one beats Jake"]; cons=["neither is my","boyfriend...","one HATES","strawberry milk"]
    times=[0.12,0.12,0.28,0.36]; ctimes=[0.55,0.55,0.75,0.75]
    pros=[ru.tr(x) for x in pros]; cons=[ru.tr(x) for x in cons]
    for i,s_ in enumerate(pros):
        k=clamp((lt/D-times[i])/0.05); n=int(len(s_)*k); text(ctx,s_[:n],-640,-150+i*90 + (30 if i>1 else 0),46,'#1a2a6a',font="Pacifico",bold=False,align='left')
    for i,s_ in enumerate(cons):
        k=clamp((lt/D-ctimes[i])/0.05); n=int(len(s_)*k); text(ctx,s_[:n],40,-150+i*90 + (30 if i>1 else 0),46,'#6a1a2a',font="Pacifico",bold=False,align='left')
    ctx.restore()
    fade(ctx,lt,D,0.3,0)

# ===== ACT 3 =====
@shot('lily')
def _(ctx,t,lt,D):
    sp=SP('lily',t)
    ctx.save(); cam(ctx,820 if sp else 1100,560,1.9); bg(ctx,'hallway')
    A(ctx,'lily',780,1060,0.92,t,face=0.4,look=(1,0),pose='reachup' if sp else 'clasp',expr='happy')
    A(ctx,'emma',1130,1060,0.96,t,face=-0.4,look=(-1,0),pose='hips',expr='normal' if not sp else 'half')
    ctx.restore()
def corkboard(ctx,t,lt,zoom=1.0,cx=960,cy=480):
    ctx.save(); ctx.translate(cx,cy); ctx.scale(zoom,zoom)
    rrect(ctx,-640,-330,1280,660,10); fill_stroke(ctx,'#c8945a',10,'#6a4a2a')
    R=random.Random(6)
    for i in range(140): ctx.arc(R.uniform(-620,620),R.uniform(-310,310),2,0,6.28); setc(ctx,'#a87440',0.5); ctx.fill()
    for x,key,lab in ((-330,'noah','7:58 AM'),(330,'nate','12:30 PM')):
        ctx.save(); ctx.translate(x,-40); ctx.rotate(-0.05 if x<0 else 0.05)
        rrect(ctx,-170,-210,340,400,6); fill_stroke(ctx,'#ffffff',4)
        rrect(ctx,-150,-190,300,300,4); setc(ctx,'#ffe8c8' if x<0 else '#c8d8ff'); ctx.fill()
        ctx.save(); ctx.rectangle(-150,-190,300,300); ctx.clip(); head(ctx,key,0,-10,0.95,t,face=0,expr='happy' if x<0 else 'smirk',mouth=0,blush=0.5 if x<0 else 0); ctx.restore()
        text(ctx,lab,0,165,36,'#1a1a2a',font="Pacifico",bold=False)
        ctx.arc(0,-205,12,0,6.28); setc(ctx,'#e0304a'); ctx.fill(); ctx.restore()
    setc(ctx,'#e0304a'); ctx.set_line_width(5)
    ctx.move_to(-330,-245); ctx.curve_to(-120,-150,120,-150,330,-245); ctx.stroke()
    ctx.move_to(-330,-245); ctx.curve_to(-200,150,200,150,330,-245); ctx.stroke()
    for i,(x,y,s_) in enumerate(((-60,180,"SAME??"),(0,-250,"WHY?!"),(560,200,"milk??"),(-560,220,"cat"))):
        ctx.save(); ctx.translate(x,y); ctx.rotate(R.uniform(-0.15,0.15)); ctx.rectangle(-75,-55,150,110); setc(ctx,R.choice(['#fff27a','#ffb0d8','#a8f0ff'])); ctx.fill()
        text(ctx,s_,0,12,32,'#2a1a3a',font="Pacifico",bold=False); ctx.restore()
    ctx.restore()
@shot('board')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,500,1.15)); bg(ctx,'room')
    corkboard(ctx,t,lt,0.7,960,420)
    A(ctx,'emma',1500,1080,1.0,t,face=-0.3,look=(-1,-0.4),pose='think',expr='determined',mouth=0)
    ctx.restore(); fade(ctx,lt,D,0.3,0)
def clue_scene(ctx,t,lt,D,n,lt_txt,rt_txt,lcol,rcol,extra=None):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#3a2418'),(1,'#1e120a')])); ctx.paint()
    corkboard(ctx,t,lt,lerp(1.25,1.35,ease(lt/D)),960,540)
    a=ease_out(clamp((lt-0.3)/0.4))
    rrect(ctx,560,40,800,110,55); setc(ctx,'#1a0e2a',0.85*a); ctx.fill(); text(ctx,f"CLUE #{n}",960,118,64,(1,0.85,0.3,a),font="Fredoka Light")
    for x,s_,col,d in ((540,lt_txt,lcol,1.0),(1380,rt_txt,rcol,1.8)):
        k=ease_out(clamp((lt-d)/0.4))
        if k<=0: continue
        ctx.save(); ctx.translate(x,830); ctx.scale(k,k); rrect(ctx,-300,-60,600,120,30); setc(ctx,'#1a0e2a',0.9); ctx.fill_preserve(); setc(ctx,col); ctx.set_line_width(5); ctx.stroke()
        text(ctx,s_,0,16,46,col,font="Fredoka Light"); ctx.restore()
    if extra: extra(ctx,lt)
@shot('clue1')
def _(ctx,t,lt,D): clue_scene(ctx,t,lt,D,1,"RIGHT-HANDED","LEFT-HANDED",'#ffd08a','#7fe8ff')
@shot('clue2')
def _(ctx,t,lt,D):
    def ex(ctx,lt):
        k=clamp((lt-1.2)/0.4)
        if k>0:
            setc(ctx,'#ff3a5a',k); ctx.set_line_width(8); ellipse(ctx,515,505,60,40); ctx.stroke()
            text(ctx,"scar",640,470,40,(1,0.3,0.4,k),font="Pacifico",bold=False)
        k2=clamp((lt-2.4)/0.4)
        if k2>0: setc(ctx,'#ff3a5a',k2); ellipse(ctx,1405,505,60,40); ctx.stroke(); text(ctx,"???",1530,470,44,(1,0.3,0.4,k2),font="Fredoka Light")
    clue_scene(ctx,t,lt,D,2,"CHIN SCAR","NO SCAR",'#ffd08a','#7fe8ff',ex)
@shot('clue3')
def _(ctx,t,lt,D): clue_scene(ctx,t,lt,D,3,"KNOWS: MAY 3","\"Your birthday? Uh...\"",'#ffd08a','#7fe8ff')
@shot('emma_think')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,580,1.6),(1100,560,1.85)); bg(ctx,'room')
    A(ctx,'emma',1100,1060,1.0,t,face=0,look=(0.5,-0.4),pose='think',expr='worried' if lt<D*0.6 else 'wide')
    ctx.restore()
    if lt>D*0.6:
        k=ease_out(clamp((lt-D*0.6)/0.3)); ctx.save(); ctx.translate(1450,250); ctx.scale(k,k)
        ctx.arc(0,0,60,0,6.28); setc(ctx,'#fff27a'); ctx.fill_preserve(); setc(ctx,OL); ctx.set_line_width(5); ctx.stroke(); ctx.rectangle(-25,55,50,40); fill_stroke(ctx,'#aaaaaa',4); ctx.restore()
        sparkles(ctx,t,1450,250,120,8,color='#fff27a',alpha=k)
@shot('follow')
def _(ctx,t,lt,D):
    u=lt/D; ph=min(2,int(u*3))
    ctx.save(); camlerp(ctx,lt,D,(875,560,1.1),(1045,560,1.1)); bg(ctx,'street')
    nx=lerp(950,2150,u)
    A(ctx,'nate',nx,1000,0.9,t,face=0.7,walk=lt*0.9,pose='down',expr='normal',mouth=0)
    ex=[620,1180,1000][ph]
    A(ctx,'emma',ex-40+ (60 if ph==1 else 0),1000,0.88,t,face=0.7,look=(1,0),pose='cover' if ph==1 else 'clasp',expr='determined',mouth=0)
    if ph==0: bgs4.tree(ctx,620,1000,0.95)
    elif ph==1: bgs4.trash(ctx,1180,1000)
    else:
        x=1050; y=1000
        ctx.save(); ctx.translate(x,y)
        ellipse(ctx,0,-70,110,60); fill_stroke(ctx,'#c8945a',5); ctx.arc(-110,-120,48,0,6.28); fill_stroke(ctx,'#c8945a',5)
        ellipse(ctx,-140,-150,16,30); fill_stroke(ctx,'#8a5a2a',4); ellipse(ctx,-80,-150,16,30); fill_stroke(ctx,'#8a5a2a',4)
        for lx in (-70,-30,40,80): ctx.rectangle(lx,-30,18,30); fill_stroke(ctx,'#c8945a',3)
        ctx.arc(-125,-125,6,0,6.28); ctx.arc(-95,-125,6,0,6.28); setc(ctx,OL); ctx.fill(); ctx.arc(-150,-105,8,0,6.28); ctx.fill()
        ctx.restore()
        text(ctx,"?",920,820,80,'#ffffff',font="Fredoka Light",outline=(0.3,0.2,0.1,1),olw=10)
    ctx.restore()
@shot('window')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.6)); bg(ctx,'house_night')
    k=clamp((lt-D*0.45)/0.6)
    for x in (820,1100):
        ctx.save(); ctx.translate(x,760); setc(ctx,'#2a1a2a',0.9*k)
        ctx.arc(0,-150,70,0,6.28); ctx.fill()
        for i in range(7): a=-2.8+i*0.4; ctx.move_to(math.cos(a)*55,-150+math.sin(a)*55); ctx.line_to(math.cos(a)*100,-150+math.sin(a)*100); ctx.line_to(math.cos(a+0.2)*60,-150+math.sin(a+0.2)*60); ctx.fill()
        rrect(ctx,-80,-80,160,120,30); ctx.fill(); ctx.restore()
    ctx.rectangle(560,760,800,60); fill_stroke(ctx,'#8a5a3a',4)
    ctx.restore()
    head(ctx,'emma',260,lerp(1200,980,ease(clamp(lt/1.5))),1.6,t,face=0.5,expr='wide' if k>0.5 else 'normal',look=(1,-0.4),mouth=0)
    vignette(ctx,0.6)
@shot('curtain')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,600,1.6); bg(ctx,'house_night')
    for x in (820,1100):
        ctx.save(); ctx.translate(x,760); setc(ctx,'#2a1a2a',0.9); ctx.arc(0,-150,70,0,6.28); ctx.fill(); rrect(ctx,-80,-80,160,120,30); ctx.fill(); ctx.restore()
    k=ease(clamp(lt/1.0))
    for side in (-1,1):
        w=400*k; x0=560 if side<0 else 1360-w
        ctx.rectangle(x0,380,w,440); setc(ctx,'#a83a5a'); ctx.fill()
        setc(ctx,'#7a2040'); ctx.set_line_width(4)
        for i in range(int(w/40)): ctx.move_to(x0+i*40+20,380); ctx.line_to(x0+i*40+20,820); ctx.stroke()
    ctx.restore(); vignette(ctx,0.6)
@shot('emma_run')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,500,2.2,shake=4,t=t); bg(ctx,'house_night')
    A(ctx,'emma',960,1060,1.0,t,face=0,look=(0,0),pose='cover',expr='wide'); ctx.restore()
    speed_lines(ctx,960,500,t,30,'#ffffff',0.3); vignette(ctx,0.5)

# ===== ACT 4 =====
def roof(ctx,t,actors,c,rain_k=0.6):
    ctx.save(); cam(ctx,*c); bg(ctx,'rooftop'); overlay_tint(ctx,(0.05,0.08,0.25),0.45)
    for a in actors:
        a=dict(a); k=a.pop('key'); A(ctx,k,a.pop('x'),a.pop('y'),a.pop('s'),t,**a)
    ctx.restore(); rain(ctx,t,rain_k,220)
@shot('back_rain')
def _(ctx,t,lt,D):
    if lt<D*0.45:
        ctx.save(); camlerp(ctx,lt,D*0.45,(1420,400,1.6),(1420,360,2.2)); bg(ctx,'stairwell'); ctx.restore()
        k=clamp((lt-D*0.25)/(D*0.2)); overlay_tint(ctx,(0.8,0.85,1),k*0.8)
    else:
        l2=lt-D*0.45
        roof(ctx,t,[],(960,540,lerp(1.3,1.0,ease(clamp(l2/2)))))
        lightning(ctx,l2,0.6)
@shot('roof_nate')
def _(ctx,t,lt,D):
    c=(1150,560,lerp(1.2,1.9,ease(lt/D)))
    roof(ctx,t,[dict(key='nate',x=1150,y=1060,s=1.0,face=-0.3,look=(-0.5,0),pose='hips',expr='smirk',mouth=0)],c); vignette(ctx,0.5)
@shot('roof_two')
def _(ctx,t,lt,D):
    c=(1150,560,2.0) if SP('nate',t) else (760,560,2.0)
    roof(ctx,t,[dict(key='emma',x=760,y=1060,s=0.96,face=0.5,look=(1,0),pose='clasp',expr='determined',blush=0.2),
                dict(key='nate',x=1150,y=1060,s=1.0,face=-0.5,look=(-1,0),pose='hips' if lt<D*0.5 else 'shrug',expr='smirk' if lt<D*0.6 else 'normal')],c)
@shot('door_bang')
def _(ctx,t,lt,D):
    sh=14*clamp(1-lt/0.5)
    nx=lerp(-200,420,ease_out(clamp((lt-0.3)/1.0)))
    roof(ctx,t,[dict(key='emma',x=1000,y=1060,s=0.96,face=-0.6,look=(-1,0),pose='cover',expr='wide',mouth=0),
                dict(key='nate',x=1400,y=1060,s=1.0,face=-0.6,look=(-1,0),pose='down',expr='wide',mouth=0),
                dict(key='noah_wet',x=nx,y=1060,s=1.0,face=0.6,look=(1,0),pose='hold',expr='worried',lean=0.15 if lt<1.3 else 0,run=lt*3 if lt<1.3 else None,sweat=True,hand_obj=umbrella())],(900,520,1.2))
    if lt<0.8: text(ctx,"SLAM!",400,250,120,'#ffffff',font="Fredoka Light",outline=(0.1,0.1,0.4,1),olw=14)
    if sh>0: overlay_tint(ctx,(1,1,1),0.3*clamp(1-lt/0.3))
@shot('two_noahs')
def _(ctx,t,lt,D):
    roof(ctx,t,[dict(key='noah_wet',x=650,y=1060,s=1.0,face=0.3,look=(0.5,0),pose='hold',expr='worried',mouth=0,hand_obj=umbrella()),
                dict(key='emma',x=960,y=1060,s=0.96,face=0,look=(math.sin(t*6),0),pose='cover',expr='wide',mouth=0),
                dict(key='nate',x=1270,y=1060,s=1.0,face=-0.3,look=(-0.5,0),pose='hips',expr='smirk',mouth=0)],(960,560,lerp(1.0,1.25,ease(lt/D))))
    if lt>D*0.55:
        k=clamp((lt-D*0.55)/0.3); qmarks(ctx,t,960,330,220,6,k)
        rrect(ctx,560,40,800,100,16); setc(ctx,'#000',0.8*k); ctx.fill(); text(ctx,"BRAIN.EXE HAS STOPPED",960,108,46,(1,0.3,0.3,k),font="DejaVu Sans Mono")
@shot('reveal')
def _(ctx,t,lt,D):
    c=(820,540,1.8) if SP('noah',t) else (1150,540,1.8)
    roof(ctx,t,[dict(key='noah_wet',x=720,y=1060,s=1.0,face=0.4,look=(1,0),pose='hold',expr='normal',hand_obj=umbrella()),
                dict(key='emma',x=960,y=1060,s=0.96,face=-0.2,look=(0.5,0),pose='cover',expr='wide',mouth=0),
                dict(key='nate',x=1200,y=1060,s=1.0,face=-0.3,look=(-0.5,0),pose='hips' if not SP('nate',t) else 'point',expr='smirk')],c)
    if lt>1.2 and SP('noah',t): caption_card(ctx,"NATE CARTER","the twin",lt-1.2,x=1450,y=140)
@shot('explain')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f4ead8'),(1,'#e4d4b8')])); ctx.paint()
    ctx.save(); ctx.translate(960,500)
    ctx.move_to(-800,-200); ctx.curve_to(-500,-330,300,-340,800,-230); ctx.curve_to(820,0,760,200,600,300); ctx.curve_to(200,360,-400,320,-760,220); ctx.curve_to(-860,60,-860,-100,-800,-200)
    fill_stroke(ctx,'#bfe0a8',6,'#7a9a6a')
    for x,lab,col in ((-560,"DAD'S HOUSE",'#7fa8ff'),(560,"MAPLE RIDGE",'#ff7ab0')):
        ctx.arc(x,0,22,0,6.28); setc(ctx,col); ctx.fill_preserve(); setc(ctx,OL); ctx.set_line_width(4); ctx.stroke()
        text(ctx,lab,x,70,40,'#2a1a1a',font="Fredoka Light")
    k=clamp(u/0.35); setc(ctx,'#c8203a'); ctx.set_line_width(6); ctx.set_dash([18,14])
    ctx.move_to(-560,0)
    for i in range(1,int(k*40)+1): x=-560+1120*i/40; ctx.line_to(x,-math.sin(i/40*math.pi)*200)
    ctx.stroke(); ctx.set_dash([])
    px=-560+1120*k; py=-math.sin(k*math.pi)*200; text(ctx,"✈",px,py+14,60,'#2a2a3a',font="DejaVu Sans")
    ctx.restore()
    if u>0.4: head(ctx,'nate',360,800,1.2,t,face=0.3,expr='normal' if u<0.6 else 'smirk',mouth=0)
    if u>0.6:
        k=ease_out(clamp((u-0.6)/0.1)); ctx.save(); ctx.translate(1500,780); ctx.scale(k,k)
        rrect(ctx,-110,-120,220,240,40); fill_stroke(ctx,'#2141c4',6); rrect(ctx,-70,-20,140,90,20); fill_stroke(ctx,'#14287f',4)
        text(ctx,"NOAH'S",0,-50,36,'#ffffff',font="Fredoka Light"); ctx.restore()
        text(ctx,"(borrowed)",1500,980,44,'#2a1a3a',font="Pacifico",bold=False)
    fade(ctx,lt,D,0.3,0.3)
@shot('why')
def _(ctx,t,lt,D):
    sp=SP('emma',t)
    c=(900,560,1.9) if sp else (1180,540,2.0)
    roof(ctx,t,[dict(key='noah_wet',x=600,y=1060,s=1.0,face=0.4,look=(1,0),pose='hold',expr='worried' if lt<D*0.5 else 'wide',blush=lerp(0,1,clamp(lt/D)),mouth=0,hand_obj=umbrella()),
                dict(key='emma',x=900,y=1060,s=0.96,face=0.4,look=(1,0),pose='clasp',expr='normal'),
                dict(key='nate',x=1200,y=1060,s=1.0,face=-0.5,look=(-1,0),pose='point' if lt>D*0.6 else 'hips',expr='smirk' if not SP('nate',t) else 'normal')],c)
@shot('noah_red')
def _(ctx,t,lt,D):
    roof(ctx,t,[dict(key='noah_wet',x=960,y=1060,s=1.0,face=0.1,look=(0,0.3),pose='hold',expr='wide',blush=1.0,mouth=0,sweat=True,hand_obj=umbrella())],(960,480,2.3))
    k=clamp(lt/1.5); overlay_tint(ctx,(1,0.1,0.2),0.18*k)
    for i in range(8):
        x=960+math.sin(i*2.1)*160; y=300-((t*120+i*40)%260)
        ctx.set_source(radgrad(x,y,0,50,[(0,(1,1,1,0.5*k)),(1,(1,1,1,0))])); ctx.arc(x,y,50,0,6.28); ctx.fill()
    if lt>1: text(ctx,"sizzle...",1400,300,56,(1,1,1,clamp(lt-1)),font="Pacifico",bold=False)
@shot('noah_conf')
def _(ctx,t,lt,D):
    u=lt/D
    roof(ctx,t,[dict(key='noah_wet',x=760,y=1060,s=1.0,face=0.4,look=(1,0),pose='hold',expr='normal' if u<0.4 else 'happy',blush=1.0,hand_obj=umbrella()),
                dict(key='emma',x=1120,y=1060,s=0.96,face=-0.5,look=(-1,0),pose='clasp',expr='wide' if u<0.4 else 'happy',blush=lerp(0.3,1,u),mouth=0)],(900,520,lerp(2.2,1.8,ease(u))))
    for i,(x,fn) in enumerate(((1520,lambda c:milk_cat(c,0,40,1.0)),(1700,lambda c:(heart(c,0,0,40),setc(c,'#ff3a7a'),c.fill())))):
        k=ease_out(clamp((u-0.45-i*0.12)/0.08))
        if k<=0: continue
        ctx.save(); ctx.translate(x,300); ctx.rotate(0.08*(i*2-1)); ctx.scale(k,k)
        rrect(ctx,-110,-130,220,250,6); fill_stroke(ctx,'#ffffff',4); rrect(ctx,-95,-115,190,170,4); setc(ctx,'#ffe8f0'); ctx.fill()
        fn(ctx); ctx.restore()
@shot('choice')
def _(ctx,t,lt,D):
    u=lt/D
    cx=lerp(1250,650,ease(clamp((u-0.4)/0.4)))
    roof(ctx,t,[dict(key='noah_wet',x=650,y=1060,s=1.0,face=0.4,look=(1,0),pose='hold',expr='worried',blush=0.8,mouth=0,hand_obj=umbrella()),
                dict(key='emma',x=950,y=1060,s=0.96,face=0.5 if u<0.45 else -0.5,look=(1 if u<0.45 else -1,0),pose='clasp',expr='normal' if u<0.6 else 'happy',blush=0.6,mouth=0),
                dict(key='nate',x=1250,y=1060,s=1.0,face=-0.5,look=(-1,0),pose='hips',expr='smirk',mouth=0)],(cx,560,1.6))
@shot('umbrella')
def _(ctx,t,lt,D):
    ex=lerp(1100,860,ease(clamp(lt/1.5)))
    roof(ctx,t,[dict(key='emma',x=ex,y=1060,s=0.96,face=-0.5,look=(-1,0),walk=lt if lt<1.5 else None,pose='clasp',expr='happy',blush=0.9),
                dict(key='noah_wet',x=640,y=1060,s=1.0,face=0.5,look=(1,0),pose='hold',expr='wide' if lt<2 else 'happy',blush=1.0,hand_obj=umbrella())],(800,500,1.7))
    hearts(ctx,t,800,300,200,5)
@shot('kiss')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#ff9ad0'),(1,'#3a1a5a')])); ctx.paint()
    ctx.save(); ctx.translate(960,40); ctx.move_to(-900,300); ctx.curve_to(-900,-300,900,-300,900,300); ctx.close_path(); fill_stroke(ctx,'#ff6ab8',6); ctx.restore()
    rain(ctx,t,0.25,80)
    k=ease(clamp((lt-0.5)/1.4))
    head(ctx,'noah_wet',640,640,2.5,t,face=0.45,expr='wide' if k>0.9 else 'normal',blush=0.4+0.6*k,look=(1,0),mouth=0)
    ctx.save(); ctx.translate(lerp(1420,1050,k),660); ctx.scale(-2.4,2.4); ctx.rotate(-0.12*k)
    draw_head(ctx,CHARS['emma'],0,0,0.45,'happy' if k>0.8 else 'normal',0,1,0.9,(1,0),0,t,False,'pout' if k>0.5 else None,back_only=True)
    draw_head(ctx,CHARS['emma'],0,0,0.45,'happy' if k>0.8 else 'normal',0,1,0.9,(1,0),0,t,False,'pout' if k>0.5 else None); ctx.restore()
    if k>0.95:
        a=max(0.01,clamp((lt-1.9)/0.4))
        ctx.save(); ctx.translate(860,440); ctx.scale(a,a); heart(ctx,0,0,70); setc(ctx,'#ff2a7a'); ctx.fill(); ctx.restore()
        sparkles(ctx,t,860,480,400,16,alpha=a); hearts(ctx,t,960,900,600,10,'#ffd0ea',0.8*a,26)
@shot('nate_lol')
def _(ctx,t,lt,D):
    roof(ctx,t,[dict(key='nate',x=1100,y=1060,s=1.0,face=-0.3,look=(-1,0),pose='shrug',expr='normal'),
                dict(key='emma',x=560,y=1060,s=0.96,face=0.5,pose='clasp',expr='happy',blush=0.8,mouth=0),
                dict(key='noah_wet',x=360,y=1060,s=1.0,face=0.5,pose='hold',expr='happy',blush=1,mouth=0,hand_obj=umbrella())],(1000,560,1.6),0.8)

# ===== EPILOGUE =====
@shot('epi')
def _(ctx,t,lt,D):
    x=lerp(400,800,lt/D)
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(960,580,1.15)); bg(ctx,'school_front'); setc(ctx,'#ffe8c0',0.2); ctx.paint()
    A(ctx,'noah',x,1060,1.0,t,face=0.6,walk=lt,pose='clasp',expr='happy',mouth=0,hand_obj=books)
    A(ctx,'nate',x+300,1060,1.0,t,face=0.6,walk=lt+0.3,pose='hips',expr='smirk',mouth=0)
    for i,xx in enumerate((1500,1700)): A(ctx,'runner'+str(i*3),xx,1060,0.9,t,face=-0.6,look=(-1,0),expr='wide',pose='cover' if i else 'down',mouth=0)
    ctx.restore(); fade(ctx,lt,D,0.4,0)
@shot('epi_jake')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,560,1.6); bg(ctx,'hallway')
    A(ctx,'noah',620,1060,1.0,t,face=0.4,pose='clasp',expr='happy',mouth=0)
    A(ctx,'jake',960,1060,1.0,t,face=math.sin(t*7),look=(math.sin(t*7),0),pose='reachup',expr='wide',sweat=True)
    A(ctx,'nate',1300,1060,1.0,t,face=-0.4,pose='hips',expr='smirk',mouth=0)
    ctx.restore(); qmarks(ctx,t,960,300,180,4)
@shot('epi_lily')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.6),(960,540,1.75))
    caf(ctx,t,[dict(key='nate',x=780,y=1080,s=1.0,sit=True,face=0.4,look=(1,0),pose='hips',expr='smirk',blush=0.3,mouth=0),dict(key='lily',x=1130,y=1080,s=0.92,sit=True,face=-0.4,look=(-1,0),pose='chin',expr='happy',blush=0.9,mouth=0)],0.05); table(ctx)
    ctx.restore(); hearts(ctx,t,960,400,220,5)
@shot('epi_milk')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1140,820,2.4),(960,580,1.15))
    bg(ctx,'classroom'); setc(ctx,'#ffd8a0',0.2); ctx.paint()
    A(ctx,'noah',700,1060,1.0,t,sit=True,face=0.4,look=(1,0),pose='clasp',expr='happy',blush=0.9 if u>0.6 else 0.3,mouth=0)
    desk(ctx,700,900,1.0)
    if u>0.6: milk_cat(ctx,620,895,0.8,cat=False,heart_=True)
    A(ctx,'emma',1180,1060,0.96,t,sit=True,face=-0.4,look=(-1,0),pose='chin',expr='happy',blush=0.6,mouth=0)
    desk(ctx,1180,900,1.0); milk_cat(ctx,1260,895,0.8)
    ctx.restore()
    rrect(ctx,1520,60,340,110,16); setc(ctx,'#1a1a2a',0.8); ctx.fill(); text(ctx,"7:58 AM",1690,135,60,'#ffd04a',font="DejaVu Sans Mono")
@shot('epi_final')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.2),(960,520,1.0)); bg(ctx,'rooftop'); setc(ctx,'#ff9a6a',0.2); ctx.paint()
    A(ctx,'noah',820,1060,1.0,t,sit=True,face=0.4,look=(1,0),pose='clasp',expr='happy',blush=0.6,mouth=0)
    A(ctx,'emma',1100,1060,0.96,t,sit=True,flip=True,face=0.4,pose='clasp',expr='happy',blush=0.6,mouth=0)
    if lt>D*0.5: A(ctx,'nate',lerp(2200,1450,ease_out(clamp((lt-D*0.5)/0.8))),1060,1.0,t,face=-0.3,pose='wave',expr='happy',mouth=0)
    ctx.restore(); base.PET.draw(ctx,t,0.8)
@shot('outro_q')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.05)); bg(ctx,'courtyard')
    A(ctx,'noah',560,1060,1.05,t,face=0.4,look=(1,0),pose='clasp',blush=0.6,mouth=0,expr='happy')
    A(ctx,'nate',1360,1060,1.05,t,face=-0.4,look=(-1,0),pose='hips',mouth=0,expr='smirk')
    ctx.restore()
    a=ease_out(clamp((lt-0.4)/0.6))
    ctx.save(); ctx.translate(960,300); ctx.scale(lerp(0.7,1,a),lerp(0.7,1,a))
    rrect(ctx,-620,-110,1240,200,40); setc(ctx,'#1a0e2a',0.85*a); ctx.fill_preserve(); setc(ctx,'#ff7ab0',a); ctx.set_line_width(5); ctx.stroke()
    text(ctx,"Which Noah would you choose?",0,20,66,(1,1,1,a),font="Fredoka Light"); ctx.restore()
    for x,s_,col in ((560,"SWEET NOAH",'#ffb0d8'),(1360,"BOLD NOAH",'#7fe8ff')):
        k=clamp((lt-1.2)/0.4); rrect(ctx,x-200,560,400,80,40); setc(ctx,'#1a0e2a',0.8*k); ctx.fill(); text(ctx,s_,x,615,44,(*hexc(col)[:3],k),font="Fredoka Light")
    fade(ctx,lt,D,0.4,0)
S['outro_logo']=base.S['outro_logo']
