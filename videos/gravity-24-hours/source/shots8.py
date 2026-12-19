import cairo, math, random
from shots7 import *
import shots7, bgs8
from chars import CHARS
S=shots7.S
def shot(name):
    def d(f): S[name]=f; return f
    return d
CHARS['granny']=dict(CHARS['mom'],hair='gray',hc='#d8d4dc',hd='#9a94a4',hh='#f0eef4',tc='#b07ab8',td='#84528c',glasses=True,lashes=True)
HF="Fredoka Light"; BF="Nunito ExtraLight"; SF="Pacifico"
def T(ctx,s,x,y,size,col='#ffffff',font=HF,**kw): text(ctx,s,x,y,size,col,font,**kw)

# ================= props =================
def wifi(ctx,x,y,s,on=1.0,cross=0.0,col=(1,1,1)):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i,r in enumerate((30,60,90)):
        ctx.arc(0,0,r,-2.36,-0.785); setc(ctx,(*col,0.25+0.75*on)); ctx.set_line_width(14); ctx.stroke()
    ctx.arc(0,0,9,0,6.28); setc(ctx,(*col,0.25+0.75*on)); ctx.fill()
    if cross>0:
        k=cross; ctx.move_to(-70,-90); ctx.line_to(-70+140*k,-90+120*k); setc(ctx,'#ff3a4a'); ctx.set_line_width(16); ctx.stroke()
    ctx.restore()
def fox(ctx,x,y,r,moon=True):
    ctx.save(); ctx.translate(x,y)
    ctx.arc(0,0,r,0,6.28); ctx.set_source(lingrad(0,-r,0,r,[(0,'#1a2470'),(1,'#5a3aa0')])); ctx.fill()
    if moon:
        ctx.arc(r*0.38,-r*0.42,r*0.26,0,6.28); setc(ctx,'#fff2c0'); ctx.fill()
        ctx.arc(r*0.48,-r*0.5,r*0.22,0,6.28); ctx.set_source(lingrad(0,-r,0,r,[(0,'#1a2470'),(1,'#5a3aa0')])); ctx.fill()
    s=r/100.0; ctx.scale(s,s)
    ctx.move_to(-60,-20); ctx.line_to(-55,-85); ctx.line_to(-20,-45); ctx.line_to(20,-45); ctx.line_to(55,-85); ctx.line_to(60,-20)
    ctx.curve_to(60,20,25,55,0,70); ctx.curve_to(-25,55,-60,20,-60,-20); ctx.close_path(); fill_stroke(ctx,'#ff8a2a',5,'#7a3a0a')
    ctx.move_to(-45,15); ctx.curve_to(-30,50,-10,62,0,70); ctx.curve_to(10,62,30,50,45,15); ctx.curve_to(20,30,-20,30,-45,15); setc(ctx,'#ffffff'); ctx.fill()
    for k in (-1,1): ctx.arc(k*24,-8,7,0,6.28); setc(ctx,'#1a1a2a'); ctx.fill()
    ctx.arc(0,52,8,0,6.28); setc(ctx,'#1a1a2a'); ctx.fill()
    ctx.restore()
def phone_ui(ctx,x,y,s,lt,state='chat',sending=0.0,wifi_on=1.0,msg_k=0.0,notifs=0.0,vib=0.0,t=0):
    """big phone. states: chat, dark, notif, msg"""
    ctx.save()
    if vib>0: ctx.translate(math.sin(t*90)*8*vib,math.cos(t*70)*3*vib)
    ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-270,-480,540,960,64); fill_stroke(ctx,'#16161e',10,'#3a3a48')
    rrect(ctx,-240,-445,480,890,40); setc(ctx,'#0a0a10' if state=='dark' else '#f6f2fa'); ctx.fill()
    if state=='dark':
        ctx.restore(); return
    # status bar
    T(ctx,"21:47",-170,-405,28,'#2a2a3a',BF)
    wifi(ctx,160,-400,0.2,on=wifi_on,col=(0.16,0.16,0.24))
    if wifi_on<0.5: ctx.move_to(140,-425); ctx.line_to(182,-395); setc(ctx,'#ff3a4a'); ctx.set_line_width(5); ctx.stroke()
    # header
    ctx.rectangle(-240,-380,480,100); setc(ctx,'#e8def4'); ctx.fill()
    fox(ctx,-170,-330,38); T(ctx,"Moonfox",20,-318,34,'#2a2a4a',HF)
    if state in ('chat','msg','notif'):
        yy=-250
        msgs=[('L',"Still awake?"),('R',"My cat is arguing with me"),('L',"Technically, he is right.")]
        if state!='chat': msgs=msgs[1:]
        for side,m in msgs:
            w=text_width(ctx,m,28,BF)+50; bx=-215 if side=='L' else 215-w
            rrect(ctx,bx,yy,w,64,26); setc(ctx,'#ffffff' if side=='L' else '#ff7ab4'); ctx.fill()
            T(ctx,m,bx+w/2,yy+43,28,'#2a2a3a' if side=='L' else '#ffffff',BF); yy+=84
        if state=='chat' and sending>0:
            # hidden (blurred) outgoing message
            rrect(ctx,-120,yy,335,150,28); setc(ctx,'#ff7ab4'); ctx.fill()
            for j,w in enumerate((260,230,170)): rrect(ctx,-95,yy+28+j*38,w,16,8); setc(ctx,'#ffffff',0.6); ctx.fill()
            ctx.save(); ctx.translate(-60,yy+190)
            for i in range(8):
                a=i*0.785+lt*6; ctx.arc(math.cos(a)*18,math.sin(a)*18,4,0,6.28); setc(ctx,(0.4,0.4,0.5,(i+1)/8)); ctx.fill()
            ctx.restore(); T(ctx,"Sending...",70,yy+200,28,'#6a6a7a',BF)
        if state=='msg':
            lines=["Ноа. Я знаю,","что это ты. Я давно","знаю. Просто ждала,","когда ты станешь","смелым."]
            rrect(ctx,-215,yy,430,40+50*5,28); setc(ctx,'#ff7ab4'); ctx.fill()
            tot=sum(len(l) for l in lines); n=int(tot*msg_k)
            for j,l in enumerate(lines):
                vis=l[:max(0,min(len(l),n))]; n-=len(l)
                if vis: T(ctx,vis,-185,yy+52+j*50,27,'#ffffff',BF,align='left')
            T(ctx,"Delivered",120,yy+330,24,'#6a6a7a',BF)
    if state=='notif':
        n=int(notifs*14)
        for i in range(n):
            yy=-260+((i*72)%560); a=1
            rrect(ctx,-225,yy,450,62,18); setc(ctx,(0.12,0.12,0.18,0.92)); ctx.fill()
            ctx.arc(-190,yy+31,16,0,6.28); setc(ctx,['#ff4f8a','#4ad8ff','#ffd04a','#8aff7a'][i%4]); ctx.fill()
            rrect(ctx,-160,yy+18,R_w(i),12,6); setc(ctx,'#ffffff',0.8); ctx.fill(); rrect(ctx,-160,yy+38,R_w(i+3)*0.7,10,5); setc(ctx,'#ffffff',0.45); ctx.fill()
        if notifs>=1:
            rrect(ctx,-210,300,420,90,30); setc(ctx,'#2ac86a'); ctx.fill(); T(ctx,"Message delivered",0,358,30,'#ffffff',HF)
    ctx.restore()
def R_w(i): return 180+(i*67)%180
def earth(ctx,t,cx,cy,r,links=1.0,seed=4):
    ctx.set_source(radgrad(cx,cy,r*0.9,r*1.25,[(0,(0.4,0.7,1,0.35)),(1,(0.4,0.7,1,0))])); ctx.arc(cx,cy,r*1.25,0,6.28); ctx.fill()
    ctx.arc(cx,cy,r,0,6.28); ctx.set_source(radgrad(cx-r*0.3,cy-r*0.3,r*0.1,r*1.1,[(0,'#2a5ab8'),(1,'#0a1a4a')])); ctx.fill()
    R=random.Random(seed)
    ctx.save(); ctx.arc(cx,cy,r,0,6.28); ctx.clip()
    for i in range(7):
        x=cx+R.uniform(-r,r)+math.sin(t*0.05)*20; y=cy+R.uniform(-r*0.8,r*0.8)
        ctx.save(); ctx.translate(x,y); ctx.scale(R.uniform(1,2.4),1)
        ctx.arc(0,0,R.uniform(50,110)*r/400,0,6.28); ctx.restore(); setc(ctx,'#2a7a4a'); ctx.fill()
    ctx.restore()
    pts=[]
    for i in range(46):
        a=R.uniform(0,6.28); d=R.uniform(0,0.92)**0.6*r; pts.append((cx+math.cos(a)*d,cy+math.sin(a)*d*0.95))
    for (x,y) in pts:
        ctx.set_source(radgrad(x,y,1,12,[(0,(1,0.9,0.6,0.9)),(1,(1,0.9,0.6,0))])); ctx.arc(x,y,12,0,6.28); ctx.fill()
    for i in range(70):
        a=pts[R.randrange(len(pts))]; b=pts[R.randrange(len(pts))]
        th=R.uniform(0,1)
        if th>links: continue
        mx=(a[0]+b[0])/2; my=(a[1]+b[1])/2-abs(a[0]-b[0])*0.25
        ctx.move_to(*a); ctx.curve_to(mx,my,mx,my,*b); setc(ctx,(0.4,0.9,1,0.55)); ctx.set_line_width(2.5); ctx.stroke()
def day_card(ctx,n,lt,D,word):
    ctx.set_source(radgrad(960,540,80,1100,[(0,'#3a2a6a'),(1,'#0c0820')])); ctx.paint()
    R=random.Random(n)
    for i in range(14):
        x=R.uniform(80,W-80); y=(R.uniform(0,H)-lt*R.uniform(20,60))%H
        wifi(ctx,x,y,R.uniform(0.25,0.5),on=0.1,cross=1.0,col=(0.7,0.6,1)) if i%2==0 else None
    k=ease_out(clamp(lt/0.5)); z=lerp(1.2,1.0,k)*(1+0.03*lt)
    ctx.save(); ctx.translate(960,560); ctx.scale(z,z); ctx.rotate(lerp(-0.08,-0.02,k))
    rrect(ctx,-260,-300,520,600,26); fill_stroke(ctx,'#fffaf2',8,'#2a1a3a')
    ctx.rectangle(-260,-300,520,140); setc(ctx,'#ff4f8a'); ctx.fill()
    for xx in (-150,150): ctx.arc(xx,-300,22,0,6.28); setc(ctx,'#2a1a3a'); ctx.fill()
    T(ctx,"DAY",0,-205,74,'#ffffff',HF)
    T(ctx,str(n),0,170,300,'#2a1a3a',HF)
    ctx.restore()
    # torn page flying away
    if lt<0.6:
        u=lt/0.6; ctx.save(); ctx.translate(960+u*500,560-u*300); ctx.rotate(u*1.2); ctx.scale(1-u*0.3,1-u*0.3)
        rrect(ctx,-260,-300,520,600,26); fill_stroke(ctx,(1,0.98,0.95,1-u),6,(0.16,0.1,0.22,1-u)); ctx.restore()
    vignette(ctx,0.5)
