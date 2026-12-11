import cairo, math, random
from lib import *
from chars import draw_char, CHARS, SKIN, draw_head
import bgs, bgs2, bgs3
from bgs import bg, desk
import timeline as TL
TL.SPK['NZ']='noah'
from s2lib import *
import base
S={}
def shot(name):
    def d(f): S[name]=f; return f
    return d
def green_smoke(ctx,t,cx,cy,rad,k=1.0,seed=1,n=24):
    R=random.Random(seed)
    for i in range(n):
        a=R.uniform(0,6.28); sp=R.uniform(0.3,1); r=rad*sp*(0.4+0.6*k)
        x=cx+math.cos(a)*r+math.sin(t*1.5+i)*12; y=cy+math.sin(a)*r*0.6-k*R.uniform(0,120)
        rr=R.uniform(30,80)*(0.5+k)
        ctx.set_source(radgrad(x,y,0,rr,[(0,(0.55,1,0.35,0.45*(1-k*0.5))),(1,(0.4,0.9,0.3,0))])); ctx.arc(x,y,rr,0,6.28); ctx.fill()
def fog(ctx,t,alpha=0.35,col=(0.5,0.9,0.5)):
    for i in range(6):
        x=((i*420+t*40)%(W+800))-400; y=900+math.sin(i)*60
        ctx.set_source(radgrad(x,y,0,500,[(0,(*col,alpha)),(1,(*col,0))])); ellipse(ctx,x,y,600,180); ctx.fill()
def lab_bench(ctx,x,y,w=1400,flasks=True,green=True):
    ctx.rectangle(x-w/2,y,w,40); fill_stroke(ctx,'#3a3a4a',4); ctx.rectangle(x-w/2+20,y+40,w-40,300); setc(ctx,'#5a6a7a'); ctx.fill()
    if flasks:
        bgs3.flask(ctx,x-500,y,1.0,'#5ac8ff'); bgs3.flask(ctx,x+450,y,1.0,'#ff5aa8',1)
        if green: bgs3.flask(ctx,x+80,y,1.2,'#7aff3a')
def gnet(ctx,x,y,s=1,a=1):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    setc(ctx,'#555',a); ctx.set_line_width(8); ctx.move_to(0,0); ctx.line_to(0,-260); ctx.stroke()
    ctx.arc(0,-330,80,0,6.28); setc(ctx,'#888',a); ctx.set_line_width(5); ctx.stroke()
    ctx.save(); ctx.arc(0,-330,80,0,6.28); ctx.clip(); setc(ctx,'#ccc',0.6*a); ctx.set_line_width(2)
    for k in range(-5,6): ctx.move_to(k*18,-420); ctx.line_to(k*18+60,-240); ctx.stroke(); ctx.move_to(k*18,-420); ctx.line_to(k*18-60,-240); ctx.stroke()
    ctx.restore(); ctx.restore()
def disco(ctx,t,alpha=0.25):
    for i,c in enumerate([(1,0.3,0.7),(0.3,0.8,1),(0.6,1,0.3),(1,0.85,0.3)]):
        a=math.sin(t*0.8+i*1.6)*0.6; x0=300+i*440
        ctx.save(); ctx.translate(x0,0); ctx.rotate(a); ctx.move_to(0,0); ctx.line_to(-120,1300); ctx.line_to(120,1300); ctx.close_path()
        ctx.set_source(lingrad(0,0,0,1300,[(0,(*c,alpha)),(1,(*c,0))])); ctx.fill(); ctx.restore()
def gym_scene(ctx,t,lt,noah='noah_z',nk=None,ek=None,team=True,voss=True,net_a=1,voss_kw=None,emma_x=980,noah_x=640):
    bg(ctx,'gym'); disco(ctx,t,0.18)
    A(ctx,noah,noah_x,1060,1.05,t,**(nk or dict(face=0.4,look=(1,0),pose='zombie',expr='worried')))
    A(ctx,'emma',emma_x,1060,1.0,t,**(ek or dict(face=0.5,look=(1,0),pose='shrug',expr='determined',blush=0.2)))
    if team:
        for i,x in enumerate((1380,1600,1820)):
            A(ctx,'hazmat',x,1060+i*10,0.95,t,face=-0.5,pose='hold',mouth_shape='flat',mouth=0)
            gnet(ctx,x-60,1060-0.95*1.06*250,0.9,net_a)
    if voss: A(ctx,'voss',1250,1070,1.0,t,**(voss_kw or dict(face=-0.5,pose='point',flip=True)))
    fog(ctx,t,0.18)
def card(ctx,t,lt,D,big,sub,col):
    ctx.set_source(lingrad(0,0,W,H,[(0,'#0a1a10'),(1,'#1a3a20')])); ctx.paint(); fog(ctx,t,0.25)
    a=ease_out(clamp(lt/0.5)); b=ease_out(clamp((lt-0.3)/0.5))
    ctx.save(); ctx.translate(W/2,560); s=lerp(1.6,1,a); ctx.scale(s,s); ctx.rotate(math.sin(t*20)*0.01*(1-a))
    text(ctx,big,0,0,190,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.05,0.15,0.05,a),olw=20); ctx.restore()
    text(ctx,sub,W/2,690,50,(0.85,1,0.8,b))
    fade(ctx,lt,D,0.2,0.3)

# ===== HOOK =====
@shot('hook_gym_out')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,540,1.0)); bg(ctx,'courtyard')
    overlay_tint(ctx,(0.1,0.3,0.1),0.25)
    for i,x in enumerate((300,520,1400,1620)):
        A(ctx,'hazmat',x,1040,0.75,t,face=0.3 if x<960 else -0.3,pose='hold',mouth=0,mouth_shape='flat'); gnet(ctx,x+(50 if x<960 else -50),1040-200,0.7)
    ctx.restore()
    if int(t*3)%2==0: overlay_tint(ctx,(1,0.1,0.1),0.08)
    else: overlay_tint(ctx,(0.1,0.2,1),0.08)
    fog(ctx,t,0.3); vignette(ctx,0.6)
    if lt<0.6: overlay_tint(ctx,(0,0,0),1-lt/0.6)
@shot('hook_noah')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(640,560,2.6),(640,540,2.2)); gym_scene(ctx,t,lt,team=False,voss=False,emma_x=2600,nk=dict(face=0.3,look=(1,0),pose='zombie',expr='wide')); ctx.restore()
    vignette(ctx,0.7)
