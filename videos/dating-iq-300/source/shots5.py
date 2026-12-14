import cairo, math, random
from lib import *
from chars import draw_char, CHARS, SKIN, draw_head
import bgs, bgs2, bgs3, bgs4, bgs5
from bgs import bg, desk
import timeline as TL
TL.SPK.update({'L':'lily','M':'mom','G':'grandma','H':'harlan','J':'jake'})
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
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); c=CHARS[key]
    if c['hair'] in ('emma','lily'): draw_head(ctx,c,0,0,face,expr,m,blink(t,hash(who)%5),blush,look,brow,t,False,ms,back_only=True)
    draw_head(ctx,c,0,0,face,expr,m,blink(t,hash(who)%5),blush,look,brow,t,False,ms); ctx.restore()
def hearts(ctx,t,cx,cy,spread=160,n=5,col='#ff5aa8',a=0.85,size=22):
    for i in range(n):
        p=((t*90+i*70)%300); x=cx+math.sin(t*2+i*1.3)*spread; y=cy-p
        ctx.save(); ctx.translate(x,y); heart(ctx,0,0,size); setc(ctx,col,a*(1-p/300)); ctx.fill(); ctx.restore()
# ---------- props ----------
def watch(ctx,x,y,s,hh=10,mm=9,sec=0.0,lid=1.0,glow=0.0,cracked=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    if glow>0: ctx.set_source(radgrad(0,0,40,360,[(0,(0.35,0.85,1,0.5*glow)),(1,(0.35,0.85,1,0))])); ctx.arc(0,0,360,0,6.28); ctx.fill()
    ctx.move_to(0,-150); ctx.curve_to(-40,-260,60,-300,140,-330); ctx.set_line_width(8); setc(ctx,'#c8962a'); ctx.set_dash([10,6]); ctx.stroke(); ctx.set_dash([])
    if lid<1:
        ctx.save(); ctx.translate(-150,0); ctx.scale(max(0.05,1-lid),1); ctx.arc(-150*0+0,0,150,0,6.28); ctx.restore()
    if lid>0.02:
        ctx.save(); ctx.translate(-150-150*lid,0); ctx.scale(lid,1); ctx.arc(0,0,150,0,6.28); fill_stroke(ctx,'#e8b440',8,'#7a5210')
        ctx.arc(0,0,118,0,6.28); setc(ctx,'#c8962a'); ctx.set_line_width(4); ctx.stroke(); text(ctx,"R",0,32,90,'#9a6a14',font="Pacifico",bold=False); ctx.restore()
    rrect(ctx,-22,-182,44,36,8); fill_stroke(ctx,'#e8b440',5,'#7a5210')
    ctx.arc(0,0,150,0,6.28); fill_stroke(ctx,'#e8b440',8,'#7a5210')
    ctx.arc(0,0,124,0,6.28); fill_stroke(ctx,'#fbf3dc',4,'#7a5210')
    for i in range(12):
        a=i/12*6.283-1.5708; r1,r2=(100,116) if i%3 else (92,116)
        ctx.move_to(math.cos(a)*r1,math.sin(a)*r1); ctx.line_to(math.cos(a)*r2,math.sin(a)*r2); ctx.set_line_width(6 if i%3==0 else 3); setc(ctx,'#3a2a14'); ctx.stroke()
    ah=((hh%12)+mm/60)/12*6.283-1.5708; am=mm/60*6.283-1.5708
    for a,l,w in ((ah,58,9),(am,90,6)):
        ctx.move_to(0,0); ctx.line_to(math.cos(a)*l,math.sin(a)*l); ctx.set_line_width(w); ctx.set_line_cap(cairo.LINE_CAP_ROUND); setc(ctx,'#2a1a0a'); ctx.stroke()
    a=sec*6.283-1.5708; ctx.move_to(0,0); ctx.line_to(math.cos(a)*104,math.sin(a)*104); ctx.set_line_width(3); setc(ctx,'#c8203a'); ctx.stroke()
    ctx.arc(0,0,9,0,6.28); setc(ctx,'#2a1a0a'); ctx.fill()
    ctx.arc(0,0,124,3.6,4.6); setc(ctx,'#ffffff',0.45); ctx.set_line_width(10); ctx.stroke()
    if cracked:
        setc(ctx,'#ffffff',0.9); ctx.set_line_width(3)
        for p in (((-20,-10),(40,-60),(90,-70)),((-20,-10),(-80,30),(-110,80)),((-20,-10),(10,60),(0,110))):
            ctx.move_to(*p[0]); [ctx.line_to(*q) for q in p[1:]]; ctx.stroke()
    ctx.restore()
def gear(ctx,x,y,r,rot=0,col='#e8b440',glow=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot)
    if glow: ctx.set_source(radgrad(0,0,r*0.3,r*3,[(0,(0.35,0.85,1,0.6*glow)),(1,(0.35,0.85,1,0))])); ctx.arc(0,0,r*3,0,6.28); ctx.fill()
    n=10
    for i in range(n*2):
        a=i/(n*2)*6.283; rr=r if i%2==0 else r*0.78
        a2=(i+1)/(n*2)*6.283
        if i==0: ctx.move_to(math.cos(a)*rr,math.sin(a)*rr)
        ctx.line_to(math.cos(a)*rr,math.sin(a)*rr); ctx.line_to(math.cos(a2)*rr,math.sin(a2)*rr)
    ctx.close_path(); fill_stroke(ctx,col,max(2,r*0.08),'#7a5210')
    ctx.arc(0,0,r*0.3,0,6.28); setc(ctx,'#5a3a0a'); ctx.fill(); ctx.restore()
def truck(ctx,x,y,s,lights=1.0,blur=0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    if lights>0:
        ctx.move_to(-300,-120); ctx.line_to(-1400,-260); ctx.line_to(-1400,80); ctx.close_path()
        ctx.set_source(lingrad(-300,0,-1400,0,[(0,(1,0.97,0.8,0.6*lights)),(1,(1,0.97,0.8,0))])); ctx.fill()
    rrect(ctx,-300,-430,330,400,30); fill_stroke(ctx,'#c83a2a',6,'#3a0a0a')
    rrect(ctx,-270,-400,200,150,16); setc(ctx,'#5a7aa8'); ctx.fill()
    rrect(ctx,30,-560,900,530,14); fill_stroke(ctx,'#d8d8e0',6,'#3a3a4a')
    text(ctx,"FAST FREIGHT",480,-300,70,'#c83a2a',font="Fredoka Light")
    ctx.rectangle(-320,-60,1260,30); setc(ctx,'#2a2a2a'); ctx.fill()
    for wx in (-180,330,780):
        ctx.arc(wx,-20,62,0,6.28); fill_stroke(ctx,'#1a1a1a',5); ctx.arc(wx,-20,26,0,6.28); setc(ctx,'#9a9aa8'); ctx.fill()
    ctx.arc(-296,-110,24,0,6.28); setc(ctx,'#fff8d8'); ctx.fill()
    if lights>0: ctx.set_source(radgrad(-296,-110,5,180,[(0,(1,1,0.9,0.9*lights)),(1,(1,1,0.9,0))])); ctx.arc(-296,-110,180,0,6.28); ctx.fill()
    if blur>0:
        for k in range(10): ctx.rectangle(-300+k*130,-560+k*50,900,6); setc(ctx,'#ffffff',0.25*blur); ctx.fill()
    ctx.restore()
def headlights(ctx,k):
    ctx.set_source(radgrad(W+100,620,50,lerp(400,1600,k),[(0,(1,0.98,0.85,0.9*k)),(1,(1,0.98,0.85,0))])); ctx.paint()
def scarf(c,hl,hr):
    h=hr or hl
    if not h: return
    x,y=h; c.move_to(x-10,y-10); c.curve_to(x+30,y+40,x-20,y+90,x+20,y+150); c.set_line_width(26); setc(c,'#d8203a'); c.stroke()
    for k in range(4): c.move_to(x+8+k*7-12,y+150); c.line_to(x+8+k*7-12,y+175); c.set_line_width(4); c.stroke()
def watch_hand(c,hl,hr):
    h=hr or hl
    if h: watch(c,h[0],h[1]-10,0.22,10,9,0,lid=0.0,glow=0.6)
def phone_hand(c,hl,hr):
    h=hr or hl
    if h: c.save(); c.translate(h[0]-10,h[1]-50); rrect(c,-30,-55,60,110,10); fill_stroke(c,'#1a1a24',3); rrect(c,-24,-46,48,92,6); setc(c,'#8ad0ff'); c.fill(); c.restore()
def cat(ctx,x,y,s=1,leap=0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.rotate(-0.4*leap)
    ellipse(ctx,0,-50,90,48); fill_stroke(ctx,'#ff9a3a',5)
    ctx.arc(-90,-90,44,0,6.28); fill_stroke(ctx,'#ff9a3a',5)
    for k in (-1,1): ctx.move_to(-90+k*34,-118); ctx.line_to(-90+k*22,-150); ctx.line_to(-90+k*6,-126); fill_stroke(ctx,'#ff9a3a',4)
    ctx.arc(-104,-92,6,0,6.28); ctx.arc(-76,-92,6,0,6.28); setc(ctx,OL); ctx.fill()
    ctx.move_to(85,-60); ctx.curve_to(160,-80,150,-170,120,-180); ctx.set_line_width(16); setc(ctx,'#ff9a3a'); ctx.stroke()
    for lx in (-50,-10,30,60): ctx.rectangle(lx,-20,18,24 if leap<0.3 else 10); fill_stroke(ctx,'#ff9a3a',3)
    ctx.restore()
def door_bucket(ctx,x,y,tip=0.0,show_bucket=True):
    rrect(ctx,x-150,y-520,300,520,6); fill_stroke(ctx,'#8a5a3a',6,'#3a2010'); ctx.rectangle(x-110,y-460,220,180); setc(ctx,'#b8dcff',0.7); ctx.fill()
    ctx.arc(x+110,y-250,12,0,6.28); setc(ctx,'#d8c070'); ctx.fill()
    if show_bucket:
        ctx.save(); ctx.translate(x-60,y-530); ctx.rotate(tip*2.2)
        ctx.move_to(-50,-80); ctx.line_to(50,-80); ctx.line_to(40,0); ctx.line_to(-40,0); ctx.close_path(); fill_stroke(ctx,'#4a8ad8',5)
        ctx.restore()
def splash_fx(ctx,x,y,k,seed=2):
    R=random.Random(seed)
    for i in range(26):
        a=R.uniform(3.4,6.0); d=k*R.uniform(80,320)
        ctx.arc(x+math.cos(a)*d,y+math.sin(a)*d*0.6+k*k*200,R.uniform(8,20)*(1-k*0.5),0,6.28); setc(ctx,'#7ac8ff',0.85*(1-k)); ctx.fill()
# ---------- vision fx ----------
def vision(ctx,t,lt,k=1.0,hud=True):
    overlay_tint(ctx,(0.05,0.35,0.85),0.32*k)
    setc(ctx,'#bff0ff',0.07*k)
    for y in range(int((t*60)%8),H,8): ctx.rectangle(0,y,W,2); ctx.fill()
    ctx.set_source(radgrad(W/2,H/2,H*0.35,H*0.95,[(0,(0.2,0.8,1,0)),(1,(0.2,0.8,1,0.55*k))])); ctx.paint()
    if lt<0.7:
        for r in range(3):
            rr=(lt*1600+r*260); setc(ctx,'#bff6ff',max(0,0.7-rr/1800)*k); ctx.set_line_width(14); ctx.arc(W/2,H/2,rr,0,6.28); ctx.stroke()
    if hud:
        text(ctx,"+10:00",120,90,54,(0.75,0.95,1,0.9*k),font="DejaVu Sans Mono",align='left')
        ctx.arc(80,72,22,0,6.28); setc(ctx,'#bff0ff',0.9*k); ctx.set_line_width(4); ctx.stroke()
        a=t*4; ctx.move_to(80,72); ctx.line_to(80+math.cos(a)*16,72+math.sin(a)*16); ctx.stroke()
def flash(ctx,lt,at,dur=0.25,col=(1,1,1)):
    d=lt-at
    if 0<=d<dur: overlay_tint(ctx,col,1-d/dur)
def clock_card(ctx,txt,lt,x=1700,y=110,col='#ff4a5a'):
    a=clamp(lt/0.3); rrect(ctx,x-190,y-60,380,110,18); setc(ctx,'#0a0a14',0.85*a); ctx.fill()
    text(ctx,txt,x,y+30,72,(*hexc(col)[:3],a),font="DejaVu Sans Mono")
def night(ctx,k=0.35): overlay_tint(ctx,(0.03,0.04,0.18),k)

# ===== HOOK =====
def crossing(ctx,t,noah_x,noah_kw=None,emma=None,cz=(960,620,1.0)):
    ctx.save(); cam(ctx,*cz); bg(ctx,'street_night')
    A(ctx,'noah',noah_x,930,0.85,t,**(noah_kw or dict(face=0.1,walk=t*0.8,pose='hold',expr='happy',mouth=0,hand_obj=scarf)))
    if emma: A(ctx,'emma',*emma[0],t,**emma[1])
    ctx.restore()
@shot('hook_crosswalk')
def _(ctx,t,lt,D):
    u=lt/D; frz=u>0.86
    nx=lerp(820,960,clamp(u/0.86))
    cz=(960,620,lerp(1.0,1.35,ease(clamp(u/0.86))))
    crossing(ctx,t,nx,dict(face=0.1 if not frz else 0.7,walk=None if frz else lt*0.8,pose='hold',expr='wide' if u>0.75 else 'happy',mouth=0,hand_obj=scarf),cz=cz)
    k=clamp((u-0.35)/0.5); headlights(ctx,k)
    vision(ctx,t,lt)
    clock_card(ctx,"10:09 PM",lt-0.3,col='#7fe8ff')
    if frz: overlay_tint(ctx,(1,1,1),0.6*clamp(1-(u-0.86)/0.1)); text(ctx,"HONK!",1500,330,130,'#ffffff',font="Fredoka Light",outline=(0.1,0.2,0.5,1),olw=16)
@shot('hook_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,520,2.6),(900,500,2.9)); bg(ctx,'street_night')
    A(ctx,'emma_glow',900,1060,1.0,t,face=0.1,look=(0.3,0),pose='hold',expr='wide',mouth=0,hand_obj=watch_hand,sweat=True); ctx.restore()
    night(ctx,0.2); vignette(ctx,0.6)
@shot('hook_watch')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1000,[(0,'#1a2440'),(1,'#05060f')])); ctx.paint()
    s=lerp(1.6,2.0,ease(lt/D)); watch(ctx,1010,580,s,9,59,(lt*1.0)%1,lid=0.0,glow=0.5+0.2*math.sin(t*6))
    clock_card(ctx,"9:59 PM",lt,col='#ff4a5a')
    vignette(ctx,0.7)
@shot('hook_run')
def _(ctx,t,lt,D):
    off=lt*900
    ctx.save(); cam(ctx,960,600,1.2); tiled(ctx,'street_night',off)
    A(ctx,'emma',820,1070,1.0,t,face=0.85,run=lt*3.6,lean=0.25,expr='determined')
    ctx.restore(); night(ctx,0.15); speed_lines(ctx,960,540,t,30,'#ffffff',0.3)
    if lt>D-0.4: overlay_tint(ctx,(0.6,0.9,1),(lt-(D-0.4))/0.4)
@shot('title')
def _(ctx,t,lt,D):
    z=lerp(1.08,1.0,ease(lt/D))
    ctx.save(); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-W/2,-1067/2); ctx.set_source_surface(BANNER,0,0); ctx.paint(); ctx.restore()
    setc(ctx,'#06102a',0.62); ctx.paint()
    watch(ctx,960,560,2.6,10,9,(lt*0.5)%1,lid=0.0,glow=0.4)
    setc(ctx,'#06102a',0.45); ctx.paint()
    a1=ease_out(clamp((lt-0.3)/0.6)); a2=ease_out(clamp((lt-1.0)/0.6))
    for (s_,y,a,col,sz) in (("WHAT IF I COULD SEE",460,a1,'#ffffff',110),("10 MINUTES INTO THE FUTURE?",610,a2,'#7fe8ff',104)):
        if a<=0: continue
        ctx.save(); ctx.translate(W/2,y); sc=lerp(1.4,1,a); ctx.scale(sc,sc)
        text(ctx,s_,0,0,sz,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.03,0.06,0.2,a),olw=18); ctx.restore()
    if lt<0.5: overlay_tint(ctx,(0.6,0.9,1),1-lt/0.5)
    fade(ctx,lt,D,0,0.4)