def bike(ctx,x,y,s=1.0,col='#2a8ad8',wheel=0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    for wx in (-150,150):
        ctx.arc(wx,40,95,0,6.28); setc(ctx,'#1a1a24'); ctx.set_line_width(14); ctx.stroke()
        for k in range(6):
            a=wheel+k*1.047; ctx.move_to(wx,40); ctx.line_to(wx+math.cos(a)*88,40+math.sin(a)*88)
        setc(ctx,'#8a8a9a'); ctx.set_line_width(3); ctx.stroke()
    ctx.set_line_width(14); setc(ctx,col); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(-150,40); ctx.line_to(-30,-130); ctx.line_to(110,-130); ctx.line_to(150,40); ctx.move_to(-30,-130); ctx.line_to(20,40); ctx.line_to(110,-130); ctx.stroke()
    ctx.move_to(110,-130); ctx.line_to(130,-200); ctx.stroke(); ctx.move_to(105,-205); ctx.line_to(170,-205); setc(ctx,'#1a1a24'); ctx.stroke()
    ellipse(ctx,-30,-150,40,12); setc(ctx,'#1a1a24'); ctx.fill()
    ctx.restore()
def dog(ctx,x,y,s,t,run=True,flip=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(-s if flip else s,s)
    b=abs(math.sin(t*14))*12 if run else 0; ctx.translate(0,-b)
    for i,lx in enumerate((-60,-30,40,70)):
        sw=math.sin(t*14+i*1.6)*20 if run else 0
        ctx.move_to(lx,-40); ctx.line_to(lx+sw,0); setc(ctx,'#8a5a2a'); ctx.set_line_width(16); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    ellipse(ctx,0,-60,95,42); fill_stroke(ctx,'#c88a4a',5,'#5a3a1a')
    ctx.move_to(-90,-70); ctx.curve_to(-130,-110,-140,-130,-120,-150); setc(ctx,'#c88a4a'); ctx.set_line_width(14); ctx.stroke()
    ctx.arc(95,-100,44,0,6.28); fill_stroke(ctx,'#c88a4a',5,'#5a3a1a')
    ellipse(ctx,82,-140,16,32,-0.3); fill_stroke(ctx,'#8a5a2a',4,'#5a3a1a')
    ellipse(ctx,136,-92,26,18); fill_stroke(ctx,'#e8b880',4,'#5a3a1a'); ctx.arc(156,-96,8,0,6.28); setc(ctx,'#1a1a1a'); ctx.fill()
    ctx.arc(104,-110,7,0,6.28); setc(ctx,'#1a1a1a'); ctx.fill()
    ctx.move_to(118,-78); ctx.curve_to(128,-60,140,-62,142,-76); setc(ctx,'#ff6a8a'); ctx.fill()
    ctx.restore()
def big_map(flip=0.0):
    def f(c,hl,hr):
        if not (hl and hr): return
        x=(hl[0]+hr[0])/2; y=(hl[1]+hr[1])/2+70
        c.save(); c.translate(x,y); c.rotate(math.pi*ease(flip)+math.pi); c.scale(0.62,0.62)
        rrect(c,-230,-150,460,300,6); fill_stroke(c,'#f4ead0',5,'#8a7a5a')
        for i in range(1,4): c.move_to(-230+i*115,-150); c.line_to(-230+i*115,150); setc(c,'#d8c8a0'); c.set_line_width(2); c.stroke()
        c.move_to(-200,100); c.curve_to(-80,-40,40,90,200,-110); setc(c,'#4a8ad8'); c.set_line_width(10); c.stroke()
        for (a,b) in ((-180,-100),(60,40),(-40,-60)): rrect(c,a,b,90,50,6); setc(c,'#a8d890'); c.fill()
        c.move_to(-230,0); c.line_to(230,20); setc(c,'#e8a040'); c.set_line_width(8); c.stroke()
        c.move_to(-60,-150); c.line_to(-20,150); setc(c,'#e8a040'); c.stroke()
        # north arrow
        c.move_to(170,-120); c.line_to(185,-80); c.line_to(155,-80); c.close_path(); setc(c,'#c8303a'); c.fill()
        c.restore()
    return f
def envelope(ctx,x,y,s,rot=0,open_=0.0,foxmark=True):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    rrect(ctx,-200,-130,400,260,10); fill_stroke(ctx,'#fff6e8',6,'#8a6a5a')
    ctx.move_to(-200,-130); ctx.line_to(0,lerp(20,-300,open_)); ctx.line_to(200,-130); setc(ctx,'#8a6a5a'); ctx.set_line_width(5); ctx.stroke()
    if foxmark: fox(ctx,120,60,44,moon=True)
    ctx.restore()
def apple(ctx,x,y,r=26,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot)
    ctx.arc(-r*0.35,0,r*0.75,0,6.28); ctx.arc(r*0.35,0,r*0.75,0,6.28); setc(ctx,'#d8303a'); ctx.fill()
    ctx.arc(-r*0.3,-r*0.25,r*0.2,0,6.28); setc(ctx,'#ff8a8a',0.7); ctx.fill()
    ctx.move_to(0,-r*0.6); ctx.line_to(4,-r*1.05); setc(ctx,'#5a3a1a'); ctx.set_line_width(4); ctx.stroke()
    ellipse(ctx,12,-r*0.9,10,5,-0.4); setc(ctx,'#4a9a3a'); ctx.fill()
    ctx.restore()
def paper_note(ctx,x,y,w,h,col,lines,rot=0,font=SF,size=30,pin='#ff4f8a',drawing=None):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot)
    ctx.rectangle(-w/2+6,-h/2+8,w,h); setc(ctx,'#000000',0.2); ctx.fill()
    ctx.rectangle(-w/2,-h/2,w,h); fill_stroke(ctx,col,3,'#a89a8a')
    if drawing: drawing(ctx)
    for j,l in enumerate(lines): T(ctx,l,0,-h/2+60+j*(size+12),size,'#2a2a4a',font)
    ctx.arc(0,-h/2+16,10,0,6.28); setc(ctx,pin); ctx.fill()
    ctx.restore()
def vibe_arcs(ctx,x,y,t,s=1.0,a=0.8):
    for k in (-1,1):
        for i in range(2):
            r=(26+i*16)*s; ctx.arc(x,y,r,(-0.6 if k>0 else 2.54),(0.6 if k>0 else 3.74)); setc(ctx,(1,1,1,a*(0.6+0.4*math.sin(t*30+i)))); ctx.set_line_width(4*s); ctx.stroke()
def letter(ctx,x,y,s,lines,rot=0,k=1.0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    ctx.rectangle(-330,-420,660,840); fill_stroke(ctx,'#fffaf0',6,'#c8b8a0')
    for yy in range(-330,400,60): ctx.move_to(-290,yy); ctx.line_to(290,yy); setc(ctx,'#bcd0e8',0.6); ctx.set_line_width(2); ctx.stroke()
    tot=sum(len(l) for l in lines); n=int(tot*k)
    for j,l in enumerate(lines):
        vis=l[:max(0,min(len(l),n))]; n-=len(l)
        if vis: T(ctx,vis,-280,-345+j*60,40,'#2a2a6a',SF,align='left')
    fox(ctx,220,330,60)
    ctx.restore()

def phone_in(c,hl,hr):
    h=hr or hl
    if h: c.save(); c.translate(h[0]-6,h[1]-40); rrect(c,-28,-52,56,104,10); fill_stroke(c,'#1a1a24',3); rrect(c,-22,-44,44,88,6); setc(c,'#ffd0e8'); c.fill(); c.restore()
def phone_dark(c,hl,hr):
    h=hr or hl
    if h: c.save(); c.translate(h[0]-6,h[1]-40); rrect(c,-28,-52,56,104,10); fill_stroke(c,'#1a1a24',3); c.restore()
def obs(ctx,t,night=True): bg(ctx,'obs_night' if night else 'obs_eve')
def obs_two(ctx,t,ekw,nkw,ex=1060,nx=840):
    obs(ctx,t)
    A(ctx,'noah',nx,1000,0.62,t,**nkw); A(ctx,'emma',ex,1000,0.6,t,**ekw)

# ================= HOOK =================
@shot('hook_obs')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,640,1.35)); obs_two(ctx,t,dict(face=-0.3,look=(-0.2,0.6),pose='hold',expr='worried',mouth=0,hand_obj=phone_dark),dict(face=0.3,look=(0.3,0.3),pose='down',expr='normal',mouth=0))
    ctx.restore(); vignette(ctx,0.55)
    if lt<0.8: overlay_tint(ctx,(0,0,0),1-lt/0.8)
@shot('hook_phone')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a1a3a'),(1,'#04040c')])); ctx.paint()
    z=lerp(0.95,1.08,ease(lt/D)); phone_ui(ctx,960,560,z,lt,'chat',sending=1,wifi_on=1.0 if lt<D*0.55 else 0.0)
    if D*0.55<lt<D*0.55+0.15: overlay_tint(ctx,(1,1,1),0.4)
    vignette(ctx,0.6)
@shot('hook_space')
def _(ctx,t,lt,D):
    ctx.set_source_rgb(0.01,0.01,0.04); ctx.paint(); R=random.Random(7)
    for i in range(300): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.5,2),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,1)); ctx.fill()
    z=lerp(1.0,1.15,lt/D); r=430*z
    earth(ctx,t,960,560,r,links=1-ease(clamp((lt-0.6)/(D*0.6))))
    vignette(ctx,0.5)