@shot('hook_voss')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1400,600,1.5),(1350,580,1.65)); gym_scene(ctx,t,lt); ctx.restore(); vignette(ctx,0.5)
@shot('hook_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(820,560,1.8),(820,540,2.1)); gym_scene(ctx,t,lt,ek=dict(face=-0.3,look=(-1,0),pose='shrug',expr='determined',blush=0.3)); ctx.restore(); vignette(ctx,0.5)
@shot('hook_flash')
def _(ctx,t,lt,D):
    # flash-cut montage: lab splash glimpses
    k=int(lt*4)%3
    ctx.save(); cam(ctx,960,560,1.4)
    if k==0: bg(ctx,'lab'); A(ctx,'noah',960,1060,1.0,t,pose='reach',expr='wide',mouth=0); green_smoke(ctx,t,1100,700,300,0.6)
    elif k==1: bg(ctx,'hallway'); A(ctx,'noah_z',960,1060,1.0,t,pose='zombie',expr='half',mouth=0)
    else: bg(ctx,'gym'); A(ctx,'emma',960,1060,1.0,t,pose='shrug',expr='determined',mouth=0)
    ctx.restore()
    overlay_tint(ctx,(0.3,1,0.3),0.15); speed_lines(ctx,960,540,t,30,'#cfffb0',0.4)
    if lt>D-0.4: overlay_tint(ctx,(0.6,1,0.5),(lt-(D-0.4))/0.4)
@shot('title')
def _(ctx,t,lt,D):
    z=lerp(1.08,1.0,ease(lt/D))
    ctx.save(); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-W/2,-1067/2); ctx.set_source_surface(BANNER,0,0); ctx.paint(); ctx.restore()
    setc(ctx,'#0a2010',0.6); ctx.paint(); fog(ctx,t,0.35)
    a1=ease_out(clamp((lt-0.3)/0.6)); a2=ease_out(clamp((lt-1.0)/0.6))
    for (s_,y,a,col) in (("WHAT IF MY CRUSH",470,a1,'#ffffff'),("TURNED INTO A ZOMBIE?",620,a2,'#9aff5a')):
        if a<=0: continue
        ctx.save(); ctx.translate(W/2,y+math.sin(t*9)*2*(col=='#9aff5a')); sc=lerp(1.4,1,a); ctx.scale(sc,sc)
        text(ctx,s_,0,0,118,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.05,0.12,0.03,a),olw=18); ctx.restore()
    for i in range(5):
        x=360+i*300; y=820+math.sin(t*2+i)*10
        ctx.save(); ctx.translate(x,y); heart(ctx,0,0,26); setc(ctx,'#9aff5a' if i%2 else '#ff5aa8',0.8); ctx.fill(); ctx.restore()
    if lt<0.5: overlay_tint(ctx,(0.6,1,0.5),1-lt/0.5)
    fade(ctx,lt,D,0,0.5)
@shot('card_day1')
def _(ctx,t,lt,D): card(ctx,t,lt,D,"DAY 1","Monday · 3 days earlier",'#ffffff')
@shot('card_day2')
def _(ctx,t,lt,D): card(ctx,t,lt,D,"DAY 2","Tuesday",'#c8ff8a')
@shot('card_day3')
def _(ctx,t,lt,D): card(ctx,t,lt,D,"DAY 3","Wednesday",'#9aff3a')

# ===== DAY 1 =====
def lab_scene(ctx,t,nk=None,ek=None,jk=None,teacher=True,flask_on=True):
    bg(ctx,'lab')
    if teacher: A(ctx,'harlan',1500,880,0.9,t,pose='point',face=-0.5,flip=True)
    A(ctx,'jake',300,1000,0.95,t,**(jk or dict(face=0.4,pose='down')))
    A(ctx,'noah',720,1040,1.0,t,**(nk or dict(face=0.3,look=(1,0),pose='down')))
    A(ctx,'emma',1080,1040,0.96,t,**(ek or dict(face=-0.2,pose='hold',look=(0,0.3))))
    lab_bench(ctx,960,800,green=flask_on)
@shot('lab_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,580,1.12)); lab_scene(ctx,t); ctx.restore(); fade(ctx,lt,D,0.3,0)
@shot('lab_teacher')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1350,600,1.6),(1300,620,1.75)); lab_scene(ctx,t); ctx.restore()
    ctx.set_source(radgrad(1040,700,10,200,[(0,(0.6,1,0.3,0.25+0.1*math.sin(t*4))),(1,(0.6,1,0.3,0))])); ctx.paint()
@shot('lab_jake')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(500,600,1.6),(560,620,1.7)); lab_scene(ctx,t,jk=dict(face=0.6,pose='wave',expr='happy',mouth_shape='grin')); ctx.restore()
@shot('lab_fall')
def _(ctx,t,lt,D):
    ctx.save(); sh=6 if lt<0.4 else 0; cam(ctx,1000,640,1.5,shake=sh,t=t)
    lab_scene(ctx,t,ek=dict(face=-0.2,pose='hold',expr='wide',look=(0,-0.3),sweat=True,mouth=0),flask_on=False)
    u=clamp((lt-0.6)/(D-0.6))
    fx=lerp(1040,1080,u); fy=lerp(760,420,math.sin(u*math.pi*0.9)) if u<0.95 else 600
    ctx.save(); ctx.translate(fx,fy); ctx.rotate(u*4); bgs3.flask(ctx,0,40,1.2,'#7aff3a'); ctx.restore()
    green_smoke(ctx,t,fx,fy,40,0.2,n=6)
    ctx.restore(); overlay_tint(ctx,(0.1,0.2,0.4),0.15*u); vignette(ctx,0.4+0.3*u)
    if lt>0.8: text(ctx,"SLOW MOTION",1700,120,32,(1,1,1,0.5))
@shot('lab_jump')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,900,600,1.6)
    lab_scene(ctx,t,nk=dict(face=0.7,look=(1,-0.4),pose='reach',expr='determined',lean=0.25,mouth=0),ek=dict(face=-0.2,pose='cover',expr='wide',mouth=0))
    ctx.restore(); speed_lines(ctx,900,500,t,40,'#ffffff',0.5)
@shot('lab_splash')
def _(ctx,t,lt,D):
    ctx.save(); sh=14*clamp(1-lt/0.8); cam(ctx,900,600,1.5,shake=sh,t=t)
    lab_scene(ctx,t,nk=dict(face=0.5,pose='cover',expr='wide',mouth=0),ek=dict(face=-0.3,pose='cover',expr='wide',mouth=0),flask_on=False)
    green_smoke(ctx,t,880,650,420,clamp(lt/2.0),n=30)
    ctx.restore()
    if lt<0.15: overlay_tint(ctx,(0.7,1,0.5),0.8)
    if lt<1.2: text(ctx,"CRASH!",1400,260,120,'#c8ff6a',font="Fredoka Light",outline=(0.1,0.25,0.05,1),olw=16)
    R=random.Random(3)
    for i in range(14):
        a=R.uniform(0,6.28); r=lt*R.uniform(300,800); ctx.save(); ctx.translate(960+math.cos(a)*r,600+math.sin(a)*r*0.6); ctx.rotate(a)
        ctx.move_to(0,-10); ctx.line_to(14,8); ctx.line_to(-10,6); ctx.close_path(); setc(ctx,'#e8ffe8',max(0,1-lt)); ctx.fill(); ctx.restore()