# ===== MORNING =====
@shot('package')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(1200,620,1.5)); bg(ctx,'room'); setc(ctx,'#ffe8c0',0.15); ctx.paint()
    A(ctx,'emma',1200,1080,1.0,t,sit=True,face=0,look=(0,0.6),pose='hold',expr='happy' if u<0.5 else 'normal',mouth=0)
    bx,by=1200,880; open_=clamp((u-0.35)/0.2)
    rrect(ctx,bx-120,by-80,240,120,8); fill_stroke(ctx,'#c8945a',5); ctx.rectangle(bx-12,by-80,24,120); setc(ctx,'#ff4fae'); ctx.fill()
    if open_<1:
        ctx.save(); ctx.translate(bx-120,by-80); ctx.rotate(-1.5*open_); rrect(ctx,0,-20,240,24,6); fill_stroke(ctx,'#d8a46a',4); ctx.restore()
    ctx.restore()
    caption_card(ctx,"THAT MORNING","7:02 AM",lt,y=130); fade(ctx,lt,D,0.3,0)
@shot('note')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f0e4cc'),(1,'#d8c8a8')])); ctx.paint()
    watch(ctx,1500,640,1.0,10,0,0,lid=1.0)
    ctx.save(); ctx.translate(720,520); ctx.rotate(-0.04)
    rrect(ctx,-480,-330,960,660,6); fill_stroke(ctx,'#fffaf0',4,'#b8a888')
    L=["For my Emma,","This watch runs ten minutes fast.","Never let it run your life.","Love, Grandma Rose"]
    for i,s_ in enumerate(L):
        k=clamp((lt-0.3-i*D*0.2)/(D*0.18)); n=int(len(s_)*k)
        text(ctx,s_[:n],-420,-180+i*120,52 if i else 60,'#3a2a5a',font="Pacifico",bold=False,align='left')
    ctx.restore(); vignette(ctx,0.35)