@shot('hook_vibe')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,700,lerp(2.0,2.5,ease(u))); obs_two(ctx,t,dict(face=-0.2,look=(0,0.7),pose='hold',expr='surprised',mouth=0,hand_obj=phone_in),dict(face=0.5 if u>0.4 else 0.2,look=(1,0.4) if u>0.4 else (0,0),pose='down',expr='wide' if u>0.4 else 'normal',mouth=0))
    ctx.restore()
    vibe_arcs(ctx,960+(1060-960)*2.3-120,700,t,1.2) if False else None
    if u>0.15:
        # phone glow pulses
        ctx.set_source(radgrad(1080,620,10,300,[(0,(1,0.8,0.95,0.35*abs(math.sin(t*12)))),(1,(1,0.8,0.95,0))])); ctx.paint()
    vignette(ctx,0.6)
    if u>0.9: overlay_tint(ctx,(1,1,1),(u-0.9)/0.1)
@shot('hook_rewind')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.15: overlay_tint(ctx,(1,1,1),1); return
    # VHS rewind: obs fades to day1 emma room, streaks
    ctx.save(); cam(ctx,960,540,1.0); obs(ctx,t); ctx.restore()
    overlay_tint(ctx,(0.1,0.05,0.2),0.4)
    R=random.Random(int(t*20))
    for i in range(16):
        y=R.uniform(0,H); ctx.rectangle(0,y,W,R.uniform(2,10)); setc(ctx,'#ffffff',R.uniform(0.1,0.4)); ctx.fill()
    ctx.save(); ctx.translate(960,540); ctx.scale(1+0.04*math.sin(t*8),1)
    for k in range(2):
        x=-90+k*110; ctx.move_to(x+80,-80); ctx.line_to(x,0); ctx.line_to(x+80,80); ctx.close_path(); setc(ctx,'#ffffff',0.85); ctx.fill()
    ctx.restore()
    T(ctx,"-30 DAYS",960,740,70,'#ffffff',HF)
    vignette(ctx,0.6)
@shot('title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a2a7a'),(1,'#0a0620')])); ctx.paint()
    R=random.Random(1)
    for i in range(120): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.6,2.2),0,6.28); setc(ctx,'#ffffff',0.3+0.4*math.sin(t*2+i)); ctx.fill()
    k=ease_out(clamp(lt/0.6)); z=lerp(1.3,1.0,k)
    ctx.save(); ctx.translate(960,540); ctx.scale(z,z); ctx.translate(-960,-540)
    wifi(ctx,960,360,1.5,on=1-clamp((lt-0.8)/0.6),cross=ease_out(clamp((lt-1.2)/0.4)),col=(0.6,0.9,1))
    T(ctx,"WHAT IF THE INTERNET",960,560,92,'#ffffff',HF,outline=(0.1,0.05,0.2),olw=10)
    T(ctx,"DISAPPEARED FOR 30 DAYS?",960,680,92,'#ff7ab4',HF,outline=(0.1,0.05,0.2),olw=10)
    ctx.restore()
    if lt<0.3: overlay_tint(ctx,(1,1,1),1-lt/0.3)
    vignette(ctx,0.5)

# ================= DAYS =================
for _n,_nm in ((1,'d1'),(2,'d2'),(3,'d3'),(5,'d5'),(7,'d7'),(10,'d10'),(15,'d15'),(20,'d20'),(25,'d25'),(30,'d30')):
    S[_nm]=(lambda n: (lambda ctx,t,lt,D: day_card(ctx,n,lt,D,'')))(_n)

# ================= DAY 1 =================
def emma_room(ctx,t,ekw,ex=600,night_k=0.25):
    bg(ctx,'emma_room2'); A(ctx,'emma',ex,840,1.0,t,**ekw); night(ctx,night_k)
    ctx.set_source(radgrad(1160,560,10,600,[(0,(1,0.9,0.6,0.25)),(1,(1,0.9,0.6,0))])); ctx.paint()
@shot('emma_bed')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(640,560,1.5))
    bg(ctx,'emma_room2')
    A(ctx,'emma',560,880,0.95,t,sit=True,face=0.3,look=(0.3,0.7),pose='hold',expr='happy',blush=0.3,mouth=0,hand_obj=phone_in)
    night(ctx,0.25); ctx.restore()
    cat(ctx,1500,1000,0.6)
    vignette(ctx,0.45)
@shot('chat')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#ffd0e8'),(1,'#8a3a6a')])); ctx.paint()
    z=lerp(0.9,1.0,ease(lt/D)); phone_ui(ctx,960,560,z,lt,'chat')
    # zoom highlight on avatar at start
    vignette(ctx,0.5)
@shot('emma_decide')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.6,lt/D)); bg(ctx,'emma_room2'); A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0,0.5),pose='hold',expr='determined',blush=0.3,hand_obj=phone_in); night(ctx,0.25)
    ctx.restore(); vignette(ctx,0.55)
@shot('send')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a1a3a'),(1,'#08040c')])); ctx.paint()
    phone_ui(ctx,960,620,lerp(1.15,1.25,lt/D),lt,'chat',sending=1 if lt>D*0.55 else 0)
    # finger
    k=clamp((lt-D*0.35)/(D*0.2)); fy=lerp(1200,900,ease(k)) if lt<D*0.6 else lerp(900,1250,ease(clamp((lt-D*0.6)/0.3)))
    ellipse(ctx,1190,fy,60,90); fill_stroke(ctx,'#ffd8c4',5,'#c8907a'); ellipse(ctx,1190,fy-60,40,30); setc(ctx,'#ffe8dc'); ctx.fill()
    if abs(lt-D*0.55)<0.1: sparkles(ctx,t,1190,880,80,8)
    vignette(ctx,0.6)
@shot('emma_panic')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,2.4,shake=4,t=t); bg(ctx,'emma_room2'); A(ctx,'emma',960,1060,1.0,t,face=0.0,look=(0,0.6),pose='hold',expr='wide',sweat=True,hand_obj=phone_in); night(ctx,0.25)
    ctx.restore()
    wifi(ctx,1550,260,0.9,on=0.15,cross=1,col=(1,1,1)); vignette(ctx,0.55)
def windows_scene(ctx,t,lt,noah_look=0.0,emma_vis=True):
    bg(ctx,'windows')
    # Emma's window (left)
    ctx.save(); ctx.rectangle(120,300,340,320); ctx.clip()
    ctx.set_source(lingrad(0,300,0,620,[(0,'#ffc0dc'),(1,'#e890b8')])); ctx.paint()
    if emma_vis: A(ctx,'emma',290,800,0.55,t,face=0.2,pose='hold',expr='wide',mouth=0,hand_obj=phone_in)
    ctx.restore()
    rrect(ctx,110,290,360,340,6); setc(ctx,'#ffffff'); ctx.set_line_width(14); ctx.stroke(); ctx.rectangle(284,300,8,320); setc(ctx,'#ffffff'); ctx.fill()
    # Noah's window (right)
    ctx.save(); ctx.rectangle(1460,300,340,320); ctx.clip()
    ctx.set_source(lingrad(0,300,0,620,[(0,'#2a3a7a'),(1,'#1a2450')])); ctx.paint()
    ctx.set_source(radgrad(1600,560,10,260,[(0,(0.6,0.8,1,0.5)),(1,(0.6,0.8,1,0))])); ctx.paint()
    A(ctx,'noah',1570,790,0.55,t,face=lerp(0.2,-0.5,noah_look),look=(lerp(0,-1,noah_look),lerp(0.6,-0.1,noah_look)),pose='down',expr='half' if noah_look<0.5 else 'surprised',mouth=0)
    rrect(ctx,1650,580,140,26,4); setc(ctx,'#3a3a4a'); ctx.fill(); ctx.move_to(1665,580); ctx.line_to(1690,500); ctx.line_to(1800,500); ctx.line_to(1785,580); ctx.close_path(); fill_stroke(ctx,'#5a5a6a',4)
    ctx.restore()
    rrect(ctx,1450,290,360,340,6); setc(ctx,'#ffffff'); ctx.set_line_width(14); ctx.stroke(); ctx.rectangle(1626,300,8,320); setc(ctx,'#ffffff'); ctx.fill()
@shot('noah_window')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1630,470,2.2)); windows_scene(ctx,t,lt,noah_look=ease(clamp((u-0.55)/0.3))); ctx.restore(); vignette(ctx,0.5)
@shot('noah_window2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1630,470,lerp(2.2,2.5,lt/D)); windows_scene(ctx,t,lt,noah_look=1.0); ctx.restore(); vignette(ctx,0.5)

# ================= DAY 2 =================
def phone_person(ctx,x,y,s,t,ph,col):
    setc(ctx,col); ctx.arc(x,y-200*s,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,y-150*s,140*s,250*s,46*s); ctx.fill()
    hy=y-330*s+math.sin(t*3+ph)*20*s
    ctx.set_line_width(24*s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(x+40*s,y-130*s); ctx.line_to(x+70*s,hy); ctx.stroke()
    rrect(ctx,x+50*s,hy-60*s,40*s,70*s,6*s); setc(ctx,'#9ad8ff'); ctx.fill()
@shot('street_phones')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,580,1.12)); bg(ctx,'street')
    R=random.Random(3)
    for i in range(11):
        x=100+i*170+R.uniform(-30,30); s=R.uniform(0.85,1.15)
        phone_person(ctx,x,1080-R.uniform(0,30),s,t,R.uniform(0,6),R.choice(['#5a4a7a','#4a5a8a','#7a4a6a','#3a5a6a']))
    ctx.restore(); vignette(ctx,0.4)
def router(ctx,x,y,s,t,shake=1.0):
    ctx.save(); ctx.translate(x+math.sin(t*50)*14*shake,y+math.cos(t*43)*8*shake); ctx.rotate(math.sin(t*25)*0.06*shake); ctx.scale(s,s)
    for k in (-1,1): ctx.move_to(k*150,-60); ctx.line_to(k*190,-260); setc(ctx,'#1a1a24'); ctx.set_line_width(18); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    rrect(ctx,-240,-70,480,140,30); fill_stroke(ctx,'#e8e8f0',6,'#3a3a4a')
    for i in range(5): ctx.arc(-150+i*60,0,10,0,6.28); setc(ctx,'#ff3a4a' if (i==2 and int(t*4)%2) else '#4a4a5a'); ctx.fill()
    ctx.restore()
@shot('router')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffe8d0'),(1,'#e8c0a0')])); ctx.paint()
    router(ctx,960,560,1.3,t)
    for k in (-1,1): ellipse(ctx,960+k*360+math.sin(t*50)*14,580,70,90); fill_stroke(ctx,'#ffd8c4',5,'#c8907a')
    vignette(ctx,0.4)