@shot('lab_after')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,580,1.8),(900,560,2.0))
    lab_scene(ctx,t,nk=dict(face=0.5,look=(1,0),pose='hold',expr='normal',sweat=True,mouth_shape='grin' if not TL.speaking('noah',t) else None),
              ek=dict(face=-0.5,look=(-1,0),pose='clasp',expr='worried',blush=0.3),flask_on=False)
    green_smoke(ctx,t,880,700,300,1.0,n=14)
    ctx.restore()
@shot('lab_hand')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a2a20'),(1,'#0a140e')])); ctx.paint()
    k=clamp(lt/1.5)
    hand_close(ctx,960,600,1.6,'#2141c4',rot=-1.3)
    ctx.set_source(radgrad(960,560,10,320,[(0,(0.6,1,0.3,0.6*k)),(1,(0.5,1,0.2,0))])); ctx.paint()
    setc(ctx,'#9aff3a',k); ctx.set_line_width(5)
    R=random.Random(2)
    for i in range(6):
        x=930+R.uniform(-60,60); ctx.move_to(x,700); ctx.curve_to(x+20,640,x-20,580,x+R.uniform(-30,30),520); ctx.stroke()
    vignette(ctx,0.7)
@shot('mirror')
def _(ctx,t,lt,D):
    u=lt/D; key='noah' if u<0.3 else 'noah_pale'
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,480,1.5)); bg(ctx,'noah_room')
    ctx.save(); rrect(ctx,730,150,460,640,12); ctx.clip()
    A(ctx,key,960,1010,1.05,t,face=0,expr='wide' if u>0.45 else 'normal',pose='cover' if u>0.8 else 'down',mouth=0,look=(0,0))
    setc(ctx,'#ffffff',0.12); ctx.paint(); ctx.restore()
    ctx.restore(); vignette(ctx,0.6)
    if u>0.8: text(ctx,"GROWL…",1550,820,60,(0.7,1,0.4,0.8),font="Fredoka Light")
@shot('fridge')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1200,560,1.2),(1100,580,1.4)); bg(ctx,'kitchen')
    ctx.rectangle(1250,150,420,750); setc(ctx,'#fffbe0'); ctx.fill()
    ctx.set_source(radgrad(1460,500,20,700,[(0,(1,1,0.8,0.5)),(1,(1,1,0.8,0))])); ctx.paint()
    A(ctx,'noah_pale',1100,1060,1.05,t,face=0.6,look=(1,0),pose='hold',expr='happy' if not TL.speaking('noah',t) else 'wide')
    ctx.restore()
    items=[("6 sandwiches",'#ffd08a'),("1 whole pizza",'#ff8a5a'),("the neighbor's flowers",'#ff7ac0')]
    for i,(s_,c) in enumerate(items):
        k=clamp((lt-0.5-i*1.2)/0.3)
        if k>0:
            rrect(ctx,80,140+i*130,560,100,20); setc(ctx,'#1a1a2a',0.8*k); ctx.fill()
            setc(ctx,'#9aff5a',k); ctx.set_line_width(8); ctx.move_to(110,190+i*130); ctx.line_to(125,205+i*130); ctx.line_to(150,170+i*130); ctx.stroke()
            text(ctx,s_,180,207+i*130,42,(*hexc(c)[:3],k),align='left')
    if 1.3<lt<2.0 or 2.5<lt<3.2: text(ctx,"CHOMP!",1400,300,90,'#ffffff',font="Fredoka Light",outline=(0.2,0.1,0.3,1),olw=12)
@shot('text_msg')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a2040'),(1,'#2a1a3a')])); ctx.paint()
    def cont(c):
        c.set_source(lingrad(0,-385,0,385,[(0,'#2a2a4a'),(1,'#3a2a5a')])); c.paint()
        text(c,"Emma ♥",0,-300,40,'#ffffff',font="DejaVu Sans")
        k=clamp((lt-0.4)/0.3)
        rrect(c,-180,-200,330,110,30); setc(c,'#ff4fae',k); c.fill()
        text(c,"Thank you for",-15,-155,30,(1,1,1,k)); text(c,"saving me ♥",-15,-115,30,(1,1,1,k),font="DejaVu Sans")
        n=min(11,int(max(0,lt-2)*3)); text(c,f"Read ×{n}",120,-60,24,(0.7,0.7,0.8,k))
    phone(ctx,700,560,1.1,cont)
    ctx.save(); camlerp(ctx,lt,D,(0,0,1),(0,0,1)); ctx.restore()
    ctx.save(); ctx.translate(1350,700); ctx.scale(1.6,1.6); draw_head(ctx,CHARS['noah_pale'],0,0,-0.2,'happy' if lt>3 else 'normal',0,blink(t),lerp(0,1,clamp((lt-2.5)/2)),(-0.5,0.3),0,t,False,None); ctx.restore()
    if lt>3:
        for i in range(4):
            x=1350+math.sin(t*2+i)*120; y=500-((t*90+i*80)%300)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,22); setc(ctx,'#ff5aa8',0.8); ctx.fill(); ctx.restore()
    vignette(ctx,0.5)

# ===== DAY 2 =====
def hall(ctx,t,actors,cam0,cam1,lt,D):
    ctx.save(); camlerp(ctx,lt,D,cam0,cam1); bg(ctx,'hallway')
    for a in actors:
        a=dict(a); k=a.pop('key'); A(ctx,k,a.pop('x'),a.pop('y'),a.pop('s'),t,**a)
    ctx.restore()
def zstep(t): return math.sin(t*3)*0.06
@shot('day2_walk')
def _(ctx,t,lt,D):
    x=lerp(300,1100,lt/D)
    hall(ctx,t,[dict(key='lily',x=1500,y=1060,s=0.9,face=-0.6,look=(-1,0),expr='wide',pose='cover',mouth=0),
                dict(key='jake',x=1750,y=1060,s=0.95,face=-0.6,look=(-1,0),expr='wide',pose='down',mouth=0),
                dict(key='noah_z',x=x,y=1060,s=1.0,face=0.6,look=(1,0),walk=lt*0.8,lean=zstep(t),pose='zombie',expr='half',mouth=0)],
         (960,560,1.0),(1000,580,1.15),lt,D)
    fade(ctx,lt,D,0.3,0)
@shot('day2_groan')
def _(ctx,t,lt,D):
    hall(ctx,t,[dict(key='noah_z',x=960,y=1060,s=1.05,face=0.2,pose='zombie',expr='half',lean=zstep(t),walk=lt*0.8)],(960,560,1.6),(960,520,2.4),lt,D)
    if TL.speaking('noah',t): text(ctx,"GROOOAN",1500,300,80,(0.7,1,0.4,0.9),font="Fredoka Light",outline=(0.1,0.2,0.05,1),olw=10)
@shot('day2_emma')
def _(ctx,t,lt,D):
    hall(ctx,t,[dict(key='noah_z',x=760,y=1060,s=1.0,face=0.5,look=(1,0),pose='zombie',expr='half',mouth=0),
                dict(key='emma',x=lerp(1700,1150,ease(clamp(lt/2.5))),y=1060,s=0.96,face=-0.6,look=(-1,0),walk=lt*1.2 if lt<2.5 else None,expr='happy',mouth=0)],
         (960,580,1.2),(960,580,1.35),lt,D)