@shot('wind')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a2a20'),(1,'#120a06')])); ctx.paint()
    watch(ctx,960,560,2.1,7,2,(lt*2)%1,lid=0.0,glow=clamp((u-0.55)/0.2))
    hand_close(ctx,960+ math.sin(lt*14)*6*(u<0.55),340,0.9,'#ff4fae',rot=-1.57)
    if u<0.55: text(ctx,"click... click...",1450,850,48,(1,0.9,0.7,0.8),font="Pacifico",bold=False)
    if u>0.55: vision(ctx,t,lt-D*0.55,k=clamp((u-0.55)/0.15),hud=False)
def kitchen(ctx,t,mk,ek,cat_x=1450,cat_leap=0,juice=0.0):
    bg(ctx,'kitchen'); setc(ctx,'#ffe8c0',0.12); ctx.paint()
    ctx.rectangle(200,820,1500,40); fill_stroke(ctx,'#e8d8c0',4)
    A(ctx,'mom',700,1060,0.98,t,**mk)
    A(ctx,'emma',1250,1060,0.96,t,**ek)
    cat(ctx,cat_x,820-cat_leap*120,0.8,cat_leap)
    if juice>0:
        ctx.save(); ctx.translate(780,820+juice*180); ctx.rotate(juice*2); rrect(ctx,-30,-80,60,100,6); fill_stroke(ctx,'#ffb030',4); ctx.restore()
        splash_fx(ctx,800,1000,clamp(juice*1.2-0.2))