@shot('phantom')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.15)); bg(ctx,'hallway')
    R=random.Random(5)
    for i in range(8):
        x=120+i*240; s=R.uniform(0.9,1.1); ph=R.uniform(0,6); col=R.choice(['#6a5a8a','#5a6a9a','#8a5a7a','#4a6a7a'])
        setc(ctx,col); ctx.arc(x,1080-200*s-200,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,1080-150*s-200,140*s,330*s,46*s); ctx.fill()
        if math.sin(t*5+ph)>0.3:
            vibe_arcs(ctx,x+60,1000-200,t,1.0)
            ctx.move_to(x+40,960-200); ctx.line_to(x+75,1020-200); setc(ctx,col); ctx.set_line_width(24); ctx.stroke()
    ctx.restore(); vignette(ctx,0.4)
def hall(ctx,t,ekw,nkw,ex=1180,nx=760,book=True):
    bg(ctx,'hallway')
    nkw=dict(nkw); 
    if book: nkw.setdefault('hand_obj',lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+20,0.22,col='#3a6a4a') if hl and hr else None)
    A(ctx,'noah',nx,1060,1.0,t,**nkw); A(ctx,'emma',ex,1060,0.96,t,**ekw)
@shot('hall_emma')
def _(ctx,t,lt,D):
    k=ease_out(clamp(lt/0.5))
    ctx.save(); cam(ctx,lerp(1300,1180,k),620,2.2); hall(ctx,t,dict(face=-0.4,look=(-1,0),pose='shout',expr='wide',run=lt*2 if lt<0.5 else None),dict(face=0.4,pose='hold',expr='half',mouth=0),ex=lerp(1500,1180,k)); ctx.restore()
@shot('hall_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,2.4); hall(ctx,t,dict(face=-0.4,pose='hips',expr='normal',mouth=0),dict(face=0.2,look=(0,0.6),pose='hold',expr='half')); ctx.restore()
@shot('hall_two')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.4),(980,620,1.55)); hall(ctx,t,dict(face=-0.4,look=(-1,0),pose='hips' if u<0.45 else 'down',expr='angry' if u<0.45 else 'normal'),dict(face=0.4,look=(1,0.2),pose='hold',expr='half' if u<0.45 else 'smirk')); ctx.restore()
@shot('hall_foot')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,850,2.4); bg(ctx,'hallway')
    A(ctx,'noah',860,1060,1.0,t,face=0.4,pose='down',mouth=0)
    jump=math.sin(clamp((u-0.4)/0.4)*math.pi)*60 if u>0.4 else 0
    A(ctx,'emma',lerp(1000,1060,clamp((u-0.4)/0.4)),1060-jump,0.96,t,face=-0.4,pose='down',mouth=0)
    ctx.restore()
    if u<0.4: sparkles(ctx,t,880,1000,90,6,color='#ffe8a0')
@shot('hall_blush')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,620,2.2),(980,600,1.5)); hall(ctx,t,dict(face=-0.4,look=(-1,0.2),pose='cover',expr='wide',blush=1.0),dict(face=0.4,look=(1,0),pose='hold',expr='smirk',blush=0.3),ex=1220); ctx.restore()
    hearts(ctx,t,1220,420,120,3)

# ================= DAY 3 =================
def card_icon(ctx,x,y,s,cross=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-90,-58,180,116,14); fill_stroke(ctx,'#4a8ad8',5,'#1a2a5a'); ctx.rectangle(-90,-30,180,24); setc(ctx,'#1a2a5a'); ctx.fill()
    rrect(ctx,-70,14,50,26,4); setc(ctx,'#ffd04a'); ctx.fill()
    if cross: ctx.move_to(-110,-80); ctx.line_to(110,80); ctx.move_to(110,-80); ctx.line_to(-110,80); setc(ctx,'#ff3a4a'); ctx.set_line_width(14); ctx.stroke()
    ctx.restore()
@shot('cafe_queue')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(900,560,1.15)); bg(ctx,'cafe')
    rrect(ctx,820,250,260,170,14); fill_stroke(ctx,'#ffffff',6,'#3a3a4a'); card_icon(ctx,950,335,0.8)
    R=random.Random(8)
    for i in range(9):
        x=1800-i*190; s=R.uniform(0.9,1.1); col=R.choice(['#5a4a7a','#4a5a8a','#7a4a6a','#3a5a6a'])
        setc(ctx,col); ctx.arc(x,1080-200*s,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,1080-150*s,140*s,250*s,46*s); ctx.fill()
        if i%3==1: ctx.move_to(x+40,960); ctx.line_to(x+70,880+math.sin(t*6+i)*20); setc(ctx,col); ctx.set_line_width(24); ctx.stroke()
    ctx.restore(); vignette(ctx,0.4)
@shot('terminal')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(lingrad(0,0,0,H,[(0,'#e8e0f0'),(1,'#c8b8d8')])); ctx.paint()
    if u<0.5:
        z=lerp(1,1.1,u*2); ctx.save(); ctx.translate(960,560); ctx.scale(z,z)
        rrect(ctx,-220,-380,440,760,40); fill_stroke(ctx,'#3a3a4a',8,'#1a1a24')
        rrect(ctx,-170,-320,340,240,16); setc(ctx,'#ff3a4a' if int(lt*3)%2 else '#c82030'); ctx.fill()
        ctx.move_to(-60,-260); ctx.line_to(60,-140); ctx.move_to(60,-260); ctx.line_to(-60,-140); setc(ctx,'#ffffff'); ctx.set_line_width(18); ctx.stroke()
        for r in range(4):
            for c in range(3): rrect(ctx,-150+c*110,-30+r*90,80,64,10); setc(ctx,'#5a5a6a'); ctx.fill()
        ctx.restore()
        card_icon(ctx,1460,400,1.0,cross=1)
    else:
        # coins from sofa
        rrect(ctx,260,520,1400,380,60); fill_stroke(ctx,'#8a4ab8',8,'#4a1a6a')
        rrect(ctx,300,420,1320,180,50); fill_stroke(ctx,'#a06ad0',8,'#4a1a6a')
        k=(u-0.5)*2
        ctx.move_to(800,600); ctx.line_to(1120,600); setc(ctx,'#2a0a3a'); ctx.set_line_width(14); ctx.stroke()
        for (hx,ph) in ((860,0),(1060,1)):
            ellipse(ctx,hx,600-math.sin(t*6+ph)*30,60,80); fill_stroke(ctx,'#ffd8c4',5,'#c8907a')
        R=random.Random(2)
        for i in range(int(18*k)):
            x=R.uniform(600,1300); y0=R.uniform(-200,0); y=min(1000,y0+((lt-D*0.5)*800+R.uniform(0,600))%1200)
            ellipse(ctx,x,y,26,26); fill_stroke(ctx,'#ffd04a',4,'#a87a10')
    vignette(ctx,0.4)
@shot('gps')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a3a5a'),(1,'#0a0a1a')])); ctx.paint()
    ctx.save(); ctx.translate(960,560); ctx.scale(1.05,1.05)
    rrect(ctx,-270,-480,540,960,64); fill_stroke(ctx,'#16161e',10,'#3a3a48')
    rrect(ctx,-240,-445,480,890,40); setc(ctx,'#e8e8ee'); ctx.fill()
    ctx.save(); rrect(ctx,-240,-445,480,890,40); ctx.clip()
    for i in range(-10,11): ctx.move_to(i*48,-460); ctx.line_to(i*48,460); ctx.move_to(-260,i*48); ctx.line_to(260,i*48)
    setc(ctx,'#d0d0da'); ctx.set_line_width(2); ctx.stroke()
    for r in range(3): ctx.arc(0,0,40+((lt*120+r*80)%240),0,6.28); setc(ctx,(0.2,0.5,1,0.4*(1-((lt*120+r*80)%240)/240))); ctx.set_line_width(4); ctx.stroke()
    ctx.restore()
    ctx.arc(0,0,22,0,6.28); fill_stroke(ctx,'#2a7aff',8,'#ffffff')
    # loading spinner at top
    for i in range(8):
        a=i*0.785+lt*6; ctx.arc(math.cos(a)*24,-330+math.sin(a)*24,5,0,6.28); setc(ctx,(0.4,0.4,0.5,(i+1)/8)); ctx.fill()
    ctx.restore()
    # courier silhouette on bike confused
    vignette(ctx,0.5)
def map_scene(ctx,t,ekw,nkw,flip=0.0):
    bg(ctx,'street')
    A(ctx,'noah',820,1060,1.0,t,**dict(dict(pose='hold',hand_obj=big_map(flip)),**nkw))
    A(ctx,'emma',1200,1060,0.96,t,**ekw)