@shot('day2_two')
def _(ctx,t,lt,D):
    sp=TL.speaking('emma',t)
    hall(ctx,t,[dict(key='noah_z',x=760,y=1060,s=1.0,face=0.5,look=(1,0),pose='zombie' if not sp else 'down',expr='sad' if TL.speaking('noah',t) else 'normal',blush=0.3),
                dict(key='emma',x=1150,y=1060,s=0.96,face=-0.5,look=(-1,0),pose='hips',expr='happy' if not sp else 'normal',blush=0.4)],
         (960,580,1.6),(960,560,1.75),lt,D)
@shot('plan')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffe8f4'),(1,'#f0c8e0')])); ctx.paint()
    ctx.save(); ctx.translate(960,560); ctx.rotate(-0.03)
    rrect(ctx,-560,-420,1120,840,14); fill_stroke(ctx,'#fffdf6',6)
    setc(ctx,'#9ab4e0',0.6); ctx.set_line_width(2)
    for j in range(13): ctx.move_to(-520,-300+j*58); ctx.line_to(520,-300+j*58); ctx.stroke()
    text(ctx,"OPERATION:",0,-330,70,'#ff3a9a',font="Pacifico",bold=False)
    k=clamp((lt-0.6)/0.6); text(ctx,"KEEP NOAH NORMAL",0,-220,88,(0.13,0.25,0.77,k),font="Fredoka Light")
    for i,s_ in enumerate(["1. hoodie + sunglasses","2. SNACKS!!!","3. no running"]):
        k=clamp((lt-1.6-i*0.5)/0.3); text(ctx,s_,-420,-80+i*110,56,(0.2,0.2,0.3,k),font="Pacifico",bold=False,align='left')
    ctx.save(); ctx.translate(360,250); ctx.scale(0.6,0.6); draw_head(ctx,CHARS['noah_z'],0,0,0,'happy',0,1,0.2,(0,0),0,t,False,None); ctx.restore()
    ctx.restore()
    fade(ctx,lt,D,0.3,0)
@shot('rule1')
def _(ctx,t,lt,D):
    hall(ctx,t,[dict(key='harlan',x=1650,y=1060,s=0.95,face=-0.5,look=(-1,0),pose='hold',mouth=0),
                dict(key='noah_zh',x=lerp(900,500,clamp((lt-1.5)/2)),y=1060,s=1.0,face=-0.4,look=(-1,0),pose='down',walk=lt if 1.5<lt<3.5 else None,mouth=0,expr='normal'),
                dict(key='emma',x=lerp(1250,850,clamp((lt-1.5)/2)),y=1060,s=0.96,face=-0.4,pose='point',mouth=0,expr='happy')],(1000,580,1.2),(900,580,1.3),lt,D)
    badge(ctx,'PRO',"Rule 1: disguise",lt)
@shot('rule2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,580,1.2),(960,600,1.4)); bg(ctx,'cafeteria')
    ctx.rectangle(300,820,1320,40); fill_stroke(ctx,'#e8a86a',4)
    n=int(clamp(lt/(D*0.8))*14)
    for i in range(n):
        x=420+(i%7)*170; y=800-(i//7)*60
        ellipse(ctx,x,y,50,18); fill_stroke(ctx,'#ffffff',3); ellipse(ctx,x,y-10,36,22); setc(ctx,'#a86ad8'); ctx.fill()
    A(ctx,'noah_z',760,1080,1.0,t,sit=True,face=0.3,pose='hold',expr='happy',mouth=0.3+0.3*math.sin(t*10))
    A(ctx,'emma',1180,1080,0.96,t,sit=True,flip=True,face=0.3,pose='chin',expr='happy',blush=0.4,mouth=0)
    ctx.restore(); text(ctx,f"PUDDING × {n}",1600,150,54,'#a86ad8',font="Fredoka Light",outline=(1,1,1,1),olw=10)
    badge(ctx,'PRO',"Rule 2: snacks",lt)
@shot('rule3')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,1.15); bg(ctx,'dawn')
    A(ctx,'noah_z',960,1000,1.0,t,run=lt*3.5,lean=0.25,face=0.9,expr='happy',mouth=0)
    ctx.restore(); speed_lines(ctx,960,540,t,30,'#ffffff',0.35)
    rrect(ctx,1500,60,360,130,14); setc(ctx,'#0a0a1a',0.85); ctx.fill(); text(ctx,"NEW RECORD",1680,110,34,'#ffd04a'); text(ctx,f"{max(8.4,12-lt*0.9):.2f}s",1680,170,54,'#9aff5a',font="DejaVu Sans Mono")
    badge(ctx,'CON',"Rule 3: no running",lt)
@shot('dodgeball')
def _(ctx,t,lt,D):
    ctx.save(); sh=10 if 1.0<lt<1.3 else 0; cam(ctx,960,580,1.4,shake=sh,t=t); bg(ctx,'gym')
    A(ctx,'noah_z',800,1060,1.0,t,face=0.4,pose='zombie',expr='half' if lt<1.0 else 'normal',mouth=0)
    for i,x in enumerate((1300,1500,1700)): A(ctx,'runner'+str(i*2),x,1060,0.9,t,face=-0.5,pose='reachup' if lt>2.5 else 'down',expr='wide' if lt>1.1 else 'normal',mouth=0.4 if lt>2.5 else 0)
    u=clamp(lt/1.0)
    if u<1: bx=lerp(1700,830,u); by=lerp(500,560,u)
    else: bx=830+(lt-1)*400; by=560+(lt-1)**2*900
    if by<1100: ctx.arc(bx,by,50,0,6.28); fill_stroke(ctx,'#e8402a',5)
    ctx.restore()
    if 1.0<lt<1.8: text(ctx,"BOINK!",960,260,110,'#ffffff',font="Fredoka Light",outline=(0.5,0.1,0.1,1),olw=14)
    if lt>2.5: badge(ctx,'PRO',"Basketball team wants him",lt-2.5)
@shot('sweet')
def _(ctx,t,lt,D):
    x=lerp(200,1300,lt/D)
    def books(c,hl,hr):
        if hl and hr:
            mx=(hl[0]+hr[0])/2; my=(hl[1]+hr[1])/2-20
            for j,col in enumerate(('#e85a5a','#5a8ae8','#ffd04a','#5ac85a')): rrect(c,mx-70,my-j*26,140,24,4); fill_stroke(c,col,3)
    hall(ctx,t,[dict(key='noah_z',x=x,y=1060,s=1.0,face=0.6,look=(1,0),walk=lt*0.9,pose='hold',expr='happy',mouth=0,hand_obj=books,blush=0.3),
                dict(key='emma',x=x+380,y=1060,s=0.96,face=-0.5,look=(-1,0),walk=lt*0.9,expr='happy',blush=0.4,mouth=0)],(960,580,1.15),(1100,580,1.2),lt,D)
@shot('joke')
def _(ctx,t,lt,D):
    sp=TL.speaking('emma',t); zn=TL.speaking('noah',t)
    hall(ctx,t,[dict(key='noah_z',x=760,y=1060,s=1.0,face=0.5,look=(1,0),pose='cover' if zn else 'down',expr='happy' if zn else 'normal',blush=0.4),
                dict(key='emma',x=1150,y=1060,s=0.96,face=-0.5,look=(-1,0),pose='point' if sp else 'hips',expr='happy',blush=0.3)],(960,580,1.6),(960,560,1.7),lt,D)
    if zn: text(ctx,"HA HA",760,300,70,(0.7,1,0.4,1),font="Fredoka Light",outline=(0.1,0.2,0.05,1),olw=10)
@shot('bully')
def _(ctx,t,lt,D):
    hall(ctx,t,[dict(key='noah_z',x=700,y=1060,s=1.0,face=0.5,look=(1,0),pose='down',expr='normal'),
                dict(key='emma',x=1000,y=1060,s=0.96,face=0.4,look=(1,0),pose='clasp',expr='worried',mouth=0),
                dict(key='jake',x=1380,y=1060,s=1.02,face=-0.5,look=(-1,0),pose='point',expr='angry',mouth_shape='grin' if not TL.speaking('jake',t) else None)],(1050,580,1.3),(1100,560,1.5),lt,D)
@shot('noah_angry')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,800,540,lerp(1.6,2.6,ease(lt/D))); bg(ctx,'hallway')
    A(ctx,'emma',1150,1060,0.96,t,face=-0.3,pose='cover',expr='wide',mouth=0,lean=-0.1 if lt<1 else 0)
    A(ctx,'noah_z',800,1060,1.05,t,face=0.3,look=(1,0),pose='down',expr='angry',mouth=0,brow=1)
    ctx.restore()
    k=clamp((lt-1.5)/1.0)
    ctx.set_source(radgrad(W/2,H/2,100,900,[(0,(0.5,1,0.2,0)),(1,(0.4,1,0.1,0.35*k))])); ctx.paint()