@shot('vision1')
def _(ctx,t,lt,D):
    u=lt/D; ph=min(2,int(u*3))
    if ph==0:
        ctx.save(); cam(ctx,760,640,1.6); kitchen(ctx,t,dict(face=0.3,pose='hold',expr='wide',mouth=0.6),dict(face=-0.4,pose='down',mouth=0),juice=clamp((u-0.1)/0.2)); ctx.restore()
    elif ph==1:
        ctx.save(); cam(ctx,1400,700,1.6); kitchen(ctx,t,dict(face=0.3,pose='cover',mouth=0),dict(face=-0.4,pose='down',mouth=0),cat_leap=clamp((u-0.36)/0.2),juice=1); ctx.restore()
    else:
        ctx.save(); cam(ctx,1250,560,2.0); kitchen(ctx,t,dict(face=0.3,pose='cover',mouth=0),dict(face=-0.1,pose='hold',expr='wide',mouth=0,hand_obj=watch_hand),juice=1); ctx.restore()
    vision(ctx,t,lt)
@shot('juice_real')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,lerp(900,960,u),600,1.15,shake=6 if 0.15<u<0.25 else 0,t=t)
    kitchen(ctx,t,dict(face=0.3,pose='hold' if u<0.12 else 'cover',expr='wide' if u>0.12 else 'normal'),dict(face=-0.4,look=(-1,0),pose='hold',expr='wide',mouth=0,hand_obj=watch_hand),cat_leap=clamp((u-0.4)/0.2),juice=clamp((u-0.05)/0.2))
    ctx.restore()
    clock_card(ctx,"7:12 AM",lt,col='#ffd04a')
@shot('realize')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a3a6a'),(1,'#0a0a1a')])); ctx.paint()
    head(ctx,'emma',820,600,lerp(1.8,2.1,ease(lt/D)),t,face=0,expr='wide' if lt<D*0.5 else 'determined')
    watch(ctx,1450,560,1.0,7,12,(lt)%1,lid=0.0,glow=0.6)
    sparkles(ctx,t,1450,560,260,8,color='#bff0ff',alpha=1)
# ===== SCHOOL =====
@shot('school_hall')
def _(ctx,t,lt,D):
    x=lerp(400,1100,lt/D)
    ctx.save(); camlerp(ctx,lt,D,(900,560,1.05),(1050,580,1.2)); bg(ctx,'hallway')
    A(ctx,'lily',1550,1060,0.9,t,face=-0.5,pose='wave',expr='happy',mouth=0)
    A(ctx,'emma',x,1060,0.96,t,face=0.6,walk=lt,pose='hold',expr='determined',mouth=0,hand_obj=watch_hand)
    ctx.restore(); caption_card(ctx,"MAPLE RIDGE HIGH","8:10 AM",lt,y=130); fade(ctx,lt,D,0.3,0)
@shot('quiz_vision')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1350,500,1.6),(1300,480,1.8))
    base.class_scene(ctx,t,teacher_kw=dict(pose='point',face=-0.5,flip=True,mouth=0.5+0.4*math.sin(t*9)))
    ctx.restore(); text(ctx,"Capital of Australia?",1000,170,64,'#ffffff',font="Pacifico",bold=False,outline=(0.05,0.2,0.4,1),olw=8)
    vision(ctx,t,lt)
@shot('quiz_real')
def _(ctx,t,lt,D):
    c=(1430,520,1.9) if SP('harlan',t) else (1010,620,1.9)
    ctx.save(); cam(ctx,*c)
    base.class_scene(ctx,t,teacher_kw=dict(pose='point',face=-0.5,flip=True,expr='wide' if lt>D*0.55 else 'normal'),emma_kw=dict(face=-0.1,pose='reachup' if SP('emma',t) else 'write',expr='happy',look=(0,0)))
    ctx.restore()
@shot('bucket')
def _(ctx,t,lt,D):
    u=lt/D; tip=clamp((u-0.45)/0.12)
    ctx.save(); cam(ctx,960,580,1.3,shake=6 if 0.55<u<0.65 else 0,t=t); bg(ctx,'hallway')
    door_bucket(ctx,960,1060,tip)
    ex=lerp(500,700,clamp(u/0.25))
    A(ctx,'emma',ex,1060,0.96,t,face=0.5,look=(1,-0.5),pose='hold' if u<0.3 else 'hips',walk=lt if u<0.25 else None,expr='happy',mouth=0,hand_obj=watch_hand if u<0.3 else None)
    jx=lerp(1500,960,clamp((u-0.25)/0.2))
    A(ctx,'jake',jx,1060,1.0,t,face=-0.6,look=(-1,-0.3) if u<0.45 else (0,-0.6),walk=lt if u<0.45 else None,pose='down' if u<0.55 else 'reachup',expr='happy' if u<0.5 else 'wide')
    if u>0.55: splash_fx(ctx,960,620,clamp((u-0.55)/0.35)); 
    if u>0.6:
        ctx.rectangle(860,560,200,80); setc(ctx,'#4a8ad8'); ctx.fill()
    ctx.restore()
    if 0.55<u<0.8: text(ctx,"SPLASH!",1350,250,110,'#bff0ff',font="Fredoka Light",outline=(0.05,0.2,0.5,1),olw=14)
@shot('lily_ninja')
def _(ctx,t,lt,D):
    c=(820,560,1.9) if SP('lily',t) else (1120,560,1.9)
    ctx.save(); cam(ctx,*c); bg(ctx,'hallway')
    A(ctx,'lily',780,1060,0.92,t,face=0.4,look=(1,0),pose='point',expr='happy')
    A(ctx,'emma',1130,1060,0.96,t,face=-0.4,look=(-1,0),pose='hips',expr='happy',hand_obj=watch_hand)
    ctx.restore()
def rps_sym(ctx,x,y,s,kind,col):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.arc(0,0,90,0,6.28); setc(ctx,'#ffffff',0.95); ctx.fill_preserve(); setc(ctx,col); ctx.set_line_width(8); ctx.stroke()
    if kind==0: ellipse(ctx,0,0,48,40); fill_stroke(ctx,'#9a9aa8',5)
    elif kind==1: rrect(ctx,-40,-52,80,104,6); fill_stroke(ctx,'#fffaf0',5); [ (ctx.move_to(-28,-30+i*20),ctx.line_to(28,-30+i*20),ctx.stroke()) for i in range(4)]
    else:
        setc(ctx,'#5a5a6a'); ctx.set_line_width(8); ctx.move_to(-40,-40); ctx.line_to(30,30); ctx.stroke(); ctx.move_to(40,-40); ctx.line_to(-30,30); ctx.stroke()
        ctx.arc(-34,38,14,0,6.28); ctx.arc(34,38,14,0,6.28); setc(ctx,'#e8403a'); ctx.fill()
    ctx.restore()