@shot('map_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1000,600,1.3)); map_scene(ctx,t,dict(face=-0.4,look=(-1,0),pose='hips',expr='normal'),dict(face=0.3,look=(0,0.4),expr='half',mouth=0)); ctx.restore()
@shot('map_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,820,560,2.1); map_scene(ctx,t,dict(face=-0.4,pose='hips',expr='normal',mouth=0),dict(face=0.3,look=(1,0),expr='smirk')); ctx.restore()
@shot('map_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1200,620,2.4,shake=3 if lt<0.4 else 0,t=t); map_scene(ctx,t,dict(face=-0.4,look=(-1,0),pose='shout',expr='angry'),dict(face=0.3,mouth=0)); ctx.restore()
@shot('map_noah2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(860,580,2.0),(960,600,1.6)); map_scene(ctx,t,dict(face=-0.4,look=(-1,0),pose='hips',expr='half',mouth=0),dict(face=0.3,look=(1,0),expr='normal')); ctx.restore()
@shot('map_flip')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1000,600,1.5); map_scene(ctx,t,dict(face=-0.4,look=(-1,0),pose='reach' if u<0.5 else 'cover',expr='half' if u<0.5 else 'happy',blush=0.4,mouth=0.4 if u>0.6 else 0),dict(face=0.4,look=(1,0),expr='wide' if u<0.7 else 'happy',mouth=0,blush=0.5 if u>0.6 else 0),flip=clamp((u-0.25)/0.3)); ctx.restore()
@shot('numbers')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1200,620,2.2); map_scene(ctx,t,dict(face=0.0,look=(0.3,-0.6),pose='think',expr='worried'),dict(face=0.3,look=(1,0),expr='smirk',mouth=0),flip=1.0); ctx.restore()
    R=random.Random(int(lt*2))
    for i in range(6):
        x=1180+math.cos(i+lt)*330; y=250+math.sin(i*1.7+lt)*90
        T(ctx,str(R.randint(0,9)) if i%2 else "?",x,y,80,(1,1,1,0.8),HF,outline=(0.2,0.1,0.3),olw=6)
    vignette(ctx,0.4)

# ================= DAY 5 =================
NOTES=[("LOST CAT!","orange, fluffy,","answers to Tom"),("Trading guitar","for batteries",""),("Does anyone know","how the series","ended?!"),("Fresh bread.","Will trade for","candles"),("Grandma Vera","teaches letter","writing!")]
def board(ctx,x,y,s,t,extra_fox=0.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    for k in (-1,1): ctx.rectangle(k*380-15,-40,30,520); setc(ctx,'#6a4a2a'); ctx.fill()
    rrect(ctx,-440,-420,880,440,14); fill_stroke(ctx,'#b8865a',8,'#5a3a1a')
    R=random.Random(4); cols=['#fff6a0','#ffd0e4','#c8f0ff','#d8ffc8','#ffffff']
    for i in range(14):
        nx=-370+(i%7)*122+R.uniform(-15,15); ny=-330+(i//7)*200+R.uniform(-15,15)
        paper_note(ctx,nx,ny+60,110,150,R.choice(cols),[],rot=R.uniform(-0.15,0.15))
        scribble_lines(ctx,nx-40,ny+40,80,3,R,a=0.6,gap=22)
    if extra_fox>0:
        def dr(c): fox(c,0,10,52)
        paper_note(ctx,320,-200,180,200,'#ffffff',[],rot=0.05,drawing=dr) if extra_fox>=1 else None
    ctx.restore()
@shot('square')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(760,560,1.3)); bg(ctx,'square'); board(ctx,760,880,1.0,t)
    R=random.Random(6)
    for i in range(5):
        x=[300,1180,1300,1700,1850][i]; s=0.8; col=R.choice(['#5a4a7a','#4a5a8a','#7a4a6a'])
        setc(ctx,col); ctx.arc(x,1080-200*s,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,1080-150*s,140*s,250*s,46*s); ctx.fill()
    ctx.restore(); vignette(ctx,0.35)
@shot('notes_close')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#c8966a'),(1,'#a8764a')])); ctx.paint()
    R=random.Random(9)
    for i in range(30): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(2,6),0,6.28); setc(ctx,'#8a5a3a',0.4); ctx.fill()
    pan=lerp(0,-260,ease(lt/D))
    ctx.save(); ctx.translate(pan,0)
    cols=['#fff6a0','#ffd0e4','#c8f0ff','#d8ffc8','#ffffff']
    pos=[(360,330,-0.06),(900,300,0.05),(1440,360,-0.03),(620,760,0.04),(1200,780,-0.05)]
    for i,((x,y,r),lines) in enumerate(zip(pos,NOTES)):
        if lt>i*0.35: paper_note(ctx,x,y,440,300,cols[i],[l for l in lines if l],rot=r,size=42)
    ctx.restore(); vignette(ctx,0.5)
@shot('neighbors')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(960,600,1.2)); bg(ctx,'street'); warm(ctx,0.06)
    A(ctx,'mom',760,1060,0.95,t,face=0.5,look=(1,0),pose='wave' if u<0.5 else 'reach',expr='happy',mouth=0.3*abs(math.sin(t*8)))
    A(ctx,'reporter',1160,1060,0.95,t,face=-0.5,look=(-1,0),pose='reach' if u>0.4 else 'down',expr='happy',mouth=0.3*abs(math.sin(t*7+1)))
    ctx.restore()
    if u>0.5: hearts(ctx,t,960,420,140,4,col='#ffb0d8')
@shot('library_full')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,560,1.12)); bg(ctx,'library'); warm(ctx,0.06)
    R=random.Random(12)
    for row,(yy,sc) in enumerate(((900,0.75),(1080,1.0))):
        for i in range(9):
            x=R.uniform(60,W-60); s=sc*R.uniform(0.9,1.1); col=R.choice(['#5a4a7a','#4a5a8a','#7a4a6a','#3a5a6a'])
            setc(ctx,col); ctx.arc(x,yy-200*s,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,yy-150*s,140*s,250*s,46*s); ctx.fill()
            rrect(ctx,x-40*s,yy-120*s,80*s,56*s,6*s); setc(ctx,R.choice(['#c8303a','#3a6ad8','#e8b030','#4a9a5a'])); ctx.fill()
    ctx.restore(); vignette(ctx,0.4)
@shot('grandma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,580,1.1),(1000,600,1.35)); bg(ctx,'square'); warm(ctx,0.06)
    A(ctx,'granny',700,1060,1.0,t,face=0.5,look=(1,0),pose='point',expr='happy',mouth=0.35*abs(math.sin(t*7)))
    R=random.Random(3)
    for i,x in enumerate((1000,1180,1360,1540)):
        s=0.75; col=['#5a4a7a','#4a5a8a','#7a4a6a','#3a5a6a'][i]
        setc(ctx,col); ctx.arc(x,1080-200*s,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,1080-150*s,140*s,250*s,46*s); ctx.fill()
    # small blackboard / landline phone
    rrect(ctx,840,520,230,160,10); fill_stroke(ctx,'#2a4a3a',6,'#5a3a1a')
    ctx.arc(955,600,40,0,6.28); setc(ctx,'#ffffff',0.8); ctx.set_line_width(4); ctx.stroke()
    for k in range(10): a=k*0.628; ctx.arc(955+math.cos(a)*28,600+math.sin(a)*28,5,0,6.28); setc(ctx,'#ffffff',0.8); ctx.fill()
    ctx.restore(); vignette(ctx,0.4)
@shot('emma_note')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1000,600,1.5),(1060,620,1.9)); bg(ctx,'square'); board(ctx,760,880,1.0,t,extra_fox=1.0)
    A(ctx,'emma',1160,1060,0.96,t,face=-0.6,look=(-1,-0.3),pose='clasp',expr='sad')
    ctx.restore(); vignette(ctx,0.45)
@shot('noah_stare')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1250,600,1.7),(1360,600,2.3)); bg(ctx,'square'); board(ctx,760,880,1.0,t,extra_fox=1.0)
    A(ctx,'emma',1100,1060,0.96,t,face=-0.6,look=(-1,-0.3),pose='clasp',expr='sad',mouth=0)
    A(ctx,'noah',1420,1060,1.0,t,face=-0.5,look=(-1,-0.1),pose='down',expr='surprised',mouth=0)
    ctx.restore(); vignette(ctx,0.5)

# ================= DAY 7 =================
def sack(c,hl,hr):
    h=hr or hl
    if h: rrect(c,h[0]-60,h[1]-20,120,140,30); fill_stroke(c,'#c8a070',4,'#6a4a2a'); c.rectangle(h[0]-40,h[1]-34,40,28); fill_stroke(c,'#ffffff',3,'#a8a8b8')
def post(ctx,t,ekw,nkw):
    bg(ctx,'post_hq'); A(ctx,'noah',760,1060,1.0,t,**nkw); A(ctx,'emma',1160,1060,0.96,t,**ekw)
@shot('post_hq')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.25)); post(ctx,t,dict(face=-0.4,look=(-1,0),pose='down',expr='normal',mouth=0),dict(face=0.4,look=(1,0),pose='hold',expr='half',mouth=0,hand_obj=sack)); ctx.restore()
@shot('post_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1160,620,lerp(2.2,2.6,ease_out(clamp(lt/0.4)))); post(ctx,t,dict(face=-0.3,look=(-1,0),pose='shrug',expr='wide'),dict(face=0.4,pose='hold',hand_obj=sack,mouth=0)); ctx.restore()
@shot('post_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,2.4); post(ctx,t,dict(face=-0.4,pose='hips',expr='angry',mouth=0),dict(face=0.3,look=(1,0),pose='hold',expr='smirk',hand_obj=sack)); ctx.restore()
def rider(ctx,key,x,y,s,t,wheel,**kw):
    bike(ctx,x,y+30*s,s*0.85,col='#ff7ab4' if key=='emma' else '#2a8ad8',wheel=wheel)
    A(ctx,key,x-20*s,y-40*s,s,t,sit=True,pose='reach',**kw)
@shot('bike')
def _(ctx,t,lt,D):
    off=(lt*700)%W
    ctx.save(); cam(ctx,960,560,1.0)
    ctx.save(); ctx.translate(-off,0); bg(ctx,'street'); ctx.translate(W,0); bg(ctx,'street'); ctx.restore()
    rider(ctx,'emma',1100,940,0.8,t,lt*8,face=0.6,look=(1,0),expr='happy',mouth=0,blush=0.3)
    rider(ctx,'noah',700,940,0.82,t,lt*8,face=0.6,look=(1,0),expr='smirk',mouth=0)
    ctx.restore()
    speed_lines(ctx,960,540,t,24,alpha=0.25,rin=700)
@shot('delivery')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,580,1.25),(900,600,1.5)); bg(ctx,'doorstep')
    A(ctx,'granny',760,1060,0.95,t,face=0.5,look=(1,0),pose='cover' if u>0.5 else 'reach',expr='happy' if u>0.5 else 'surprised',mouth=0,blush=0.4)
    A(ctx,'emma',1140,1060,0.96,t,face=-0.5,look=(-1,0),pose='reach',expr='happy',mouth=0,hand_obj=(lambda c,hl,hr: envelope(c,hr[0]-60,hr[1]-20,0.25,foxmark=False) if hr else None) if u<0.5 else None)
    ctx.restore()
    if u>0.5:
        k=clamp((u-0.5)*3); ctx.arc(720,560+k*60,7,0,6.28); setc(ctx,(0.6,0.85,1,0.9)); ctx.fill()
        hearts(ctx,t,760,380,120,4)
@shot('puddle')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,640,1.35); bg(ctx,'street'); 
    ellipse(ctx,960,1030,360,50); setc(ctx,'#6a9ad8'); ctx.fill()
    if u<0.35:
        A(ctx,'emma',900,1050-math.sin(u/0.35*math.pi)*40,0.96,t,face=0.2,pose='reachup',expr='wide',mouth=0,lean=-0.2,run=u*3)
        A(ctx,'noah',1240,1060,1.0,t,face=-0.5,look=(-1,0.3),pose='reach',expr='surprised',mouth=0)
    else:
        k=ease(clamp((u-0.35)/0.3))
        ctx.save(); ctx.translate(880,1040); ctx.rotate(-0.3); A(ctx,'emma',0,0,0.9,t,sit=True,face=0.3,pose='reach',expr='smirk' if u>0.6 else 'wide',mouth=0); ctx.restore()
        ctx.save(); ctx.translate(lerp(1240,1060,k),lerp(1060,1050,k)); ctx.rotate(lerp(0,-1.1,k)); A(ctx,'noah',0,0,1.0,t,face=-0.5,pose='reachup',expr='wide',mouth=0); ctx.restore()
        if u>0.55: splash_fx(ctx,1000,1000,clamp((u-0.55)*4))
        if u>0.7: hearts(ctx,t,960,560,200,4,col='#8ad0ff')
    ctx.restore()