@shot('roar')
def _(ctx,t,lt,D):
    sh=16*clamp(1-abs(lt-1.2)/1.2)
    ctx.save(); cam(ctx,900,560,1.4,shake=sh,t=t); bg(ctx,'hallway')
    for i in range(6):
        x=i*340+80; ctx.save(); ctx.translate(x+math.sin(t*50+i)*6*(sh>2),40); rrect(ctx,0,0,240,150,4); setc(ctx,'#a8d8ff'); ctx.fill(); ctx.restore()
    A(ctx,'noah_z',900,1060,1.05,t,face=0.2,pose='zombie',expr='angry',mouth=1.0 if lt<2.4 else 0)
    A(ctx,'jake',lerp(1350,2400,clamp((lt-1.8)/1.5)),1060,1.0,t,face=0.7,walk=lt*2,flip=True,expr='wide',mouth=0.8,pose='reachup')
    ctx.restore()
    if lt<2.4:
        for r in range(4):
            rr=((lt*600+r*200)%800); setc(ctx,'#c8ff6a',max(0,0.6-rr/1300)); ctx.set_line_width(10); ellipse(ctx,900,420,rr*1.2,rr*0.7); ctx.stroke()
        text(ctx,"ROOOAAAR!",960,200,140,'#c8ff6a',font="Fredoka Light",outline=(0.1,0.25,0.05,1),olw=18)
    if lt>3.5:
        k=clamp((lt-3.5)/0.3)
        ctx.save(); ctx.translate(1600,700); ctx.rotate(0.15); rrect(ctx,-150,-250,300,500,30); fill_stroke(ctx,'#111',4)
        rrect(ctx,-130,-220,260,440,10); setc(ctx,'#bfe6ff',k); ctx.fill()
        if int(t*2)%2: ctx.arc(-90,-180,12,0,6.28); setc(ctx,'#ff2a4a'); ctx.fill()
        ctx.restore()
@shot('news')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a2a'),(1,'#2a1a1a')])); ctx.paint()
    rrect(ctx,160,80,1600,900,30); setc(ctx,'#0a0a10'); ctx.fill()
    ctx.save(); rrect(ctx,200,120,1520,820,10); ctx.clip(); ctx.translate(200,120); ctx.scale(1520/W,820/H)
    ctx.save(); cam(ctx,960,560,1.6); bg(ctx,'hallway'); A(ctx,'noah_z',960,1060,1.05,t,pose='zombie',expr='angry',mouth=0.7); ctx.restore()
    overlay_tint(ctx,(0,0,0),0.2)
    rrect(ctx,60,860,1300,160,10); setc(ctx,'#e8203a'); ctx.fill(); text(ctx,"ZOMBIE SPOTTED AT",90,935,56,'#ffffff',align='left',font="Fredoka Light"); text(ctx,"MAPLE RIDGE HIGH",90,1000,56,'#ffe04a',align='left',font="Fredoka Light")
    rrect(ctx,1660,60,200,80,10); setc(ctx,'#e8203a'); ctx.fill(); text(ctx,"LIVE",1760,118,50,'#ffffff')
    ctx.restore()
    v=int(9_000_000*ease(clamp(lt/D))); text(ctx,f"{v:,} views",1700,1040,40,'#ffffff',align='right')
@shot('emma_video')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1200,560,1.3),(1250,560,1.6)); bg(ctx,'room')
    def obj(c,hl,hr):
        if hr: c.save(); c.translate(hr[0]-20,hr[1]-60); rrect(c,-40,-70,80,140,10); fill_stroke(c,'#111',3); rrect(c,-32,-60,64,120,6); setc(c,'#9aff5a'); c.fill(); c.restore()
    A(ctx,'emma',1450,1060,1.0,t,sit=True,flip=True,face=0.3,look=(0.3,0.6),pose='phone',expr='happy',blush=lerp(0.3,1,clamp(lt/4)),mouth=0,hand_obj=obj)
    ctx.restore(); text(ctx,f"Replay ×{min(40,int(lt*8))}",400,180,60,'#ffffff',font="Fredoka Light",outline=(0.3,0,0.3,1),olw=10)
    if lt>3:
        for i in range(5):
            x=1300+math.sin(t*2+i)*160; y=600-((t*90+i*80)%350)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,24); setc(ctx,'#ff5aa8',0.85); ctx.fill(); ctx.restore()

# ===== DAY 3 =====
def van(ctx,x,y,s,wheel=0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-320,-260,640,250,24); fill_stroke(ctx,'#14141c',5)
    ctx.move_to(200,-260); ctx.line_to(300,-160); ctx.line_to(320,-160); ctx.line_to(320,-10); setc(ctx,'#14141c'); ctx.fill()
    ctx.move_to(205,-240); ctx.line_to(290,-160); ctx.line_to(205,-160); ctx.close_path(); setc(ctx,'#3a4a6a'); ctx.fill()
    ctx.move_to(-200,-150); ctx.line_to(-140,-200); ctx.line_to(-80,-150); ctx.line_to(-140,-100); ctx.close_path(); setc(ctx,'#ffd020'); ctx.fill()
    text(ctx,"BIOHAZARD",40,-120,40,'#ffd020',font="Fredoka Light")
    for wx in (-200,200): ctx.arc(wx,-10,50,0,6.28); fill_stroke(ctx,'#1a1a1a',4); ctx.arc(wx,-10,22,0,6.28); setc(ctx,'#aaa'); ctx.fill()
    ctx.restore()