@shot('rps')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,600,1.25); bg(ctx,'cafeteria'); setc(ctx,'#ffffff',0.1); ctx.paint()
    A(ctx,'noah',700,1080,1.0,t,sit=True,face=0.5,look=(1,0),pose='point',expr='determined' if lt<D*0.5 else 'wide',mouth=0)
    A(ctx,'emma',1220,1080,0.96,t,sit=True,face=-0.5,look=(-1,0),pose='point',expr='happy',mouth=0)
    ctx.rectangle(400,880,1120,34); fill_stroke(ctx,'#e8a86a',4); ctx.restore()
    rnd=int(lt*2.2); R=random.Random(rnd); nk=R.randint(0,2); ek=(nk+1)%3 if True else 0
    b=1+0.15*max(0,1-((lt*2.2)%1)*4)
    rps_sym(ctx,700,330,b,nk,'#2141c4'); rps_sym(ctx,1220,330,b,[1,2,0][nk],'#ff4fae')
    sc=min(12,rnd+1)
    rrect(ctx,770,150,380,84,20); setc(ctx,'#1a0e2a',0.85); ctx.fill(); text(ctx,f"EMMA {sc} : 0 NOAH",960,206,44,'#ffffff',font="Fredoka Light")
@shot('rps_two')
def _(ctx,t,lt,D):
    sp=SP('noah',t)
    ctx.save(); cam(ctx,780 if sp else 1140,560,2.0); bg(ctx,'cafeteria'); setc(ctx,'#ffffff',0.1); ctx.paint()
    A(ctx,'noah',700,1080,1.0,t,sit=True,face=0.5,look=(1,0),pose='shrug' if sp else 'cover',expr='normal')
    A(ctx,'emma',1220,1080,0.96,t,sit=True,face=-0.5,look=(-1,0),pose='chin',expr='happy',blush=0.3)
    ctx.rectangle(400,880,1120,34); fill_stroke(ctx,'#e8a86a',4); ctx.restore()
# ===== CAFE =====
def cafe_scene(ctx,t,nk,ek,phone1=False):
    bg(ctx,'cafe')
    A(ctx,'noah',720,1060,1.0,t,sit=True,**nk)
    A(ctx,'emma',1200,1060,0.96,t,sit=True,**ek)
    ellipse(ctx,960,880,330,46); fill_stroke(ctx,'#c8884a',5); ctx.rectangle(940,900,40,180); setc(ctx,'#5a3a1a'); ctx.fill()
    for x,col in ((860,'#ff9ad0'),(1060,'#ffffff')):
        rrect(ctx,x-34,800,68,70,10); fill_stroke(ctx,col,4); ellipse(ctx,x,804,30,8); setc(ctx,'#8a4a2a'); ctx.fill()
    if phone1: rrect(ctx,940,858,60,26,6); fill_stroke(ctx,'#1a1a24',3)
@shot('cafe_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.0),(960,580,1.15))
    cafe_scene(ctx,t,dict(face=0.5,look=(1,0),pose='chin',expr='happy',mouth=0),dict(face=-0.5,look=(-1,0),pose='chin',expr='happy',mouth=0))
    ctx.restore(); caption_card(ctx,"MOONBEAN CAFE","3:40 PM",lt,y=130); fade(ctx,lt,D,0.3,0)
@shot('cafe_vision')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.4:
        ctx.save(); cam(ctx,1200,700,2.2); cafe_scene(ctx,t,dict(face=0.5,pose='chin',mouth=0),dict(face=0,look=(0,0.7),pose='hold',expr='happy',mouth=0,hand_obj=watch_hand)); ctx.restore()
    else:
        ctx.save(); camlerp(ctx,lt-D*0.4,D*0.6,(760,560,2.0),(740,520,2.4)); cafe_scene(ctx,t,dict(face=0.5,look=(1,0),pose='clasp',expr='normal',blush=0.6,mouth=0),dict(face=-0.5,pose='chin',mouth=0)); ctx.restore()
        vision(ctx,t,lt-D*0.4)
@shot('cafe_vision2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(740,500,2.5),(740,490,2.8)); cafe_scene(ctx,t,dict(face=0.5,look=(1,0),pose='clasp',expr='normal',blush=0.9),dict(face=-0.5,pose='chin',mouth=0)); ctx.restore()
    vision(ctx,t,lt+1); hearts(ctx,t,740,420,120,4,col='#bff0ff')
@shot('emma_panic')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#5a2040'),(1,'#120612')])); ctx.paint()
    z=lerp(1.9,2.3,ease(lt/D))+0.03*math.sin(t*8)
    head(ctx,'emma',960,600,z,t,face=0,expr='wide',blush=lerp(0.4,1,lt/D),mouth=0)
    for i in range(3): text(ctx,"ba-dum",[400,1500,1450][i],[300,380,820][i],50,(1,0.6,0.8,0.5+0.5*math.sin(t*9+i)),font="Pacifico",bold=False)
    speed_lines(ctx,960,560,t,26,'#ffb0d8',0.2,rin=500)
@shot('cafe_real')
def _(ctx,t,lt,D):
    leave=SP('emma',t) or lt>D*0.75
    ex=1200 if not leave else lerp(1200,2300,clamp((lt-D*0.62)/(D*0.35)))
    c=(760,540,2.0) if SP('noah',t) else ((1200,560,1.6) if SP('emma',t) else (960,560,1.2))
    ctx.save(); cam(ctx,*c)
    bg(ctx,'cafe')
    A(ctx,'noah',720,1060,1.0,t,sit=True,face=0.5,look=(1,0),pose='clasp' if not leave else 'reach',expr='normal' if not leave else 'wide',blush=0.8)
    if not leave: A(ctx,'emma',1200,1060,0.96,t,sit=True,face=-0.5,look=(-1,0),pose='cover',expr='wide',blush=0.9)
    else: A(ctx,'emma',ex,1060,0.96,t,face=0.8,run=lt*3,lean=0.2,pose='cover',expr='wide',blush=0.9)
    ellipse(ctx,960,880,330,46); fill_stroke(ctx,'#c8884a',5); ctx.rectangle(940,900,40,180); setc(ctx,'#5a3a1a'); ctx.fill()
    ctx.restore()
@shot('scarf')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.6:
        ctx.save(); camlerp(ctx,lt,D*0.6,(960,700,1.6),(800,620,1.9)); bg(ctx,'cafe')
        A(ctx,'noah',720,1060,1.0,t,sit=True,face=0.4,look=(1,0.4),pose='hold' if u>0.3 else 'down',expr='sad',mouth=0,hand_obj=scarf if u>0.3 else None)
        if u<=0.3: ctx.move_to(1150,860); ctx.curve_to(1200,820,1250,900,1300,860); ctx.set_line_width(26); setc(ctx,'#d8203a'); ctx.stroke()
        ellipse(ctx,960,880,330,46); fill_stroke(ctx,'#c8884a',5); ctx.restore()
    else:
        ctx.set_source(lingrad(0,0,0,H,[(0,'#3a2a24'),(1,'#1a1210')])); ctx.paint()
        def cont(c):
            c.set_source(lingrad(0,-385,0,385,[(0,'#1a1a2a'),(1,'#2a1a3a')])); c.paint()
            on=int(t*3)%2
            rrect(c,-90,-60,160,90,10); setc(c,'#ffffff'); c.set_line_width(6); c.stroke(); c.rectangle(70,-30,14,30); c.fill()
            if on: c.rectangle(-80,-50,14,70); setc(c,'#ff3a3a'); c.fill()
            text(c,"1%",0,120,80,'#ff3a3a',font="DejaVu Sans Mono")
        phone(ctx,960,560,0.95,cont)
@shot('night_room')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(1150,600,1.35)); bg(ctx,'room'); night(ctx,0.5)
    ctx.set_source(radgrad(1600,820,20,520,[(0,(1,0.85,0.5,0.45)),(1,(1,0.85,0.5,0))])); ctx.paint()
    A(ctx,'emma',1150,1080,1.0,t,sit=True,face=0.1,look=(0.2,0.6),pose='hold',expr='worried',mouth=0,hand_obj=watch_hand)
    ctx.restore(); clock_card(ctx,"9:52 PM",lt,col='#ff4a5a')
    if lt>D*0.55: watch(ctx,420,560,0.9,10,9,0,lid=0.0,glow=0.3); text(ctx,"10:09",420,800,50,'#ffd04a',font="DejaVu Sans Mono")
@shot('wind2')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a2440'),(1,'#05060f')])); ctx.paint()
    watch(ctx,960,560,2.2,10,9,0,lid=0.0,glow=clamp(lt/D))
    hand_close(ctx,960+math.sin(lt*14)*6,330,0.9,'#ff4fae',rot=-1.57)
    if lt>D*0.6: vision(ctx,t,lt-D*0.6,hud=False)
@shot('vision_truck')
def _(ctx,t,lt,D):
    u=lt/D; frz=u>0.8
    nx=lerp(840,960,clamp(u/0.8))
    crossing(ctx,t,nx,dict(face=0.1 if not frz else 0.7,walk=None if frz else lt*0.8,pose='hold',expr='happy' if not frz else 'wide',mouth=0,hand_obj=scarf),cz=(960,640,lerp(1.15,1.5,ease(u))))
    ctx.save(); cam(ctx,960,640,lerp(1.15,1.5,ease(u)))
    truck(ctx,lerp(2600,1300,clamp((u-0.2)/0.6)**1.6),960,0.8)
    ctx.restore()
    vision(ctx,t,lt); flash(ctx,lt,D*0.8,0.3)
    if frz: text(ctx,"HONK!",1450,300,130,'#ffffff',font="Fredoka Light",outline=(0.1,0.2,0.5,1),olw=16)
@shot('call')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,520,2.2),(1100,500,2.5)); bg(ctx,'room'); night(ctx,0.45)
    A(ctx,'emma',1100,1080,1.0,t,face=0.1,pose='phone',expr='wide',sweat=True,hand_obj=phone_hand)
    ctx.restore(); vignette(ctx,0.5)