@shot('dog')
def _(ctx,t,lt,D):
    off=(lt*800)%W
    ctx.save(); cam(ctx,960,580,1.05)
    ctx.save(); ctx.translate(-off,0); bg(ctx,'street'); ctx.translate(W,0); bg(ctx,'street'); ctx.restore()
    rider(ctx,'noah',1100,940,0.8,t,lt*9,face=-0.3,look=(-1,0),expr='wide',sweat=True,mouth=0)
    rider(ctx,'emma',1450,940,0.78,t,lt*9,face=0.4,look=(-1,0),expr='happy',mouth=0.5*abs(math.sin(t*9)))
    dog(ctx,600+math.sin(lt*1.3)*120,1040,1.0,t)
    ctx.restore()
    warm(ctx,0.08); speed_lines(ctx,960,540,t,20,alpha=0.2,rin=700)
def curb(ctx,t,ekw,nkw):
    bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.3,0.1,0.3),0.1)
    ctx.rectangle(0,960,W,120); setc(ctx,'#8a8098'); ctx.fill()
    A(ctx,'noah',820,1000,0.9,t,sit=True,**nkw); A(ctx,'emma',1060,1000,0.88,t,sit=True,**ekw)
    for x in (780,860,1020,1100): 
        for i in range(2): ctx.arc(x+i*15,780-i*20+((t*60+x)%80),4,0,6.28); setc(ctx,'#8ad0ff',0.7); ctx.fill()
@shot('curb')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(940,640,1.6),(1060,600,2.2)); curb(ctx,t,dict(face=-0.4,look=(-1,0),pose='clasp',expr='happy',blush=0.4),dict(face=0.3,look=(1,0),pose='down',expr='normal',mouth=0)); ctx.restore(); warm(ctx,0.1)
@shot('curb_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,820,590,2.3); curb(ctx,t,dict(face=-0.4,pose='clasp',expr='happy',mouth=0),dict(face=0.4,look=(1,0),pose='down',expr='smirk')); ctx.restore(); warm(ctx,0.1)
@shot('curb_push')
def _(ctx,t,lt,D):
    u=lt/D; push=math.sin(clamp(u/0.4)*math.pi)
    ctx.save(); cam(ctx,940,660,1.7); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.3,0.1,0.3),0.1)
    ctx.rectangle(0,960,W,120); setc(ctx,'#8a8098'); ctx.fill()
    ctx.save(); ctx.translate(820-push*30,1000); ctx.rotate(-push*0.15); A(ctx,'noah',0,0,0.9,t,sit=True,face=0.4,look=(1,0),pose='down',expr='happy',mouth=0,blush=0.5); ctx.restore()
    ctx.save(); ctx.translate(1060-push*40,1000); ctx.rotate(-push*0.12); A(ctx,'emma',0,0,0.88,t,sit=True,face=-0.4,look=(-1,0),pose='shrug' if push>0.2 else 'clasp',expr='happy',mouth=0,blush=0.5); ctx.restore()
    ctx.restore(); warm(ctx,0.12)
    if u>0.4: sparkles(ctx,t,820,560,120,6,color='#ffe8a0')

# ================= DAY 10 =================
@shot('follow')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,560,1.0); bg(ctx,'street'); overlay_tint(ctx,(0.6,0.25,0.4),0.25)
    rider(ctx,'noah',lerp(700,2300,ease(clamp(u/0.6))),940,0.8,t,lt*8,face=0.6,look=(1,0),expr='normal',mouth=0)
    if u>0.35: rider(ctx,'emma',lerp(-300,1100,ease(clamp((u-0.35)/0.6))),940,0.78,t,lt*8,face=0.6,look=(1,0),expr='determined',mouth=0)
    else:
        # Emma peeks from tree/side
        A(ctx,'emma',160,1060,0.9,t,face=0.6,look=(1,0),pose='cover',expr='surprised',mouth=0)
    ctx.restore(); vignette(ctx,0.4)
def obs_eve_two(ctx,t,ekw,nkw,ex=1180,nx=900):
    bg(ctx,'obs_eve')
    A(ctx,'noah',nx,960,0.8,t,sit=True,**nkw); A(ctx,'emma',ex,1010,0.78,t,**ekw)
@shot('obs_caught')
def _(ctx,t,lt,D):
    k=ease_out(clamp(lt/0.6))
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1040,640,1.4)); obs_eve_two(ctx,t,dict(face=-0.4,look=(-1,0),pose='point',expr='smirk'),dict(face=0.2 if lt<0.5 else 0.5,look=(1,0) if lt>0.5 else (0,-0.2),pose='down',expr='wide' if lt<1.2 else 'normal',mouth=0),ex=lerp(1600,1180,k)); ctx.restore(); vignette(ctx,0.45)
@shot('obs_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,900,640,2.4); obs_eve_two(ctx,t,dict(face=-0.4,pose='hips',mouth=0),dict(face=0.3,look=(1,0),pose='clasp',expr='normal')); ctx.restore(); vignette(ctx,0.5)
@shot('obs_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1180,660,2.4); obs_eve_two(ctx,t,dict(face=-0.4,look=(-1,0.2),pose='hips',expr='surprised'),dict(face=0.3,mouth=0)); ctx.restore(); vignette(ctx,0.5)
@shot('obs_noah2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,640,2.2),(900,640,2.7)); obs_eve_two(ctx,t,dict(face=-0.4,pose='hips',mouth=0),dict(face=0.1,look=(0.4,-0.3),pose='clasp',expr='half',blush=0.3)); ctx.restore(); vignette(ctx,0.55)
@shot('obs_freeze')
def _(ctx,t,lt,D):
    u=lt/D; z=lerp(2.0,3.0,ease_out(clamp(lt/0.4)))
    ctx.save(); cam(ctx,1180,620,z); obs_eve_two(ctx,t,dict(face=-0.2,look=(-0.4,0),pose='cover',expr='wide',blush=0.7),dict(face=0.3,mouth=0)); ctx.restore()
    if u<0.4:
        p=(lt*1.2)%1; ctx.set_source(radgrad(960,540,100,900,[(0,(1,0.4,0.6,0)),(1,(1,0.4,0.6,0.35*(1-p)))])); ctx.paint()
    vignette(ctx,0.6)

# ================= DAY 15 =================
def roof(ctx,t,ekw,nkw,star=0.0):
    bg(ctx,'rooftop'); overlay_tint(ctx,(0.02,0.02,0.15),0.25); stars(ctx,t,200,seed=7)
    if star>0:
        k=star; x0,y0=1500,120; x=lerp(x0,600,k); y=lerp(y0,380,k)
        ctx.move_to(x,y); ctx.line_to(x+260*(1-k*0.5),y-110*(1-k*0.5)); ctx.set_source(lingrad(x,y,x+260,y-110,[(0,(1,1,0.9,0.9)),(1,(1,1,0.9,0))])); ctx.set_line_width(6); ctx.stroke()
        ctx.set_source(radgrad(x,y,2,40,[(0,(1,1,0.9,1)),(1,(1,1,0.9,0))])); ctx.arc(x,y,40,0,6.28); ctx.fill()
    A(ctx,'noah',820,1000,0.9,t,sit=True,**nkw); A(ctx,'emma',1080,1000,0.88,t,sit=True,**ekw)
@shot('roof_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,700,1.25),(960,420,1.0)); roof(ctx,t,dict(face=-0.2,look=(-0.2,-1),pose='clasp',expr='happy',mouth=0),dict(face=0.2,look=(0.2,-1),pose='down',expr='normal',mouth=0)); ctx.restore(); vignette(ctx,0.4)
@shot('roof_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1080,600,2.2),(1080,590,2.5)); roof(ctx,t,dict(face=-0.3,look=(-0.4,0.2),pose='clasp',expr='sad',blush=0.3),dict(face=0.4,pose='down',mouth=0)); ctx.restore(); vignette(ctx,0.5)
@shot('roof_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,820,590,2.4); roof(ctx,t,dict(face=-0.4,pose='clasp',expr='sad',mouth=0),dict(face=0.4,look=(1,0),pose='down',expr='worried')); ctx.restore(); vignette(ctx,0.5)
@shot('roof_emma2')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1080,590,2.4),(1080,580,2.7)); roof(ctx,t,dict(face=-0.2,look=(0,0.4),pose='cover' if u>0.75 else 'clasp',expr='sad' if u<0.75 else 'happy',blush=0.5),dict(face=0.4,mouth=0)); ctx.restore()
    k=clamp((u-0.3)/0.5); ctx.arc(1110,560+k*120,8,0,6.28); setc(ctx,(0.6,0.85,1,0.9*(k>0))); ctx.fill()
    vignette(ctx,0.55)
@shot('roof_noah2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,820,590,2.4); roof(ctx,t,dict(face=-0.4,pose='clasp',mouth=0),dict(face=0.4,look=(1,0),pose='down',expr='smirk',blush=0.2)); ctx.restore(); vignette(ctx,0.5)
@shot('roof_laugh')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,950,640,1.7); roof(ctx,t,dict(face=-0.4,look=(-1,0),pose='cover',expr='happy',mouth=0.5*abs(math.sin(t*10)),blush=0.5),dict(face=0.4,look=(1,0),pose='down',expr='happy',mouth=0.3*abs(math.sin(t*9)),blush=0.3)); ctx.restore()
    hearts(ctx,t,950,420,160,3,col='#ffb0d8'); vignette(ctx,0.45)
@shot('roof_almost')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(820,590,2.4),(820,580,2.9)); roof(ctx,t,dict(face=-0.4,pose='clasp',mouth=0),dict(face=0.4,look=(1,0),pose='clasp',expr='worried',blush=0.8,sweat=True)); ctx.restore()
    heartbeat_k=abs(math.sin(lt*7)); ctx.set_source(radgrad(960,540,200,1000,[(0,(1,0.3,0.5,0)),(1,(1,0.3,0.5,0.2*heartbeat_k))])); ctx.paint()
    vignette(ctx,0.6)
@shot('roof_star')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,560,1.05); roof(ctx,t,dict(face=0.3,look=(0.6,-1),pose='reachup' if u>0.3 else 'clasp',expr='wide',mouth=0.6 if 0.3<u<0.6 else 0),dict(face=0.3,look=(0.6,-0.6),pose='down',expr='half',mouth=0),star=clamp(u/0.6)); ctx.restore(); vignette(ctx,0.4)
@shot('roof_sad')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(820,590,2.3),(820,590,2.6)); roof(ctx,t,dict(face=0.3,look=(0.5,-1),pose='reachup',expr='happy',mouth=0),dict(face=0.1,look=(0,0.6),pose='down',expr='sad',blink=0.0,mouth=0)); ctx.restore(); vignette(ctx,0.55)

# ================= DAY 20 =================
def fox_notebook(ctx,x,y,s,t,k=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-520,-340,1040,680,18); setc(ctx,'#e86a1a'); ctx.fill()
    for side in (-1,1):
        ctx.save(); ctx.scale(side,1); rrect(ctx,8,-320,490,640,10); setc(ctx,'#fffaf0'); ctx.fill(); ctx.restore()
    ctx.rectangle(-6,-330,12,660); setc(ctx,'#1a1a2a',0.4); ctx.fill()
    fox(ctx,-255,-20,190)
    # printed chat pages on right
    R=random.Random(3); yy=-280
    for i in range(int(7*k)):
        side=i%2; w=R.uniform(220,360); bx=40 if side==0 else 470-w
        rrect(ctx,bx,yy,w,58,20); setc(ctx,'#e8e8f0' if side==0 else '#ffc0dc'); ctx.fill()
        rrect(ctx,bx+20,yy+22,w-40,12,6); setc(ctx,'#6a6a8a',0.6); ctx.fill(); yy+=80
    ctx.restore()
@shot('room_wait')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1000,620,1.4)); bg(ctx,'genius_room'); warm(ctx,0.05)
    A(ctx,'emma',820,1060,0.96,t,face=0.5,look=(1,0.5) if u>0.6 else (0.3,0),pose='hold' if u<0.4 else 'cover',expr='normal' if u<0.4 else 'wide',mouth=0,hand_obj=(lambda c,hl,hr: envelope(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2,0.25,foxmark=False) if hl and hr else None) if u<0.4 else None)
    # notebook falls from desk
    k=ease(clamp((u-0.45)/0.25))
    if k<1: closed_notebook(ctx,lerp(1180,1200,k),lerp(640,1010,k),0.3,rot=k*1.4,col='#e86a1a')
    else:
        ctx.save(); ctx.translate(1200,1010); ctx.scale(1,0.35); fox_notebook(ctx,0,0,0.22,t); ctx.restore()
    ctx.restore(); vignette(ctx,0.4)