@shot('vans')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,600,1.15)); bg(ctx,'school_front')
    for i in range(3):
        k=ease_out(clamp((lt-i*0.6)/2.2)); van(ctx,lerp(2500,500+i*560,k),960+i*20,0.8)
    ctx.restore(); overlay_tint(ctx,(0.1,0.15,0.1),0.25)
    if int(t*3)%2: overlay_tint(ctx,(1,0.2,0.2),0.06)
@shot('voss_arrive')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1000,560,1.5),(1000,540,1.7)); bg(ctx,'school_front')
    van(ctx,1550,960,0.8)
    for x in (600,1350): A(ctx,'hazmat',x,1060,0.95,t,face=0,pose='hold',mouth=0,mouth_shape='flat')
    A(ctx,'voss',980,1070,1.05,t,face=0,pose='hold')
    ctx.restore(); overlay_tint(ctx,(0.1,0.15,0.1),0.2); vignette(ctx,0.5)
def roof_scene(ctx,t,nk,ek):
    bg(ctx,'rooftop')
    A(ctx,'noah_z',800,1060,1.0,t,sit=True,**nk); A(ctx,'emma',1130,1060,1.0,t,sit=True,flip=True,**ek)
@shot('roof')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,400,1.0),(960,600,1.2)); roof_scene(ctx,t,dict(face=0.3,look=(1,0),pose='clasp',expr='sad',mouth=0),dict(face=0.4,look=(1,0),pose='clasp',expr='normal',mouth=0)); ctx.restore()
    base.PET.draw(ctx,t,0.7); fade(ctx,lt,D,0.4,0)
@shot('roof_two')
def _(ctx,t,lt,D):
    it=TL.line_at(t); txt=it['text'] if it else ''
    c0=(960,600,1.6)
    if TL.speaking('noah',t): c0=(820,580,2.2)
    elif TL.speaking('emma',t): c0=(1120,580,2.2)
    ctx.save(); cam(ctx,*c0)
    roof_scene(ctx,t,dict(face=0.4,look=(1,0),pose='clasp',expr='sad' if 'monster' in txt or 'catch' in txt else 'normal',blush=0.3),
               dict(face=0.4,look=(1,0),pose='hips' if 'dramatic' in txt else 'clasp',expr='happy' if 'monster' in txt or 'dramatic' in txt else 'determined',blush=0.4))
    ctx.restore(); base.PET.draw(ctx,t,0.7)
def flashlight(ctx,x,y,r=280):
    ctx.save(); ctx.rectangle(0,0,W,H); ctx.arc_negative(x,y,r,6.28,0); setc(ctx,'#020408',0.9); ctx.fill(); ctx.restore()
    ctx.set_source(radgrad(x,y,r*0.3,r,[(0,(1,1,0.85,0.18)),(1,(1,1,0.85,0))])); ctx.arc(x,y,r,0,6.28); ctx.fill()
@shot('lab_night')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1000,580,1.2)); bg(ctx,'lab')
    A(ctx,'emma',lerp(500,1100,clamp(lt/D)),1040,0.96,t,face=0.6,look=(1,0),walk=lt*0.7,pose='hold',expr='worried',mouth=0)
    lab_bench(ctx,960,820,green=False)
    ctx.restore()
    fx=W/2+math.sin(lt*0.9)*500; fy=500+math.cos(lt*1.3)*150
    flashlight(ctx,fx,fy,320)
@shot('lab_hide')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,1.4); bg(ctx,'lab_night')
    lab_bench(ctx,960,820,green=False)
    A(ctx,'emma',800,1140,0.96,t,face=0.3,look=(1,-0.3),pose='cover',expr='wide',mouth=0,sweat=True)
    ctx.restore()
    u=lt/D
    if u<0.6:
        bx=lerp(-200,W+200,clamp(u/0.6))
        ctx.set_source(lingrad(0,1000,0,H,[(0,(1,1,0.8,0)),(1,(1,1,0.8,0.5))])); ctx.rectangle(bx-200,980,400,100); ctx.fill()
        text(ctx,"step… step…",1500,200,50,(1,1,1,0.6),font="Fredoka Light")
    else:
        k=clamp((u-0.6)/0.2); text(ctx,"phew…",500,300,60,(1,1,1,k),font="Fredoka Light")
        ctx.set_source(radgrad(1300,800,10,300,[(0,(1,1,0.8,0.25*k)),(1,(1,1,0.8,0))])); ctx.paint()
@shot('notebook')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0a14'),(1,'#141420')])); ctx.paint()
    ctx.save(); ctx.translate(960,560); ctx.rotate(-0.04)
    rrect(ctx,-560,-380,1120,760,12); fill_stroke(ctx,'#fbf6e8',5)
    setc(ctx,'#9ab4e0',0.5); ctx.set_line_width(2)
    for j in range(11): ctx.move_to(-520,-260+j*60); ctx.line_to(520,-260+j*60); ctx.stroke()
    text(ctx,"Z-Serum · Notes",0,-290,46,'#5a3a1a',font="Pacifico",bold=False)
    lines=["Reversal possible.","Requires subject's heart rate","above 180 BPM !!"]
    for i,s_ in enumerate(lines):
        k=clamp((lt-0.5-i*1.6)/1.0); n=int(len(s_)*k)
        text(ctx,s_[:n],-460,-120+i*120,62,'#1a2a6a' if i<2 else '#c8203a',font="Pacifico",bold=False,align='left')
    ctx.restore()
    flashlight(ctx,960+math.sin(t)*40,560,520)
@shot('emma_think')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.8),(960,540,2.0)); bg(ctx,'lab_night')
    A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0.5,-0.5),pose='think',expr='worried')
    ctx.restore(); flashlight(ctx,960,460,420)
    ctx.save(); ctx.translate(1450,300); ctx.scale(1+0.06*math.sin(t*2),1+0.06*math.sin(t*2)); heart(ctx,0,0,60); setc(ctx,'#ff3a6a',0.8); ctx.fill(); ctx.restore()
    text(ctx,"♡ ?",1450,420,60,'#ffffff',font="DejaVu Sans")
@shot('emma_smile')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,2.4),(960,520,2.7)); bg(ctx,'lab_night')
    A(ctx,'emma',960,1060,1.0,t,face=0,look=(0,0),pose='chin',expr='happy' if lt>1.5 else 'normal',blush=lerp(0.2,1,clamp(lt/3)),mouth=0)
    ctx.restore(); flashlight(ctx,960,460,460)
    sparkles(ctx,t,960,460,350,10,color='#ffd0ea',alpha=clamp((lt-1.5)/0.5))