@shot('voicemail')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#14142a'),(1,'#241430')])); ctx.paint()
    def cont(c):
        c.set_source(lingrad(0,-385,0,385,[(0,'#1e2a4a'),(1,'#2a1e4a')])); c.paint()
        text(c,"Noah",0,-250,54,'#ffffff',font="Fredoka Light"); text(c,"voicemail",0,-195,32,(0.7,0.8,1,1))
        c.arc(0,-20,90,0,6.28); setc(c,'#ff9a5a'); c.fill(); c.save(); c.translate(0,-10); c.scale(0.55,0.55); draw_head(c,CHARS['noah'],0,0,0,'happy',0,1,0,(0,0),0,t,False,None); c.restore()
        for i in range(24):
            hgt=10+abs(math.sin(t*12+i*0.7))*50*(1 if SP('noah',t) else 0.1)
            c.rectangle(-180+i*15,200-hgt/2,9,hgt); setc(c,'#7fe8ff'); c.fill()
        rrect(c,-60,280,120,60,30); setc(c,'#ff3a4a'); c.fill()
    phone(ctx,960,560,1.0,cont,rot=math.sin(t*1.3)*0.02)
@shot('clock_959')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a0a14'),(1,'#050206')])); ctx.paint()
    s=lerp(1.0,1.15,ease(lt/D))
    ctx.save(); ctx.translate(960,540); ctx.scale(s,s)
    rrect(ctx,-520,-200,1040,400,40); fill_stroke(ctx,'#14141c',8,'#3a3a4a')
    text(ctx,"9:59",0,110,300,'#ff2a3a',font="DejaVu Sans Mono"); text(ctx,"PM",400,-110,60,'#ff2a3a',font="DejaVu Sans Mono")
    ctx.set_source(radgrad(0,0,50,600,[(0,(1,0.1,0.2,0.15+0.1*math.sin(t*6))),(1,(1,0.1,0.2,0))])); ctx.paint()
    ctx.restore()
# ===== CHASE =====
def run_scene(ctx,t,lt,bgname,off_speed=900,c=(960,600,1.2),ex=820,kw=None):
    ctx.save(); cam(ctx,*c); tiled(ctx,bgname,lt*off_speed)
    A(ctx,'emma',ex,1070,1.0,t,**(kw or dict(face=0.85,run=lt*3.6,lean=0.25,expr='determined',mouth=0)))
    ctx.restore()
@shot('run_street')
def _(ctx,t,lt,D):
    run_scene(ctx,t,lt,'street_night',1100,(900,600,lerp(1.4,1.15,ease(lt/D)))); night(ctx,0.12); speed_lines(ctx,960,540,t,30,'#ffffff',0.3)
@shot('run_check')
def _(ctx,t,lt,D):
    u=lt/D; ph=int(u*4)
    if ph%2==0:
        run_scene(ctx,t,lt,'street_night',900 if ph==0 else 0,(900,560,1.6),kw=dict(face=0.6 if ph else 0.85,run=lt*3.6 if ph==0 else None,lean=0.2 if ph==0 else 0,pose='hold',expr='worried',mouth=0,hand_obj=watch_hand,sweat=True))
        night(ctx,0.12)
    else:
        crossing(ctx,t,920+ph*15,cz=(960,640,1.2+ph*0.12))
        ctx.save(); cam(ctx,960,640,1.2+ph*0.12); truck(ctx,1700-ph*80,960,0.8); ctx.restore()
        vision(ctx,t,(u-ph/4)*D)
@shot('note_back')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(780,560,1.4),(780,520,1.9)); bg(ctx,'street_night')
    def note(c,hl,hr):
        if hl and hr: mx=(hl[0]+hr[0])/2; my=(hl[1]+hr[1])/2; c.save(); c.translate(mx,my-60); c.rotate(-0.05); c.rectangle(-70,-50,140,100); setc(c,'#fffaf0'); c.fill(); c.restore()
    A(ctx,'emma',800,1060,1.0,t,face=0.1,look=(0,0.6),pose='hold',expr='worried' if lt<D*0.6 else 'wide',mouth=0,hand_obj=note)
    ctx.restore()