@shot('fox_pages')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a2a3a'),(1,'#0a060c')])); ctx.paint()
    z=lerp(0.9,1.08,ease(lt/D)); fox_notebook(ctx,960,560,z,t,k=clamp(lt/(D*0.7)))
    vignette(ctx,0.6)
def noah_room(ctx,t,ekw,nkw,nx=1500,ex=800,apples=0.0,door=True):
    bg(ctx,'genius_room'); warm(ctx,0.05)
    if door:
        rrect(ctx,1340,300,330,760,6); setc(ctx,'#2a1a10'); ctx.fill()
    if nkw is not None: A(ctx,'noah',nx,1060,1.0,t,**nkw)
    if ekw is not None: A(ctx,'emma',ex,1060,0.96,t,**ekw)
    if apples>0:
        for i in range(6):
            k=clamp(apples*1.3-i*0.08); x=nx+lerp(0,-150-i*90,ease_out(k)); y=lerp(760,1040,min(1,k*2))
            apple(ctx,x,y-abs(math.sin(k*9))*30*(1-k),28,k*8)
@shot('door_apples')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1300,600,1.3),(1250,640,1.6))
    noah_room(ctx,t,dict(face=0.6,look=(1,0),pose='hold',expr='surprised',mouth=0,hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+30,0.22,col='#e86a1a') if hl and hr else None),
              dict(face=-0.1,look=(-0.5,0.3),pose='hold' if u<0.25 else 'down',expr='wide',mouth=0,hand_obj=(lambda c,hl,hr: (rrect(c,(hl[0]+hr[0])/2-70,(hl[1]+hr[1])/2-40,140,110,20),fill_stroke(c,'#e8d8b0',4,'#8a7a5a')) if hl and hr else None) if u<0.25 else None),apples=clamp((u-0.22)/0.7))
    ctx.restore(); vignette(ctx,0.45)
NB=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+30,0.22,col='#e86a1a') if hl and hr else None
def conf_e(ctx,t,lt,D,expr,pose,z=(2.3,2.6),shake=0):
    ctx.save(); cam(ctx,800,620,lerp(z[0],z[1],ease(lt/D)),shake=shake,t=t); noah_room(ctx,t,dict(face=0.5,look=(1,0),pose=pose,expr=expr,hand_obj=NB if pose=='hold' else None),dict(face=-0.4,pose='down',expr='sad',mouth=0),apples=1.0); ctx.restore(); vignette(ctx,0.55)
def conf_n(ctx,t,lt,D,expr,pose='down',z=(2.3,2.6),blush=0.0):
    ctx.save(); cam(ctx,1500,620,lerp(z[0],z[1],ease(lt/D))); noah_room(ctx,t,dict(face=-0.4,look=(-1,0),pose='hold',expr='angry',mouth=0,hand_obj=NB),dict(face=-0.4,look=(-1,0.2),pose=pose,expr=expr,blush=blush),apples=1.0); ctx.restore(); vignette(ctx,0.55)
S['conf_emma']=lambda ctx,t,lt,D: conf_e(ctx,t,lt,D,'wide','hold')
S['conf_noah']=lambda ctx,t,lt,D: conf_n(ctx,t,lt,D,'worried','reach')
S['conf_emma2']=lambda ctx,t,lt,D: conf_e(ctx,t,lt,D,'angry','shout',(2.0,2.5),shake=2)
S['conf_noah2']=lambda ctx,t,lt,D: conf_n(ctx,t,lt,D,'sad','clasp')
S['conf_emma3']=lambda ctx,t,lt,D: conf_e(ctx,t,lt,D,'sad','hold',(2.5,2.7))
S['conf_noah3']=lambda ctx,t,lt,D: conf_n(ctx,t,lt,D,'sad','clasp',(2.2,2.5))
S['conf_noah4']=lambda ctx,t,lt,D: conf_n(ctx,t,lt,D,'worried','clasp',(2.5,2.9),blush=0.5)
@shot('conf_leave')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1200,600,1.3)
    noah_room(ctx,t,None if u>0.3 else dict(face=0.6,run=lt*2,pose='down',expr='sad',mouth=0),dict(face=0.3,look=(-0.5,0.5),pose='down',expr='sad',mouth=0),nx=1150,ex=lerp(800,1500,clamp(u/0.3)) if u<0.3 else 800,apples=1.0)
    ctx.restore()
    if 0.3<u<0.36: overlay_tint(ctx,(1,1,1),0.15)
    overlay_tint(ctx,(0.05,0.05,0.2),0.25*clamp((u-0.35)*2)); vignette(ctx,0.6)

# ================= DAY 25 =================
@shot('doormat')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,820,1.8)); bg(ctx,'doorstep'); warm(ctx,0.05)
    envelope(ctx,960,920,0.32,rot=-0.06)
    if u>0.5: envelope(ctx,1020,930,0.32,rot=0.1)
    if u>0.75: envelope(ctx,900,945,0.32,rot=-0.15)
    ctx.restore(); vignette(ctx,0.4)
def letter_scene(ctx,t,lt,D,lines,emma_expr,extra=None):
    u=lt/D
    if u<0.22:
        ctx.save(); camlerp(ctx,lt,D*0.22,(700,700,1.6),(700,680,1.8)); emma_room(ctx,t,dict(face=0.3,look=(0.4,0.6),pose='hold',expr=emma_expr,mouth=0,blush=0.4,hand_obj=lambda c,hl,hr: envelope(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+20,0.28) if hl and hr else None),night_k=0.0); ctx.restore()
        vignette(ctx,0.4); return
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffe0ec'),(1,'#f0b8d0')])); ctx.paint()
    letter(ctx,900,560,1.05,lines,rot=-0.03,k=clamp((u-0.22)/0.6))
    if extra: extra(ctx,t,u)
    vignette(ctx,0.4)
def slipper_cat(ctx,t,u):
    if u<0.55: return
    k=ease_out(clamp((u-0.55)/0.25)); x=lerp(2100,1560,k)
    cat(ctx,x,1010,0.75)
    ellipse(ctx,x-150,925,48,22); fill_stroke(ctx,'#ff7ab4',4,'#a43a6a')
S['letter1']=lambda ctx,t,lt,D: letter_scene(ctx,t,lt,D,["День первый.","Прости.","Яблоки тоже","передают извинения."],'sad',lambda c,t,u: [apple(c,1560+i*90,900+(i%2)*40,40,0.2*i) for i in range(3)] if u>0.5 else None)
S['letter3']=lambda ctx,t,lt,D: letter_scene(ctx,t,lt,D,["День третий.","Я научил твоего кота","приносить тапок.","Это заняло 4 часа.","Он меня ненавидит."],'smirk',slipper_cat)
S['letter5']=lambda ctx,t,lt,D: letter_scene(ctx,t,lt,D,["День пятый.","Жду на обсерватории","в шесть. Как всегда.","Но теперь не Лунный Лис.","Просто Ноа."],'happy')
@shot('town_bye')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(760,560,1.25),(960,540,1.0)); bg(ctx,'square'); overlay_tint(ctx,(0.8,0.4,0.3),0.22); board(ctx,760,880,1.0,t)
    R=random.Random(6)
    for i in range(6):
        x=[300,1180,1300,1500,1700,1850][i]; s=0.8; col=R.choice(['#5a4a7a','#4a5a8a','#7a4a6a'])
        setc(ctx,col); ctx.arc(x,1080-200*s,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,1080-150*s,140*s,250*s,46*s); ctx.fill()
        if i%2==0: ctx.move_to(x+40,960); ctx.line_to(x+80,820+math.sin(t*3+i)*30); setc(ctx,col); ctx.set_line_width(22); ctx.stroke()
    ctx.restore()
    # floating paper letters
    R=random.Random(2)
    for i in range(10):
        x=(R.uniform(0,W)+lt*R.uniform(30,80))%W; y=(R.uniform(0,H)-lt*R.uniform(30,70))%H
        envelope(ctx,x,y,0.12,rot=math.sin(t+i)*0.3,foxmark=False)
    warm(ctx,0.08); vignette(ctx,0.45)