# ===== CLIMAX =====
@shot('gym_return')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.0),(1100,580,1.15)); gym_scene(ctx,t,lt,voss_kw=dict(face=-0.5,pose='point' if TL.speaking('voss',t) else 'hold',flip=True)); ctx.restore()
    if lt<0.4: overlay_tint(ctx,(0.6,1,0.5),1-lt/0.4)
    vignette(ctx,0.5)
@shot('gym_two')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(810,560,1.9),(810,540,2.1))
    sp=TL.speaking('noah',t)
    gym_scene(ctx,t,lt,nk=dict(face=0.5,look=(1,0),pose='down',expr='sad' if sp else 'normal',blush=0.3),
              ek=dict(face=-0.6,look=(-1,0),pose='clasp',expr='normal',blush=0.5),emma_x=990,noah_x=640)
    ctx.restore(); vignette(ctx,0.5)
@shot('gym_confess')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(990,540,2.6),(980,520,2.9))
    gym_scene(ctx,t,lt,nk=dict(face=0.5,look=(1,0),pose='down',expr='wide' if lt>D*0.4 else 'normal',blush=0.6),
              ek=dict(face=-0.6,look=(-1,0),pose='chin',expr='normal',blush=0.9),emma_x=990,noah_x=640)
    ctx.restore(); vignette(ctx,0.55)
    if lt>D*0.5:
        for i in range(4):
            x=990+math.sin(t*2+i)*140; y=400-((t*80+i*70)%260)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,22); setc(ctx,'#ff5aa8',0.85); ctx.fill(); ctx.restore()
@shot('kiss')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#ff8ac8'),(1,'#5a1a6a')])); ctx.paint()
    k=ease(clamp((lt-0.6)/1.4))
    ctx.save(); ctx.translate(lerp(620,760,0),620); ctx.scale(2.6,2.6); draw_head(ctx,CHARS['noah_z'],0,0,0.45,'wide' if k>0.9 else 'normal',0,blink(t),k*0.9,(1,0),0,t,False,None); ctx.restore()
    ctx.save(); ctx.translate(lerp(1420,1040,k),640); ctx.scale(-2.5,2.5); ctx.rotate(-0.12*k)
    draw_head(ctx,CHARS['emma'],0,0,0.45,'happy' if k>0.8 else 'normal',0,1,0.9,(1,0),0,t,False,'pout' if k>0.5 else None,back_only=True)
    draw_head(ctx,CHARS['emma'],0,0,0.45,'happy' if k>0.8 else 'normal',0,1,0.9,(1,0),0,t,False,'pout' if k>0.5 else None); ctx.restore()
    if k>0.95:
        a=max(0.01,clamp((lt-2.0)/0.4))
        ctx.save(); ctx.translate(880,480); ctx.scale(a,a); heart(ctx,0,0,70); setc(ctx,'#ff2a7a'); ctx.fill(); ctx.restore()
        sparkles(ctx,t,880,500,400,16,alpha=a)
        for i in range(10):
            x=960+math.sin(i*1.7+t)*500; y=900-((t*120+i*70)%900)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,26); setc(ctx,'#ffd0ea',0.8*a); ctx.fill(); ctx.restore()
        text(ctx,"*smooch*",1300,300,70,(1,1,1,a),font="Pacifico",bold=False)
    base.PET_BIG.draw(ctx,t,0.6)
@shot('monitor')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#020a06'),(1,'#06140c')])); ctx.paint()
    rrect(ctx,160,140,1600,800,30); fill_stroke(ctx,'#0a1a10',8,'#3a5a4a')
    setc(ctx,'#1a3a24'); ctx.set_line_width(1)
    for i in range(200,1740,60): ctx.move_to(i,180); ctx.line_to(i,900); ctx.stroke()
    for j in range(180,900,60): ctx.move_to(200,j); ctx.line_to(1720,j); ctx.stroke()
    u=clamp(lt/(D-0.4)); bpm=int(lerp(40,185,u**1.2))
    col=(0.4,1,0.4) if bpm<150 else ((1,0.85,0.3) if bpm<180 else (1,0.3,0.5))
    ctx.set_source_rgb(*col); ctx.set_line_width(6)
    period=60/bpm*500; ctx.move_to(200,560)
    for x in range(200,1720,4):
        ph=((x-200)+lt*700)%period
        y=560
        if 0<ph<20: y=560-ph*2
        elif 20<ph<40: y=560-40+ (ph-20)*14
        elif 40<ph<60: y=560+240-(ph-40)*18
        elif 60<ph<80: y=560-120+(ph-60)*6
        ctx.line_to(x,y)
    ctx.stroke()
    text(ctx,f"{bpm}",1500,330,170,(*col,1),font="DejaVu Sans Mono"); text(ctx,"BPM",1500,400,50,(*col,1))
    ctx.save(); ctx.translate(400,300); s=1+0.15*abs(math.sin(lt*bpm/60*math.pi)); ctx.scale(s,s); heart(ctx,0,0,60); ctx.set_source_rgb(*col); ctx.fill(); ctx.restore()
    if bpm>=180: overlay_tint(ctx,(1,0.4,0.6),0.15+0.1*math.sin(t*20)); text(ctx,"180!!",960,850,90,'#ffffff',font="Fredoka Light")
@shot('burst')
def _(ctx,t,lt,D):
    ctx.save(); sh=12*clamp(1-lt/1.5); cam(ctx,960,600,1.15,shake=sh,t=t)
    gym_scene(ctx,t,lt,noah='noah_z' if lt<1.0 else 'noah',nk=dict(face=0.3,pose='reachup',expr='wide',mouth=0),
              ek=dict(face=-0.6,look=(-1,0),pose='cover',expr='wide',mouth=0),net_a=max(0,1-lt/1.5),emma_x=900,noah_x=700,
              voss_kw=dict(face=-0.5,pose='cover',flip=True,expr='wide',mouth=0,lean=-0.15*clamp(lt)))
    ctx.restore()
    for r in range(5):
        rr=(lt*900+r*180)
        setc(ctx,'#c8ff8a',max(0,0.8-rr/1600)); ctx.set_line_width(24); ctx.arc(700*1.15-960*0.15,560,rr,0,6.28); ctx.stroke()
    k=clamp(1-abs(lt-0.9)/0.9)
    ctx.set_source(radgrad(700,520,10,1200,[(0,(0.9,1,0.8,0.95*k)),(1,(0.6,1,0.4,0.2*k))])); ctx.paint()
@shot('human')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(700,540,2.6),(760,560,1.8))
    gym_scene(ctx,t,lt,noah='noah',nk=dict(face=0.3,look=(0.5,0),pose='down',expr='normal',blush=0.9,mouth=0),
              ek=dict(face=-0.6,look=(-1,0),pose='clasp',expr='happy',blush=0.8,mouth=0),team=False,voss=False,emma_x=950,noah_x=700)
    ctx.restore(); sparkles(ctx,t,700,450,400,14,color='#ffffff',alpha=clamp(1-lt/4)); base.PET.draw(ctx,t,0.6)