@shot('note_back2')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a2a'),(1,'#0a0a14')])); ctx.paint()
    ctx.set_source(radgrad(960,500,50,800,[(0,(1,0.92,0.7,0.35)),(1,(1,0.92,0.7,0))])); ctx.paint()
    ctx.save(); ctx.translate(960,540); ctx.rotate(0.03)
    rrect(ctx,-560,-320,1120,640,6); fill_stroke(ctx,'#fffaf0',4,'#b8a888')
    L=["P.S.","What you keep watching,","you can't change.","Stop watching, sweetheart.","And start running."]
    for i,s_ in enumerate(L):
        k=clamp((lt-0.2-i*D*0.17)/(D*0.15)); n=int(len(s_)*k)
        text(ctx,s_[:n],-480,-200+i*105,54,'#c8203a' if i==4 else '#3a2a5a',font="Pacifico",bold=False,align='left')
    ctx.restore(); vignette(ctx,0.5)
@shot('close_watch')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.55:
        ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a2440'),(1,'#05060f')])); ctx.paint()
        lid=ease(clamp((u-0.2)/0.25))
        watch(ctx,1000,560,1.8,10,4,(lt)%1,lid=1-lid if False else lid,glow=0.5*(1-lid))
        if 0.44<u<0.5: text(ctx,"SNAP.",1500,300,90,'#ffffff',font="Fredoka Light")
    else:
        ctx.save(); camlerp(ctx,lt-D*0.55,D*0.45,(960,480,2.6),(960,500,2.2)); bg(ctx,'street_night')
        A(ctx,'emma',960,1060,1.0,t,face=0,look=(0,0),pose='hold',expr='determined',mouth=0); ctx.restore(); night(ctx,0.15)
@shot('run_park')
def _(ctx,t,lt,D):
    u=lt/D; ph=min(3,int(u*4))
    if ph<2:
        run_scene(ctx,t,lt,'park_night',1300,(900,600,1.15),kw=dict(face=0.85,run=lt*4,lean=0.3,expr='determined',mouth=0)); night(ctx,0.1)
        if ph==1:
            fy=lerp(0,-140,math.sin(clamp((u-0.3)/0.15)*math.pi))
    else:
        run_scene(ctx,t,lt,'street_night',1400,(900,600,1.25),kw=dict(face=0.85,run=lt*4.4,lean=0.32,expr='determined',mouth=0)); night(ctx,0.1)
    speed_lines(ctx,960,540,t,40,'#ffffff',0.35)
    clock_card(ctx,["10:06","10:07","10:08","10:08"][ph],(u*4-ph)*D/4+0.3,col='#ff4a5a')
@shot('climax_cross')
def _(ctx,t,lt,D):
    u=lt/D
    crossing(ctx,t,lerp(880,960,u),cz=(960,640,lerp(1.2,1.4,u)))
    headlights(ctx,clamp(u*1.2)); clock_card(ctx,"10:09 PM",lt,col='#ff4a5a')
@shot('pull')
def _(ctx,t,lt,D):
    u=lt/D; g=ease_out(clamp((u-0.15)/0.3))
    ctx.save(); cam(ctx,900,640,1.15,shake=18*clamp(1-abs(u-0.5)*4),t=t); bg(ctx,'street_night')
    nx=lerp(960,620,g); ny=lerp(930,1060,g)
    A(ctx,'noah',nx,ny,lerp(0.85,1.0,g),t,face=0.6,lean=-0.4*g,pose='reachup' if g>0.2 else 'hold',expr='wide',mouth=0,hand_obj=scarf if g<0.2 else None)
    A(ctx,'emma',lerp(200,520,clamp(u/0.2)),1060,1.0,t,face=0.6,run=lt*4 if u<0.2 else None,lean=0.3 if u<0.2 else -0.3,pose='reach',expr='determined')
    truck(ctx,lerp(2600,-1600,clamp((u-0.35)/0.35)),960,0.85,blur=1)
    ctx.restore(); flash(ctx,lt,D*0.45,0.2)
    if 0.35<u<0.75: text(ctx,"HOOONK!",1400,250,120,'#ffffff',font="Fredoka Light",outline=(0.4,0.1,0.1,1),olw=16)
@shot('crush')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(lingrad(0,0,0,H,[(0,'#14141e'),(1,'#24243a')])); ctx.paint()
    ctx.rectangle(0,560,W,520); setc(ctx,'#2a2a34'); ctx.fill()
    setc(ctx,'#e8e8f0',0.75)
    for k in range(7):
        x0=-180+k*360; ctx.move_to(960+(x0-960)*0.45,600); ctx.line_to(960+(x0+200-960)*0.45,600); ctx.line_to(x0+200,1080); ctx.line_to(x0,1080); ctx.close_path(); ctx.fill()
    if u<0.3: watch(ctx,960,780,1.2,10,9,0,lid=0.0,glow=0.3)
    else:
        R=random.Random(5); k=clamp((u-0.3)/0.4)
        for i in range(26):
            a=R.uniform(3.3,6.1); d=k*R.uniform(80,600)
            gear(ctx,960+math.cos(a)*d,780+math.sin(a)*d*0.5+k*k*120,R.uniform(10,30),rot=t*R.uniform(-3,3)+i,glow=0.3 if i==3 else 0)
    if 0.2<u<0.45:
        ctx.save(); ctx.translate(lerp(2400,-600,clamp((u-0.2)/0.25)),900); ctx.arc(0,0,260,0,6.28); fill_stroke(ctx,'#1a1a1a',10); ctx.arc(0,0,110,0,6.28); setc(ctx,'#8a8a98'); ctx.fill(); ctx.restore()
        speed_lines(ctx,960,780,t,40,'#ffffff',0.4)
    if u>0.6: overlay_tint(ctx,(0,0,0),0.3*clamp((u-0.6)/0.3))
@shot('after')
def _(ctx,t,lt,D):
    c=(760,620,2.0) if SP('noah',t) else ((1080,620,2.0) if SP('emma',t) else (920,640,1.3))
    ctx.save(); cam(ctx,*c); bg(ctx,'street_night')
    A(ctx,'noah',760,1070,1.0,t,sit=True,face=0.5,look=(1,0),pose='down',expr='wide',sweat=True)
    A(ctx,'emma',1080,1070,0.96,t,sit=True,face=-0.5,look=(-1,0),pose='clasp',expr='sad' if not SP('emma',t) else 'normal',sweat=True)
    ctx.restore(); night(ctx,0.1)