# ================= DAY 30 =================
@shot('wait30')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(900,680,1.5)); bg(ctx,'obs_night')
    A(ctx,'noah',900,960,0.8,t,sit=True,face=0.2,look=(0.3,0.5),pose='clasp',expr='sad',mouth=0)
    ctx.restore()
    # time card top-right (clock icon only + times)
    tm=["18:00","19:00","20:00","21:00","21:40"][min(4,int(u*5))]
    rrect(ctx,1560,60,300,100,20); setc(ctx,(0,0,0,0.45)); ctx.fill(); T(ctx,tm,1710,132,64,'#ffe8a0',HF)
    vignette(ctx,0.5)
def obs30(ctx,t,ekw,nkw,ex=1160,nx=880,lights=0.0):
    bg(ctx,'obs_night')
    if lights>0:
        R=random.Random(21)
        for i in range(160):
            x=R.uniform(0,W); y=R.uniform(760,1000); ph=R.uniform(0,1)
            if ph<lights:
                a=clamp((lights-ph)*4)
                ctx.set_source(radgrad(x,y,1,16,[(0,(0.7,0.9,1,0.9*a)),(1,(0.7,0.9,1,0))])); ctx.arc(x,y,16,0,6.28); ctx.fill()
                rise=(t*40+R.uniform(0,400))%400*lights
                ctx.arc(x+math.sin(t+i)*10,y-rise,3,0,6.28); setc(ctx,(0.8,0.95,1,0.6*a*(1-rise/400))); ctx.fill()
    A(ctx,'noah',nx,1000,0.62,t,**nkw); A(ctx,'emma',ex,1000,0.6,t,**ekw)
@shot('arrive')
def _(ctx,t,lt,D):
    k=ease_out(clamp(lt/1.0))
    ctx.save(); camlerp(ctx,lt,D,(960,640,1.2),(1080,700,1.9)); obs30(ctx,t,dict(face=-0.4,look=(-1,0),pose='hold',expr='sad',blush=0.3,walk=lt*1.5 if k<1 else None,hand_obj=phone_dark),dict(face=0.5,look=(1,0),pose='down',expr='surprised',mouth=0),ex=lerp(1500,1160,k)); ctx.restore(); vignette(ctx,0.5)
@shot('arrive_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,880,700,2.3); obs30(ctx,t,dict(face=-0.4,pose='hold',mouth=0,hand_obj=phone_dark),dict(face=0.4,look=(1,0),pose='down',expr='smirk',blush=0.3)); ctx.restore(); vignette(ctx,0.5)
@shot('lights_on')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,700,1.1),(960,620,1.0)); obs30(ctx,t,dict(face=-0.2,look=(0,1),pose='hold',expr='wide',mouth=0,hand_obj=phone_in if u>0.45 else phone_dark),dict(face=0.2,look=(0,1),pose='down',expr='wide',mouth=0),lights=ease(clamp((u-0.35)/0.5)))
    ctx.restore()
    rrect(ctx,1560,60,300,100,20); setc(ctx,(0,0,0,0.45)); ctx.fill(); T(ctx,"21:47",1710,132,64,'#ffe8a0',HF)
    if 0.35<u<0.42: overlay_tint(ctx,(0.8,0.95,1),0.35)
    vignette(ctx,0.45)
@shot('notif')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a2a5a'),(1,'#06061a')])); ctx.paint()
    phone_ui(ctx,960,560,1.0,lt,'notif',notifs=clamp(lt/(D*0.75)),vib=1.0 if lt<D*0.75 else 0,t=t)
    vignette(ctx,0.5)
@shot('noah_phone')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(900,700,1.8),(880,690,2.4)); obs30(ctx,t,dict(face=-0.4,look=(-1,0.2),pose='clasp',expr='worried',mouth=0),dict(face=0.1,look=(0.2,0.8),pose='hold',expr='surprised',mouth=0,hand_obj=phone_in),lights=1.0); ctx.restore()
    if u<0.3: vibe_arcs(ctx,960,640,t,1.4)
    vignette(ctx,0.5)
@shot('msg_reveal')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a1a3a'),(1,'#06040c')])); ctx.paint()
    phone_ui(ctx,960,620,lerp(1.0,1.15,ease(lt/D)),lt,'msg',msg_k=0.0)
    vignette(ctx,0.6)
@shot('msg_text')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a1a3a'),(1,'#06040c')])); ctx.paint()
    phone_ui(ctx,960,540,1.15,lt,'msg',msg_k=clamp(lt/(D*0.9)))
    vignette(ctx,0.6)
def tw(ctx,t,lt,D,who,ekw,nkw,z=(2.3,2.6)):
    x=880 if who=='n' else 1160
    ctx.save(); cam(ctx,x,700,lerp(z[0],z[1],ease(lt/D))); obs30(ctx,t,ekw,nkw,lights=1.0); ctx.restore(); vignette(ctx,0.5)
S['tw_noah']=lambda ctx,t,lt,D: tw(ctx,t,lt,D,'n',dict(face=-0.4,pose='clasp',expr='smirk',mouth=0,blush=0.4),dict(face=0.4,look=(1,0),pose='hold',expr='wide',hand_obj=phone_in))
S['tw_emma']=lambda ctx,t,lt,D: tw(ctx,t,lt,D,'e',dict(face=-0.4,look=(-1,0),pose='clasp',expr='smirk',blush=0.4),dict(face=0.4,pose='hold',mouth=0,hand_obj=phone_in))
S['tw_noah2']=lambda ctx,t,lt,D: tw(ctx,t,lt,D,'n',dict(face=-0.4,pose='clasp',mouth=0),dict(face=0.4,look=(1,0),pose='shrug',expr='surprised'))
S['tw_emma2']=lambda ctx,t,lt,D: tw(ctx,t,lt,D,'e',dict(face=-0.3,look=(-1,0.1),pose='clasp',expr='happy',blush=0.6),dict(face=0.4,pose='down',mouth=0),z=(2.3,2.8))
S['tw_noah3']=lambda ctx,t,lt,D: tw(ctx,t,lt,D,'n',dict(face=-0.4,pose='clasp',mouth=0),dict(face=0.4,look=(1,0),pose='down',expr='happy',blush=0.8),z=(2.4,2.7))
def hand_hold(ctx,t,lt,D,phones=True):
    u=lt/D
    nkw=dict(face=0.5,look=(1,0),pose='reach',expr='happy',mouth=0,blush=0.6)
    ekw=dict(face=-0.5,look=(-1,0),pose='reach',expr='happy',mouth=0,blush=0.6)
    return nkw,ekw
@shot('hands')
def _(ctx,t,lt,D):
    u=lt/D; k=ease(clamp(u/0.6))
    ctx.save(); cam(ctx,1010,700,1.9)
    nkw,ekw=hand_hold(ctx,t,lt,D)
    obs30(ctx,t,ekw,nkw,ex=lerp(1160,1080,k),nx=940,lights=1.0); ctx.restore()
    hearts(ctx,t,1010,330,140,int(5*k)+1)
    vignette(ctx,0.5)
@shot('phones_off')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1010,700,1.6),(960,560,1.0)); nkw,ekw=hand_hold(ctx,t,lt,D)
    obs30(ctx,t,ekw,nkw,ex=1080,nx=940,lights=1.0-0.3*u); ctx.restore()
    vignette(ctx,0.45)
@shot('final_rise')
def _(ctx,t,lt,D):
    u=ease(lt/D)
    ctx.save(); cam(ctx,960,lerp(560,-200,u),lerp(1.0,1.05,u)); 
    ctx.save(); ctx.translate(0,0); obs30(ctx,t,dict(face=-0.5,look=(-1,0),pose='reach',expr='happy',mouth=0,blush=0.6),dict(face=0.5,look=(1,0),pose='reach',expr='happy',mouth=0,blush=0.6),ex=1080,nx=940,lights=0.7); ctx.restore()
    # extend sky above
    ctx.rectangle(0,-1200,W,1200); ctx.set_source(lingrad(0,-1200,0,0,[(0,'#02030f'),(1,'#070a2a')])); ctx.fill()
    R=random.Random(13)
    for i in range(260): ctx.arc(R.uniform(0,W),R.uniform(-1200,0),R.uniform(0.6,2.4),0,6.28); setc(ctx,'#ffffff',0.4+0.4*math.sin(t*2+i)); ctx.fill()
    ctx.restore(); vignette(ctx,0.45)
@shot('final_sky')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#02030f'),(1,'#0a0e34')])); ctx.paint()
    R=random.Random(13)
    for i in range(320): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.6,2.4),0,6.28); setc(ctx,'#ffffff',0.4+0.4*math.sin(t*2+i)); ctx.fill()
    k=ease(clamp(lt/(D*0.7)))
    constellation(ctx,k,col=(1,0.75,0.9))
    # fox constellation small
    if lt>D*0.5: fox(ctx,1600,800,60*ease(clamp((lt-D*0.5)/1.0))+1)
    vignette(ctx,0.4)
@shot('outro')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a2a7a'),(1,'#0a0620')])); ctx.paint()
    stars(ctx,t,140,seed=3)
    k=ease_out(clamp(lt/0.8)); s=0.62*lerp(0.9,1.0,k)
    bw,bh=BANNER.get_width(),BANNER.get_height(); sc=1240/bw*lerp(0.92,1.0,k)
    ctx.save(); ctx.translate(960-bw*sc/2,380-bh*sc/2); ctx.scale(sc,sc); ctx.set_source_surface(BANNER,0,0); ctx.paint_with_alpha(k); ctx.restore()
    T(ctx,"What would you do?",960,780,64,(1,1,1,k),HF)
    T(ctx,"Tell us in the comments",960,860,46,(1,0.75,0.9,k),BF)
    if lt>D*0.55:
        k2=ease_out(clamp((lt-D*0.55)/0.4)); rrect(ctx,960-220,920,440,90,45); setc(ctx,(0.9,0.15,0.3,k2)); ctx.fill(); T(ctx,"SUBSCRIBE",960,980,44,(1,1,1,k2),HF)
    if lt>D-0.8: overlay_tint(ctx,(0,0,0),(lt-(D-0.8))/0.8)