@shot('human_two')
def _(ctx,t,lt,D):
    sp=TL.speaking('emma',t)
    ctx.save(); camlerp(ctx,lt,D,(830,560,1.9),(830,560,2.0))
    gym_scene(ctx,t,lt,noah='noah',nk=dict(face=0.5,look=(1,0),pose='point' if TL.speaking('noah',t) else 'down',expr='happy' if sp else 'normal',blush=0.9),
              ek=dict(face=-0.6,look=(-1,0),pose='hips' if sp else 'clasp',expr='happy',blush=0.8),team=False,voss=False,emma_x=990,noah_x=680)
    ctx.restore(); base.PET.draw(ctx,t,0.7)
@shot('voss_shock')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1250,540,2.2),(1200,560,1.4))
    w=clamp((lt-3.0)/3.5)
    gym_scene(ctx,t,lt,noah='noah',nk=dict(face=0.5,look=(1,0),pose='reach',expr='happy',blush=0.9,mouth=0),
              ek=dict(face=-0.5,look=(-1,0),pose='reach',expr='happy',blush=0.9,mouth=0),team=False,emma_x=900,noah_x=700,
              voss_kw=dict(face=-0.3 if w==0 else 0.6,pose='hold',flip=w>0,expr='wide' if lt<3 else 'normal',walk=lt if w>0 else None))
    ctx.restore()

# ===== EPILOGUE =====
@shot('epi')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,580,1.15)); bg(ctx,'courtyard')
    setc(ctx,'#ffe8c0',0.25); ctx.paint()
    A(ctx,'noah',820,1060,1.0,t,face=0.4,look=(1,0),pose='down',expr='happy',blush=0.4,mouth=0)
    A(ctx,'emma',1100,1060,0.96,t,face=-0.4,look=(-1,0),pose='clasp',expr='happy',blush=0.5,mouth=0)
    ctx.restore(); base.PET.draw(ctx,t,0.8); fade(ctx,lt,D,0.5,0)
@shot('epi_glow')
def _(ctx,t,lt,D):
    h=D*0.4
    if lt<h:
        ctx.save(); cam(ctx,1100,560,1.3); bg(ctx,'kitchen'); ctx.rectangle(1250,150,420,750); setc(ctx,'#fffbe0'); ctx.fill()
        A(ctx,'noah',1100,1060,1.05,t,face=0.6,pose='hold',expr='happy',mouth=0.3+0.3*math.sin(t*10))
        ctx.restore(); text(ctx,"12:00 AM",300,150,60,'#ffffff',font="DejaVu Sans Mono")
    else:
        l2=lt-h
        ctx.set_source(radgrad(960,540,50,1000,[(0,'#3a2a6a'),(1,'#0a0618')])); ctx.paint()
        k=ease(clamp(l2/1.2))
        hand_close(ctx,lerp(300,800,k),600,1.3,'#2141c4',rot=math.pi); hand_close(ctx,lerp(1620,1120,k),620,1.3,'#ff4fae',rot=0)
        if k>0.9:
            ctx.save(); ctx.translate(960,330); ctx.scale(2.2,2.2); draw_head(ctx,dict(CHARS['noah'],eye='#9aff3a',glow=0.6+0.4*math.sin(t*4)),0,0,0,'happy',0,1,0.8,(0,0),0,t,False,None); ctx.restore()
    vignette(ctx,0.4)
@shot('epi_date')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(960,580,1.2)); bg(ctx,'courtyard')
    ctx.rectangle(0,880,W,200); setc(ctx,'#3aa85a'); ctx.fill()
    for i,x in enumerate((300,1650)):
        ctx.save(); ctx.translate(x,880); rrect(ctx,-60,-160,120,160,60); fill_stroke(ctx,'#9a9aa8',4); text(ctx,"RIP",0,-80,36,'#555'); ctx.restore()
    ellipse(ctx,1350,960,40,12); setc(ctx,'#111'); ctx.fill(); ctx.move_to(1350,960); ctx.line_to(1350,860); setc(ctx,'#fff'); ctx.set_line_width(4); ctx.stroke()
    ctx.move_to(1350,860); ctx.line_to(1400,875); ctx.line_to(1350,890); setc(ctx,'#ff4fae'); ctx.fill()
    A(ctx,'noah',820,1060,1.0,t,face=0.5,pose='reachup' if lt>D*0.6 else 'hold',expr='happy',mouth=0)
    A(ctx,'emma',1080,1060,0.96,t,face=-0.3,pose='clasp',expr='happy',blush=0.4,mouth=0)
    bx=lerp(900,1350,clamp((lt-1)/2)); ctx.arc(bx,960-math.sin(clamp((lt-1)/2)*math.pi)*60,12,0,6.28); fill_stroke(ctx,'#ffffff',3)
    ctx.restore()
    rrect(ctx,1500,60,360,120,14); setc(ctx,'#0a0a1a',0.8); ctx.fill(); text(ctx,"NOAH 18 · EMMA 31",1680,138,34,'#9aff5a')
    caption_card(ctx,"MONSTER MINI GOLF","first date",lt,y=130)
@shot('epi_jake')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(500,600,1.6),(500,600,1.7)); bg(ctx,'lab')
    A(ctx,'jake',500,1040,1.0,t,face=0.2,pose='clasp',expr='worried',sweat=True,mouth=0)
    lab_bench(ctx,960,820,green=True)
    ctx.restore()
    text(ctx,"…",700,300,100,'#333333',font="Fredoka Light")
@shot('outro_q')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.05)); bg(ctx,'courtyard'); overlay_tint(ctx,(0.2,0.6,0.2),0.15)
    A(ctx,'noah_z',560,1060,1.05,t,face=0.4,look=(1,0),pose='zombie',blush=0.5,mouth=0,expr='happy')
    A(ctx,'emma',1360,1060,1.0,t,face=-0.4,look=(-1,0),pose='chin',blush=0.6,mouth=0)
    ctx.restore(); fog(ctx,t,0.25)
    a=ease_out(clamp((lt-0.4)/0.6))
    ctx.save(); ctx.translate(960,330); ctx.scale(lerp(0.7,1,a),lerp(0.7,1,a))
    rrect(ctx,-620,-150,1240,260,40); setc(ctx,'#0a2010',0.85*a); ctx.fill_preserve(); setc(ctx,'#9aff5a',a); ctx.set_line_width(5); ctx.stroke()
    text(ctx,"Would you kiss your crush",0,-50,64,(1,1,1,a),font="Fredoka Light")
    text(ctx,"if he turned into a zombie?",0,40,64,(0.65,1,0.4,a),font="Fredoka Light")
    ctx.restore()
    k=clamp((lt-1.5)/0.4); text(ctx,"COMMENT BELOW",960,560+math.sin(t*4)*6,44,(1,0.9,0.5,k),outline=(0.2,0,0.3,k),olw=8)
    fade(ctx,lt,D,0.4,0)
S['outro_logo']=base.S['outro_logo']