@shot('scarf_give')
def _(ctx,t,lt,D):
    u=lt/D; conf=u>0.42
    c=(780,560,lerp(1.8,2.3,u)) if conf else (920,600,1.5)
    ctx.save(); cam(ctx,*c); bg(ctx,'street_night')
    A(ctx,'noah',760,1060,1.0,t,face=0.5,look=(1,0),pose='reach' if not conf else 'clasp',expr='normal' if not conf else 'happy',blush=0.4 if not conf else 1.0,hand_obj=scarf if not conf else None)
    def sc(c_,hl,hr):
        if hl and hr: c_.move_to(hl[0],hl[1]); c_.curve_to(hl[0]+20,hl[1]+30,hr[0]-20,hr[1]+30,hr[0],hr[1]); c_.set_line_width(24); setc(c_,'#d8203a'); c_.stroke()
    A(ctx,'emma',1100,1060,0.96,t,face=-0.5,look=(-1,0),pose='clasp',expr='wide' if conf else 'normal',blush=0.4+0.6*u,mouth=0,hand_obj=sc if conf else None)
    ctx.restore(); night(ctx,0.08)
    if conf: hearts(ctx,t,900,420,200,5)
@shot('emma_smile')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,480,2.8),(1100,500,2.4)); bg(ctx,'street_night')
    A(ctx,'emma',1100,1060,0.96,t,face=-0.3,look=(-0.6,0),pose='clasp',expr='happy',blush=1.0); ctx.restore()
    sparkles(ctx,t,1100,420,300,10,color='#ffd0ea',alpha=1)
@shot('hug')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(940,560,1.8),(940,580,1.05)); bg(ctx,'street_night')
    A(ctx,'noah',880,1060,1.0,t,face=0.6,look=(1,0),pose='reach',expr='happy',blush=1,mouth=0)
    A(ctx,'emma',1010,1060,0.96,t,face=-0.6,look=(-1,0),pose='reach',expr='happy',blush=1,mouth=0)
    ctx.restore(); hearts(ctx,t,940,400,260,7); base.PET_FEW.draw(ctx,t,0.5)
# ===== EPILOGUE =====
@shot('epi_door')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,560,1.05),(960,580,1.2)); bg(ctx,'hallway'); setc(ctx,'#ffe8c0',0.18); ctx.paint()
    door_bucket(ctx,1250,1060,0)
    A(ctx,'emma',lerp(400,900,lt/D),1060,0.96,t,face=0.6,walk=lt,pose='down',expr='happy',mouth=0)
    ctx.restore(); fade(ctx,lt,D,0.4,0)
@shot('epi_stop')
def _(ctx,t,lt,D):
    u=lt/D; jk=SP('jake',t) or u>0.55; tip=clamp((u-0.4)/0.1)
    ctx.save(); cam(ctx,1050,580,1.25,shake=5 if 0.5<u<0.6 else 0,t=t); bg(ctx,'hallway'); setc(ctx,'#ffe8c0',0.18); ctx.paint()
    door_bucket(ctx,1250,1060,tip)
    A(ctx,'emma',950,1060,0.96,t,face=0.5,look=(-1,0) if u<0.4 else (1,-0.4),pose='down',expr='wide' if u>0.45 else 'normal',mouth=0)
    A(ctx,'noah',720,1060,1.0,t,face=0.6,look=(1,0),pose='reach',expr='normal' if u<0.5 else 'happy')
    A(ctx,'jake',lerp(1700,1250,clamp((u-0.15)/0.25)),1060,1.0,t,face=-0.6,walk=lt if u<0.4 else None,pose='down' if u<0.5 else 'reachup',expr='happy' if u<0.5 else 'angry')
    if u>0.5: splash_fx(ctx,1250,620,clamp((u-0.5)/0.35)); ctx.rectangle(1150,560,200,80); setc(ctx,'#4a8ad8'); ctx.fill()
    ctx.restore()
@shot('epi_eyes')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a3a5a'),(1,'#101020')])); ctx.paint()
    fl=0.45<lt/D<0.62 and int(t*14)%3!=0
    ctx.save(); cam(ctx,960,500,lerp(2.6,3.0,ease(lt/D))); bg(ctx,'hallway'); setc(ctx,'#ffe8c0',0.18); ctx.paint()
    A(ctx,'noah_glow' if fl else 'noah',960,1060,1.0,t,face=-0.1,pose='down',expr='happy' if not fl else 'normal',mouth=0,look=(0.2,0))
    ctx.restore()
    if fl: overlay_tint(ctx,(0.1,0.5,1),0.12)
@shot('epi_gear')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a3a6a'),(1,'#0a0a1a')])); ctx.paint()
    ctx.move_to(700,0); ctx.curve_to(760,300,900,480,960,520); ctx.curve_to(1020,480,1160,300,1220,0); setc(ctx,'#c8a050'); ctx.set_line_width(5); ctx.stroke()
    gear(ctx,960,600,lerp(90,120,ease(lt/D)),rot=t*0.6,glow=0.6+0.3*math.sin(t*5))
    sparkles(ctx,t,960,600,300,10,color='#bff0ff',alpha=1)
@shot('outro_q')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.05)); bg(ctx,'street_night'); night(ctx,0.05)
    A(ctx,'noah',700,1060,1.0,t,face=0.4,look=(1,0),pose='clasp',expr='happy',blush=0.6,mouth=0)
    A(ctx,'emma',1220,1060,0.96,t,face=-0.4,look=(-1,0),pose='clasp',expr='happy',blush=0.6,mouth=0)
    ctx.restore()
    a=ease_out(clamp((lt-0.4)/0.6))
    ctx.save(); ctx.translate(960,300); ctx.scale(lerp(0.7,1,a),lerp(0.7,1,a))
    rrect(ctx,-700,-130,1400,240,40); setc(ctx,'#06102a',0.88*a); ctx.fill_preserve(); setc(ctx,'#7fe8ff',a); ctx.set_line_width(5); ctx.stroke()
    text(ctx,"You can see 10 minutes ahead.",0,-30,60,(1,1,1,a),font="Fredoka Light")
    text(ctx,"What do you change first?",0,60,60,(0.5,0.9,1,a),font="Fredoka Light"); ctx.restore()
    watch(ctx,960,640,0.4,10,9,(lt)%1,lid=0.0,glow=0.4*a)
    fade(ctx,lt,D,0.4,0)
S['outro_logo']=base.S['outro_logo']

S['hook_intro']=S['climax_cross']; S['hook_truck']=S['vision_truck']; S['hook_wind']=S['wind']
def _hook_truck(ctx,t,lt,D):
    S['vision_truck'](ctx,t,lt,D)
    a=clamp(lt/0.4)*clamp((D*0.78-lt)/0.3)
    if a>0:
        ctx.save(); rrect(ctx,260,800,1400,200,30); setc(ctx,'#06102a',0.75*a); ctx.fill(); ctx.restore()
        text(ctx,"What if I can see the future...",960,880,64,(1,1,1,a),font="Fredoka Light")
        if lt>1.8: text(ctx,"...and I see my crush getting hit by a truck?",960,960,58,(0.5,0.9,1,a*clamp((lt-1.8)/0.3)),font="Fredoka Light")
S['hook_truck']=_hook_truck
