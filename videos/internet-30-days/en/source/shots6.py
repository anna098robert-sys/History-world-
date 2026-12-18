import cairo, math, random
from shots5 import *
import shots5, bgs6
TL.SPK.update({'L':'lily','V':'vale'})
S=shots5.S
def shot(name):
    def d(f): S[name]=f; return f
    return d

# ================= effects =================
def crack_paths(seed,cx,cy,n=9,L=900):
    R=random.Random(seed); out=[]
    for i in range(n):
        a=R.uniform(0,6.28); pts=[(cx,cy)]; x,y=cx,cy; seg=R.randint(6,10)
        for k in range(seg):
            a+=R.uniform(-0.5,0.5); d=L/seg*R.uniform(0.6,1.4); x+=math.cos(a)*d; y+=math.sin(a)*d*0.7; pts.append((x,y))
        out.append(pts)
    return out
def sky_cracks(ctx,k,cx=960,cy=220,seed=3,n=9,L=1000,col=(0.6,0.95,1)):
    if k<=0: return
    for pts in crack_paths(seed,cx,cy,n,L):
        m=max(2,int(len(pts)*min(1,k)))
        for w,a in ((18,0.18),(8,0.5),(3,1.0)):
            ctx.move_to(*pts[0])
            for p in pts[1:m]: ctx.line_to(*p)
            ctx.set_line_width(w); setc(ctx,(*col,a*min(1,k*2))); ctx.stroke()
    ctx.set_source(radgrad(cx,cy,5,260*min(1,k),[(0,(*col,0.7)),(1,(*col,0))])); ctx.arc(cx,cy,300,0,6.28); ctx.fill()
def pixels_up(ctx,t,k,seed=1,n=60,y0=700,cols=('#ff4fae','#4ad8ff','#b06aff','#ffffff')):
    if k<=0: return
    R=random.Random(seed)
    for i in range(int(n*min(1,k))):
        x=R.uniform(0,W); sp=R.uniform(60,200); ph=R.uniform(0,10); s=R.uniform(8,26)
        y=y0-((t*sp+ph*100)%700)
        setc(ctx,R.choice(cols),R.uniform(0.4,0.9)*min(1,k)); ctx.rectangle(x,y,s,s); ctx.fill()
def embers(ctx,t,n=40,seed=8,col=(1,0.6,0.2)):
    R=random.Random(seed)
    for i in range(n):
        x=R.uniform(0,W)+math.sin(t*R.uniform(0.5,2)+i)*40; y=H-((t*R.uniform(40,120)+R.uniform(0,H))%(H+100))
        ctx.arc(x,y,R.uniform(2,5),0,6.28); setc(ctx,(*col,R.uniform(0.4,0.9))); ctx.fill()
def glitch(ctx,t,k,seed=None):
    if k<=0: return
    tgt=ctx.get_target(); w,h=tgt.get_width(),tgt.get_height()
    snap=cairo.ImageSurface(cairo.FORMAT_RGB24,w,h); c=cairo.Context(snap); c.set_source_surface(tgt,0,0); c.paint()
    R=random.Random(int(t*12) if seed is None else seed)
    ctx.save(); ctx.identity_matrix()
    for i in range(int(4+10*k)):
        y=R.uniform(0,h); bh=R.uniform(8,80)*k; dx=R.uniform(-80,80)*k
        ctx.rectangle(0,y,w,bh); ctx.save(); ctx.clip(); ctx.set_source_surface(snap,dx,0); ctx.paint(); ctx.restore()
        setc(ctx,R.choice([(1,0.2,0.5),(0.2,0.9,1)]),0.18*k); ctx.rectangle(0,y,w,bh); ctx.fill()
    for i in range(int(12*k)):
        s=R.uniform(10,50); setc(ctx,R.choice(['#ff4fae','#4ad8ff','#ffffff','#000000']),0.7); ctx.rectangle(R.uniform(0,w),R.uniform(0,h),s,s*R.uniform(0.3,1)); ctx.fill()
    ctx.restore()
def red_grade(ctx,k=0.25): overlay_tint(ctx,(0.5,0.05,0.05),k)
def lab_grade(ctx,k=0.25): overlay_tint(ctx,(0.0,0.05,0.2),k)

def apoc_scene(ctx,t,crack=1.0,pix=1.0,shake=0):
    bg(ctx,'ruins'); sky_cracks(ctx,crack,cx=980,cy=200)
    pixels_up(ctx,t,pix,y0=720)
def monitors(ctx,t,glitchy=0):
    names=['school_front','hallway','classroom','room','street','cafeteria','street_night','park_night','cafe']
    for r in range(3):
        for c in range(9):
            x=60+c*205; y=110+r*150; nm=names[(r*4+c)%len(names)]
            ctx.save(); ctx.rectangle(x,y,180,112); ctx.clip(); ctx.translate(x,y); ctx.scale(180/W*1.0,112/H)
            bg(ctx,nm); ctx.restore()
            setc(ctx,'#3ab0ff',0.18+0.06*math.sin(t*3+r+c)); ctx.rectangle(x,y,180,112); ctx.fill()
            for sl in range(0,112,6): ctx.rectangle(x,y+sl,180,2); setc(ctx,'#000000',0.18); ctx.fill()
def tank(ctx,x,y,s,t,body=True,glow=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.set_source(radgrad(0,-300,40,700,[(0,(0.3,1,0.9,0.35*glow)),(1,(0.3,1,0.9,0))])); ctx.arc(0,-300,700,0,6.28); ctx.fill()
    rrect(ctx,-230,-720,460,720,60); ctx.set_source(lingrad(0,-720,0,0,[(0,(0.2,0.8,0.75,0.45)),(1,(0.1,0.5,0.6,0.6))])); ctx.fill()
    if body:
        bob=math.sin(t*1.2)*12
        ctx.save(); ctx.translate(0,-110+bob); A(ctx,'noah_tank',0,0,0.72,t,pose='down',expr='normal',mouth=0,blink=0,face=0); ctx.restore()
        for i,wx in enumerate((-60,-20,30,70)):
            ctx.move_to(wx,-720); ctx.curve_to(wx+20,-620,wx*1.2,-560,wx*0.5,-520+bob); ctx.set_line_width(5); setc(ctx,'#1a2a30',0.8); ctx.stroke()
    R=random.Random(2)
    for i in range(18):
        bx=R.uniform(-200,200); by=-((t*R.uniform(60,140)+R.uniform(0,700))%700); ctx.arc(bx,by,R.uniform(4,10),0,6.28); setc(ctx,'#e0ffff',0.5); ctx.fill()
    rrect(ctx,-230,-720,460,720,60); setc(ctx,'#bff8ff',0.9); ctx.set_line_width(8); ctx.stroke()
    ctx.rectangle(-170,-690,24,640); setc(ctx,'#ffffff',0.25); ctx.fill()
    rrect(ctx,-270,-30,540,90,16); fill_stroke(ctx,'#1a2438',6,'#4ad8ff')
    rrect(ctx,-270,-790,540,90,16); fill_stroke(ctx,'#1a2438',6,'#4ad8ff')
    ctx.restore()
def silver_key(ctx,x,y,s,rot=0,glow=0.5):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    if glow>0: ctx.set_source(radgrad(0,0,10,200,[(0,(0.7,0.95,1,0.6*glow)),(1,(0.7,0.95,1,0))])); ctx.arc(0,0,200,0,6.28); ctx.fill()
    ctx.arc(-70,0,46,0,6.28); ctx.arc_negative(-70,0,22,6.28,0); setc(ctx,'#d8e2ee'); ctx.fill()
    ctx.arc(-70,0,46,0,6.28); setc(ctx,'#6a7a8a'); ctx.set_line_width(5); ctx.stroke()
    rrect(ctx,-28,-12,140,24,6); fill_stroke(ctx,'#d8e2ee',5,'#6a7a8a')
    for bx in (70,96): ctx.rectangle(bx,10,16,26); setc(ctx,'#d8e2ee'); ctx.fill_preserve(); setc(ctx,'#6a7a8a'); ctx.set_line_width(4); ctx.stroke()
    ctx.restore()
def phone_screen(ctx,msgs,lt,x=960,y=540,s=1.0,glitchy=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-260,-470,520,940,60); fill_stroke(ctx,'#14141c',10,'#2a2a34')
    rrect(ctx,-230,-430,460,860,36); setc(ctx,'#101826'); ctx.fill()
    text(ctx,"Unknown Number",0,-370,36,'#ffffff',font="Fredoka Light")
    ctx.arc(0,-300,30,0,6.28); setc(ctx,'#3a4456'); ctx.fill(); text(ctx,"?",0,-286,40,'#ffffff',font="Fredoka Light")
    yy=-200
    for i,(m,at) in enumerate(msgs):
        if lt<at: continue
        a=clamp((lt-at)/0.25)
        lines=m.split('|'); hgt=56*len(lines)+30
        rrect(ctx,-200,yy,380,hgt,24); setc(ctx,'#3a3a4c',a); ctx.fill()
        for j,l in enumerate(lines): text(ctx,l,-10,yy+52+j*56,34,(1,0.35,0.4,a) if i==0 else (1,1,1,a),font="Fredoka Light")
        yy+=hgt+26
    ctx.restore()
def hologram(ctx,t,x,y,s,k=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.set_source(radgrad(0,0,10,320,[(0,(0.3,0.9,1,0.3*k)),(1,(0.3,0.9,1,0))])); ctx.arc(0,0,320,0,6.28); ctx.fill()
    setc(ctx,(0.4,0.95,1,0.85*k)); ctx.set_line_width(3)
    ctx.arc(0,0,200,0,6.28); ctx.stroke()
    for i in range(6):
        a=t*0.6+i*math.pi/6; ctx.save(); ctx.scale(abs(math.cos(a))+0.02,1); ctx.arc(0,0,200,0,6.28); ctx.restore(); ctx.stroke()
    for yy in (-120,-60,0,60,120):
        r=math.sqrt(200**2-yy**2); ctx.save(); ctx.translate(0,yy); ctx.scale(1,0.25); ctx.arc(0,0,r,0,6.28); ctx.restore(); ctx.stroke()
    ctx.restore()
def bed(ctx,x,y,s=1.0,flip=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(-s if flip else s,s)
    rrect(ctx,-330,-60,660,120,18); fill_stroke(ctx,'#ffffff',6,'#9ab0b8')
    ctx.rectangle(-320,60,20,120); ctx.rectangle(300,60,20,120); setc(ctx,'#8a9aa4'); ctx.fill()
    rrect(ctx,-360,-250,40,330,10); fill_stroke(ctx,'#c8d4da',5,'#8a9aa4')
    ctx.restore()
def blanket(ctx,x,y,w=520,col='#9ad0e0'):
    rrect(ctx,x-w/2,y,w,180,30); fill_stroke(ctx,col,6,'#6a9aac')
    for i in range(3): ctx.move_to(x-w/2+40+i*150,y+30); ctx.line_to(x-w/2+90+i*150,y+160); setc(ctx,'#7ab0c4',0.6); ctx.set_line_width(4); ctx.stroke()
def heart_monitor(ctx,t,x=300,y=325,flat=False):
    ctx.save(); ctx.rectangle(x-110,y-75,220,150); ctx.clip()
    setc(ctx,'#0a1a14'); ctx.paint()
    ctx.move_to(x-110,y)
    for i in range(0,221,4):
        xx=x-110+i; ph=((i/220)+t*0.6)%1
        v=0 if flat else (-60 if 0.48<ph<0.5 else (40 if 0.5<ph<0.52 else 0))
        ctx.line_to(xx,y+v)
    setc(ctx,'#4aff8a'); ctx.set_line_width(4); ctx.stroke(); ctx.restore()

# ================= COLD OPEN =================
@shot('apoc_wide')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.0),(960,560,1.18),shake=6,t=t); apoc_scene(ctx,t,crack=ease(clamp(u*1.4)),pix=u)
    A(ctx,'emma',960,1060,0.55,t,face=0,pose='down',expr='wide',mouth=0)
    ctx.restore(); embers(ctx,t); red_grade(ctx,0.12); vignette(ctx,0.6)
    if lt<0.6: overlay_tint(ctx,(0,0,0),1-lt/0.6)
@shot('apoc_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,520,2.4),(960,500,2.8),shake=4,t=t); apoc_scene(ctx,t,crack=1,pix=0.6)
    A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0.2,-0.6),pose='clasp',expr='worried',sweat=True,mouth=0)
    ctx.restore(); embers(ctx,t,60); red_grade(ctx,0.15); vignette(ctx,0.6)
@shot('apoc_city')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(700,420,1.3),(1200,420,1.3),shake=10,t=t); apoc_scene(ctx,t,crack=1,pix=1)
    R=random.Random(9)
    for i in range(5):  # buildings dissolving
        bx=200+i*380; k=clamp(u*1.6-i*0.15)
        for j in range(int(40*k)):
            setc(ctx,R.choice(['#ff4fae','#4ad8ff','#b06aff']),0.8); s=R.uniform(10,22)
            ctx.rectangle(bx+R.uniform(-80,80),500-R.uniform(0,1)*300*k-j*4,s,s); ctx.fill()
    ctx.restore(); embers(ctx,t,60); glitch(ctx,t,0.35*(int(t*5)%3==0)); red_grade(ctx,0.1); vignette(ctx,0.5)
@shot('apoc_noah')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,700,1.0),(960,560,1.6)); apoc_scene(ctx,t,crack=1,pix=1)
    ctx.move_to(700,1080); ctx.line_to(820,880); ctx.line_to(1120,870); ctx.line_to(1260,1080); setc(ctx,'#1a0e12'); ctx.fill()
    A(ctx,'noah_dark',960,900,0.95,t,face=0,pose='down',expr='normal',mouth=0,look=(0,0))
    ctx.restore(); embers(ctx,t,50); red_grade(ctx,0.1); vignette(ctx,0.6)
    if u<0.15: flash(ctx,lt,0,0.4,(1,0.3,0.3))
@shot('apoc_noah_close')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,470,lerp(2.6,3.0,ease(lt/D)),shake=3,t=t); apoc_scene(ctx,t,crack=1,pix=0.8)
    A(ctx,'noah_dark',960,1060,1.0,t,face=-0.1,look=(-0.3,0),pose='down',expr='sad')
    ctx.restore(); embers(ctx,t,40); red_grade(ctx,0.12); vignette(ctx,0.65)
@shot('apoc_emma_close')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,480,lerp(2.6,2.9,ease(lt/D)),shake=3,t=t); apoc_scene(ctx,t,crack=1,pix=0.8)
    A(ctx,'emma',960,1060,1.0,t,face=0.15,look=(0.3,0),pose='clasp',expr='sad',sweat=True)
    ctx.restore(); embers(ctx,t,40); red_grade(ctx,0.12); vignette(ctx,0.65)
@shot('apoc_shatter')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,540,lerp(1.0,1.3,u),shake=20*u,t=t); apoc_scene(ctx,t,crack=1,pix=1)
    sky_cracks(ctx,1,cx=960,cy=540,seed=11,n=16,L=1400,col=(1,1,1))
    ctx.restore(); glitch(ctx,t,0.8)
    overlay_tint(ctx,(1,1,1),clamp((u-0.35)/0.4))
@shot('title')
def _(ctx,t,lt,D):
    z=lerp(1.08,1.0,ease(lt/D))
    ctx.save(); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-W/2,-H/2); apoc_scene(ctx,t,crack=1,pix=0.5); ctx.restore()
    setc(ctx,'#0a0206',0.6); ctx.paint(); embers(ctx,t,40)
    a1=ease_out(clamp((lt-0.3)/0.6)); a2=ease_out(clamp((lt-1.0)/0.6))
    for (s_,y,a,col,sz) in (("WHAT IF MY CRUSH WAS THE REASON",470,a1,'#ffffff',92),("THE APOCALYPSE STARTED?",600,a2,'#ff5a4a',112)):
        if a<=0: continue
        ctx.save(); ctx.translate(W/2,y); sc=lerp(1.4,1,a); ctx.scale(sc,sc)
        text(ctx,s_,0,0,sz,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.1,0.0,0.02,a),olw=18); ctx.restore()
    if 1.0<lt<1.25: glitch(ctx,t,0.6)
    if lt<0.5: overlay_tint(ctx,(1,1,1),1-lt/0.5)
    fade(ctx,lt,D,0,0.4)

# ================= SCHOOL =================
def card(ctx,txt,lt,x=960,y=120):
    a=clamp(lt/0.4)
    rrect(ctx,x-260,y-50,520,90,20); setc(ctx,'#1a0e2a',0.8*a); ctx.fill(); text(ctx,txt,x,y+12,46,(1,1,1,a),font="Fredoka Light")
@shot('school_morning')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(900,560,1.1)); bg(ctx,'school_front')
    A(ctx,'lily',1300,1060,0.62,t,face=-0.5,walk=lt,pose='down',expr='happy',mouth=0)
    A(ctx,'emma',lerp(300,820,lt/D),1060,0.66,t,face=0.6,walk=lt,pose='down',expr='normal',mouth=0)
    ctx.restore(); card(ctx,"30 DAYS EARLIER",lt); fade(ctx,lt,D,0.6,0)
@shot('noah_enter')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,520,1.6)); bg(ctx,'hallway')
    A(ctx,'noah',lerp(1300,1000,lt/D),1060,1.0,t,face=-0.5,walk=lt*0.5,pose='down',expr='normal',mouth=0,look=(-0.4,0))
    ctx.restore(); sparkles(ctx,t,1000,500,300,14,color='#ffe8a0',alpha=0.8); vignette(ctx,0.35)
@shot('noah_class')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(1100,600,1.3)); bg(ctx,'classroom')
    A(ctx,'harlan',1500,1060,0.95,t,face=-0.5,pose='point',expr='surprised',mouth=0)
    A(ctx,'emma',600,1080,0.9,t,sit=True,face=0.5,look=(1,0),pose='chin',expr='happy',blush=0.6,mouth=0)
    A(ctx,'noah',1020,1080,0.9,t,sit=True,face=0.4,pose='reachup' if lt>D*0.3 else 'down',expr='smirk',mouth=0)
    ctx.restore()
    if lt>D*0.35: text(ctx,"✓",1100,380,90,'#4aff8a',font="DejaVu Sans")
@shot('noah_sky')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.2),(960,480,1.9)); bg(ctx,'school_front')
    A(ctx,'noah',960,1060,1.0,t,face=0,look=(0,-1),pose='down',expr='normal',mouth=0)
    ctx.restore(); clock_card(ctx,"3:17 PM",lt,col='#ff4a5a')
    if int(t*3)%5==0: glitch(ctx,t,0.15)
@shot('lily_talk')
def _(ctx,t,lt,D):
    c=(760,560,2.0) if SP('lily',t) else (1160,560,2.0)
    ctx.save(); cam(ctx,*c); bg(ctx,'hallway')
    A(ctx,'lily',760,1060,0.96,t,face=0.5,look=(1,0),pose='hips',expr='smirk')
    A(ctx,'emma',1160,1060,0.96,t,face=-0.5,look=(-1,0),pose='clasp',expr='happy',blush=0.7)
    ctx.restore()
@shot('noah_talk')
def _(ctx,t,lt,D):
    c=(760,560,2.0) if SP('noah',t) else ((1160,560,2.0) if SP('emma',t) else (960,600,1.3))
    ctx.save(); cam(ctx,*c); bg(ctx,'library')
    A(ctx,'noah',760,1060,1.0,t,face=0.5,look=(1,0),pose='down',expr='smirk' if lt<D*0.7 else 'happy')
    A(ctx,'emma',1160,1060,0.96,t,face=-0.5,look=(-1,0),pose='cover' if SP('emma',t) else 'clasp',expr='wide',blush=1.0,sweat=SP('emma',t))
    ctx.restore()

# ================= GLITCH =================
@shot('glitch_class')
def _(ctx,t,lt,D):
    u=lt/D; frz=u>0.25
    tt=t if not frz else ctx_freeze(t,lt,D)
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(960,540,1.25)); bg(ctx,'classroom')
    A(ctx,'harlan',1500,1060,0.95,tt,face=-0.5,pose='point',expr='normal',mouth=0)
    A(ctx,'lily',360,1080,0.86,tt,sit=True,face=0.5,pose='write',expr='normal',mouth=0)
    A(ctx,'emma',760,1080,0.9,t,sit=True,face=0.5 if not frz else 0.1,look=(1,0) if not frz else (0,0),pose='down',expr='normal' if not frz else 'wide',mouth=0)
    A(ctx,'noah',1100,1080,0.9,t,sit=True,face=0.3,pose='down',expr='normal',mouth=0)
    px=lerp(200,900,clamp(u/0.25)); py=380-math.sin(clamp(u/0.25)*3)*60
    ctx.save(); ctx.translate(px,py); ctx.rotate(0.2); ctx.move_to(-50,0); ctx.line_to(50,-10); ctx.line_to(-30,24); ctx.close_path(); fill_stroke(ctx,'#ffffff',4,'#8a8a9a'); ctx.restore()
    ctx.restore()
    if frz:
        overlay_tint(ctx,(0.3,0.5,0.9),0.18)
        if 0.25<u<0.32 or int(t*4)%6==0: glitch(ctx,t,0.5)
def ctx_freeze(t,lt,D): return t-lt+D*0.25
@shot('glitch_two')
def _(ctx,t,lt,D):
    sp=SP('noah',t)
    ctx.save(); cam(ctx,*( (1100,560,2.2) if sp else (930,600,1.6) )); bg(ctx,'classroom')
    ft=t-lt
    A(ctx,'lily',360,1080,0.86,ft,sit=True,face=0.5,pose='write',expr='normal',mouth=0,blink=1)
    A(ctx,'emma',760,1080,0.9,t,sit=True,face=0.5,look=(1,0),pose='cover',expr='wide',sweat=True,mouth=0)
    A(ctx,'noah',1100,1080,0.9,t,sit=True,face=-0.5,look=(-1,0),pose='point' if sp else 'down',expr='determined')
    ctx.restore(); overlay_tint(ctx,(0.3,0.5,0.9),0.18)
    if int(t*4)%5==0: glitch(ctx,t,0.3)

# ================= MESSAGES =================
@shot('msg_room')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(1100,600,1.5)); bg(ctx,'room')
    rrect(ctx,150,150,340,430,8); fill_stroke(ctx,'#ff9ad0',6,'#c85a9a'); heart(ctx,320,380,90); setc(ctx,'#ffffff'); ctx.fill()
    A(ctx,'emma',1100,1060,1.0,t,sit=True,face=-0.2,look=(0,0.6),pose='phone',expr='normal',mouth=0)
    ctx.restore(); night(ctx,0.2)
    ctx.set_source(radgrad(1080,760,10,260,[(0,(0.5,0.8,1,0.35)),(1,(0.5,0.8,1,0))])); ctx.paint()
    if lt>D*0.6: text(ctx,"bzzt",1300,640,50,(1,1,1,0.8),font="Pacifico",bold=False)
@shot('msg_1')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a1a3a'),(1,'#06040c')])); ctx.paint()
    phone_screen(ctx,[("DON'T TRUST|NOAH CARTER.",0.2)],lt,s=lerp(0.95,1.05,ease(lt/D)))
@shot('msg_2')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a1a3a'),(1,'#06040c')])); ctx.paint()
    phone_screen(ctx,[("DON'T TRUST|NOAH CARTER.",-1),("HE IS NOT WHO|YOU THINK.",0.3),("FOLLOW HIM.|3:17",D*0.55)],lt,s=1.0)
    if abs(lt-D*0.55)<0.2: glitch(ctx,t,0.4)

# ================= FOLLOW =================
@shot('follow_street')
def _(ctx,t,lt,D):
    off=lt*160
    ctx.save(); cam(ctx,960+off*0.2,600,1.2); bg(ctx,'street')
    A(ctx,'noah',1300+off,1060,0.8,t,face=0.6,walk=lt,pose='down',expr='normal',mouth=0)
    A(ctx,'emma',600+off,1060,0.78,t,face=0.6,walk=lt,pose='clasp',expr='worried',mouth=0)
    ctx.restore(); clock_card(ctx,"3:17 PM",lt,col='#ff4a5a')
@shot('follow_station')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(900,600,1.15),(1250,560,1.4)); bg(ctx,'station')
    A(ctx,'noah',lerp(1100,1330,clamp(u*1.3)),760,0.6,t,face=0.6,walk=lt,pose='down',expr='normal',mouth=0)
    A(ctx,'emma',lerp(300,700,u),1000,0.8,t,face=0.6,walk=lt,pose='clasp',expr='worried',mouth=0)
    ctx.restore()
    fl=0.85+0.15*math.sin(t*23)*(int(t*3)%4==0); overlay_tint(ctx,(0,0,0),1-fl)
@shot('follow_stairs')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,700,1.0),(960,360,1.5)); bg(ctx,'tunnel')
    y=lerp(1180,620,u); s=lerp(1.0,0.45,u)
    A(ctx,'emma',960,y,s,t,face=0,walk=lt,pose='clasp',expr='worried',mouth=0)
    ctx.restore(); vignette(ctx,0.7)
@shot('lab_door')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,320,2.0),(960,300,2.6)); bg(ctx,'tunnel'); ctx.restore()
    vignette(ctx,0.6)
    if lt>D*0.8: overlay_tint(ctx,(1,1,1),(lt-D*0.8)/(D*0.2)*0.8)

# ================= LAB =================
def lab_bg(ctx,t):
    bg(ctx,'lab_deep'); monitors(ctx,t)
@shot('lab_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,560,1.12)); lab_bg(ctx,t)
    tank(ctx,960,860,0.62,t,body=True)
    for i,(x,f) in enumerate(((330,0.5),(620,0.4),(1320,-0.4),(1600,-0.5))):
        A(ctx,'sci' if i%2 else 'vale' if i==0 else 'sci',x,1000,0.62,t,face=f,look=(0,-0.5),pose='write' if i%2 else 'down',expr='normal',mouth=0)
    A(ctx,'emma',1800,1080,0.85,t,face=-0.6,pose='cover',expr='wide',mouth=0)
    ctx.restore(); lab_grade(ctx,0.1); vignette(ctx,0.5)
    if lt<0.4: overlay_tint(ctx,(1,1,1),0.8*(1-lt/0.4))
@shot('lab_screens')
def _(ctx,t,lt,D):
    sp=SP('emma',t)
    ctx.save(); cam(ctx,*((960,330,1.9) if not sp else (1100,420,1.6))); lab_bg(ctx,t)
    if sp: A(ctx,'emma',1100,1060,1.0,t,face=0.0,look=(0,-0.6),pose='cover',expr='wide')
    ctx.restore(); lab_grade(ctx,0.08)
@shot('tank_reveal')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,700,0.85),(960,500,1.25)); lab_bg(ctx,t)
    tank(ctx,960,1000,1.0,t); ctx.restore(); lab_grade(ctx,0.1); vignette(ctx,0.6)
@shot('tank_close')
def _(ctx,t,lt,D):
    z=lerp(2.4,3.2,ease_out(clamp(lt/0.6)))
    ctx.save(); cam(ctx,960,500,z*0.82); lab_bg(ctx,t); tank(ctx,960,1000,1.0,t); ctx.restore()
    lab_grade(ctx,0.1); vignette(ctx,0.7)
    if lt<0.15: flash(ctx,lt,0,0.2)
@shot('two_noahs')
def _(ctx,t,lt,D):
    sp=SP('noah',t)
    ctx.save(); cam(ctx,*((1180,560,1.5) if sp else (1000,600,1.25))); lab_bg(ctx,t)
    tank(ctx,700,1000,0.8,t)
    A(ctx,'emma',1080,1060,0.92,t,face=0.5,look=(1,0),pose='cover',expr='wide',sweat=True,mouth=0)
    A(ctx,'noah',1400,1060,1.0,t,face=-0.5,look=(-1,0),pose='down',expr='determined')
    ctx.restore(); lab_grade(ctx,0.1); vignette(ctx,0.5)
    if lt<0.3: flash(ctx,lt,0,0.25,(0.6,0.9,1))
@shot('vale_enter')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(700,560,1.5),(760,540,1.8)); lab_bg(ctx,t)
    A(ctx,'vale',lerp(300,620,clamp(lt/(D*0.6))),1060,1.0,t,face=0.6,walk=lt if lt<D*0.6 else None,pose='down',expr='normal')
    A(ctx,'emma',1080,1060,0.92,t,face=-0.5,look=(-1,0),pose='clasp',expr='wide',mouth=0)
    ctx.restore(); lab_grade(ctx,0.1)
@shot('vale_explain')
def _(ctx,t,lt,D):
    u=lt/D
    c=(760,500,2.3) if u<0.6 else (960,560,1.4)
    ctx.save(); cam(ctx,*c); lab_bg(ctx,t)
    A(ctx,'vale',760,1060,1.0,t,face=0.4,look=(1,0),pose='point' if u>0.6 else 'clasp',expr='normal')
    A(ctx,'emma',1160,1060,0.92,t,face=-0.5,look=(-1,0),pose='clasp',expr='worried',mouth=0)
    ctx.restore(); lab_grade(ctx,0.1)
    if u>0.6:
        k=clamp((u-0.6)/0.1); glitch(ctx,t,0.25*k)
        text(ctx,"SIMULATION",960,200,110,(0.4,0.95,1,k),font="Fredoka Light",outline=(0,0.1,0.2,k),olw=14)
@shot('emma_shock')
def _(ctx,t,lt,D):
    z=lerp(1.5,2.6,ease_out(clamp(lt/0.5)))
    ctx.save(); cam(ctx,960,520,z); lab_bg(ctx,t)
    A(ctx,'emma',960,1060,1.0,t,face=0,pose='cover',expr='wide',sweat=True)
    ctx.restore(); speed_lines(ctx,960,470,t,40,'#9ae8ff',0.35); lab_grade(ctx,0.1)
@shot('holo')
def _(ctx,t,lt,D):
    sp2=lt>D*0.55
    ctx.save(); cam(ctx,960,560,1.3); lab_bg(ctx,t)
    A(ctx,'vale',600,1060,1.0,t,face=0.5,look=(1,-0.3),pose='point',expr='sad' if sp2 else 'normal')
    A(ctx,'emma',1450,1060,0.92,t,face=-0.5,look=(-1,-0.3),pose='clasp',expr='worried',mouth=0)
    ctx.restore()
    hologram(ctx,t,1000,420,1.0)
    # little hospital bed icon linked to the globe
    a=clamp((lt-0.6)/0.5)
    ctx.save(); ctx.translate(1000,420); setc(ctx,(0.4,0.95,1,a)); ctx.set_line_width(4)
    rrect(ctx,-80,-20,160,40,10); ctx.stroke(); ctx.arc(-50,-36,16,0,6.28); ctx.stroke(); ctx.restore()
    if sp2:
        k=clamp((lt-D*0.55)/0.6); sky_cracks(ctx,k,cx=1000,cy=420,seed=5,n=8,L=300,col=(1,0.3,0.3)); glitch(ctx,t,0.15*k)
    lab_grade(ctx,0.08)
@shot('noah_dark')
def _(ctx,t,lt,D):
    u=lt/D; red=u>0.12
    sp=SP('noah',t)
    ctx.save(); cam(ctx,*((960,460,2.6) if sp else (960,560,1.4))); lab_bg(ctx,t)
    tank(ctx,960,1000,0.9,t,glow=0.4)
    A(ctx,'noah_dark' if red else 'noah',960,1060,1.0,t,face=0,look=(0,0),pose='down',expr='determined')
    ctx.restore(); overlay_tint(ctx,(0.5,0,0.05),0.18*red); vignette(ctx,0.7)
    if 0.1<u<0.2: glitch(ctx,t,0.5)
@shot('emma_ask')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1100,470,2.5); lab_bg(ctx,t)
    A(ctx,'emma',1100,1060,1.0,t,face=-0.3,look=(-1,0),pose='clasp',expr='sad',sweat=True)
    ctx.restore(); lab_grade(ctx,0.12); vignette(ctx,0.5)
@shot('noah_cold')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,860,470,lerp(2.4,2.8,lt/D)); lab_bg(ctx,t)
    A(ctx,'noah_dark',860,1060,1.0,t,face=0.3,look=(1,0),pose='down',expr='half')
    ctx.restore(); overlay_tint(ctx,(0.5,0,0.05),0.15); vignette(ctx,0.7)
    k=clamp((lt-D*0.5)/0.3)
    if k>0: overlay_tint(ctx,(0,0,0),0.3*k*(int(t*6)%2))
@shot('vale_plead')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(760,500,2.0),(760,480,2.4)); lab_bg(ctx,t)
    A(ctx,'vale',760,1060,1.0,t,face=0.4,look=(1,0),pose='clasp',expr='worried')
    ctx.restore(); card(ctx,"TUESDAY · 3:17 PM",lt,x=1500,y=120); lab_grade(ctx,0.12)

# ================= DECISION =================
@shot('roof_night')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,500,1.0),(960,460,1.25)); bg(ctx,'rooftop')
    A(ctx,'emma',960,1060,0.8,t,sit=True,face=0,look=(0,-1),pose='clasp',expr='sad',mouth=0)
    ctx.restore()
    if int(t*2)%4==0: glitch(ctx,t,0.12)
@shot('key_close')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.7:
        ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a2a4a'),(1,'#04060c')])); ctx.paint()
        hand_close(ctx,960,700,1.4,'#ff4fae',rot=0)
        silver_key(ctx,960,560,lerp(1.4,1.6,u),rot=-0.3+0.05*math.sin(t),glow=0.6)
    else:
        ctx.save(); cam(ctx,1700,440,1.1); bg(ctx,'lab_deep'); monitors(ctx,t); tank(ctx,1700,1000,0.9,t,glow=0.2); ctx.restore()
        overlay_tint(ctx,(0,0,0),0.35); vignette(ctx,0.8)
@shot('emma_think')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,470,lerp(2.4,2.7,lt/D)); bg(ctx,'rooftop')
    A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0.3,-0.4),pose='clasp',expr='sad',blush=0.3)
    ctx.restore(); night(ctx,0.1)

# ================= THE END =================
@shot('clock_316')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a0a14'),(1,'#050206')])); ctx.paint()
    s=lerp(1.0,1.15,ease(lt/D)); ctx.save(); ctx.translate(960,540); ctx.scale(s,s)
    rrect(ctx,-560,-200,1120,400,40); fill_stroke(ctx,'#14141c',8,'#3a3a4a')
    m="3:16" if lt<D*0.75 else "3:17"
    text(ctx,m,-60,110,300,'#ff2a3a',font="DejaVu Sans Mono"); text(ctx,"PM",400,-110,60,'#ff2a3a',font="DejaVu Sans Mono"); ctx.restore()
    if lt>D*0.75: glitch(ctx,t,0.6)
@shot('sky_crack')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(960,400,1.0),shake=8*u,t=t); bg(ctx,'school_front')
    A(ctx,'emma',960,1060,0.7,t,face=0,look=(0,-1),pose='cover',expr='wide',mouth=0)
    A(ctx,'lily',600,1060,0.66,t,face=0.3,look=(0,-1),pose='cover',expr='wide',mouth=0)
    sky_cracks(ctx,ease(u),cx=960,cy=200,seed=7,n=12,L=1100,col=(1,0.4,0.4))
    ctx.restore(); overlay_tint(ctx,(0.5,0.05,0.05),0.25*u); pixels_up(ctx,t,u,y0=600)
    if int(t*5)%4==0: glitch(ctx,t,0.3*u)
@shot('apoc_run')
def _(ctx,t,lt,D):
    off=lt*700
    ctx.save(); cam(ctx,960,600,1.2,shake=10,t=t); ctx.translate(-(off%W),0)
    for k in range(2): ctx.save(); ctx.translate(k*W,0); bg(ctx,'ruins'); ctx.restore()
    ctx.restore()
    ctx.save(); cam(ctx,960,600,1.2,shake=10,t=t); sky_cracks(ctx,1,cx=900,cy=180)
    A(ctx,'emma',820,1060,0.95,t,face=0.85,run=lt*4.4,lean=0.32,pose='down',expr='determined',mouth=0)
    ctx.restore(); pixels_up(ctx,t,1,y0=800); embers(ctx,t,60); speed_lines(ctx,960,540,t,40,'#ffffff',0.3); red_grade(ctx,0.12)
S['apoc_noah2']=S['apoc_noah_close']
S['apoc_emma2']=S['apoc_emma_close']
@shot('noah_truth')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,470,lerp(2.6,3.0,u),shake=2,t=t); apoc_scene(ctx,t)
    A(ctx,'noah_dark' if u<0.5 else 'noah',960,1060,1.0,t,face=-0.1,look=(-0.3,0),pose='down',expr='sad',sweat=True)
    ctx.restore(); embers(ctx,t,40); red_grade(ctx,0.12*(1-u)); vignette(ctx,0.6)
    if 0.48<u<0.55: glitch(ctx,t,0.4)
@shot('key_raise')
def _(ctx,t,lt,D):
    sp=SP('noah',t)
    ctx.save(); cam(ctx,*((1180,470,2.3) if sp else (960,600,1.35)),shake=3,t=t); apoc_scene(ctx,t)
    def kk(c,hl,hr):
        if hr: silver_key(c,hr[0],hr[1]-20,0.5,rot=-0.6,glow=0.8)
    A(ctx,'emma',740,1060,0.95,t,face=0.5,look=(1,0),pose='reach',expr='determined',mouth=0,hand_obj=kk)
    A(ctx,'noah',1180,1060,1.0,t,face=-0.4,look=(-1,0),pose='down',expr='sad',**({'blink':0} if lt>D*0.2 else {}))
    ctx.restore(); embers(ctx,t,40); red_grade(ctx,0.1)
@shot('choice')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.33:
        ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a1a1a'),(1,'#080204')])); ctx.paint(); silver_key(ctx,960,540,1.6,rot=-0.3,glow=0.7)
    elif u<0.66:
        ctx.save(); cam(ctx,1180,470,2.6); apoc_scene(ctx,t); A(ctx,'noah',1180,1060,1.0,t,face=-0.3,pose='down',expr='sad',blink=0,mouth=0); ctx.restore(); red_grade(ctx,0.1)
    else:
        ctx.save(); cam(ctx,740,470,lerp(2.6,3.2,(u-0.66)/0.34)); apoc_scene(ctx,t); A(ctx,'emma',740,1060,0.95,t,face=0.3,look=(1,0),pose='clasp',expr='sad',mouth=0); ctx.restore(); red_grade(ctx,0.1)
    vignette(ctx,0.7)
@shot('key_drop')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,700,1.6); apoc_scene(ctx,t)
    y=lerp(420,960,ease_in2(clamp(u*1.6))) ; silver_key(ctx,960,y,0.6,rot=u*6,glow=0.4)
    ctx.restore(); embers(ctx,t,40); red_grade(ctx,0.1)
    if 0.6<u<0.66: flash(ctx,lt,D*0.62,0.2,(0.8,0.95,1))
def ease_in2(x): return x*x
@shot('final_hug')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.9),(960,480,2.3),shake=3,t=t); apoc_scene(ctx,t,crack=1,pix=1)
    A(ctx,'noah',1010,1060,1.0,t,face=-0.6,look=(-1,0),pose='clasp',expr='sad')
    A(ctx,'emma',900,1060,0.96,t,face=0.6,look=(1,0),pose='reach',expr='sad')
    ctx.restore(); embers(ctx,t,60); pixels_up(ctx,t,1,y0=1080,n=120)
    overlay_tint(ctx,(1,1,1),clamp((u-0.75)/0.25)*0.7)
@shot('white_out')
def _(ctx,t,lt,D):
    setc(ctx,'#ffffff'); ctx.paint()
    a=clamp((lt-D*0.5)/(D*0.5)); overlay_tint(ctx,(0,0,0),a)

# ================= REAL WORLD =================
def noah_bed(ctx,t,blink_=None,expr='normal',face=-0.3,look=(0,0),pose='down'):
    bed(ctx,700,880,1.0)
    kw=dict(sit=True,face=face,look=look,pose=pose,expr=expr)
    if blink_ is not None: kw['blink']=blink_
    A(ctx,'noah',700,1000,0.9,t,**kw); blanket(ctx,700,830)
@shot('hospital_wake')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.4:
        ctx.save(); cam(ctx,700,560,3.0); bg(ctx,'hospital'); noah_bed(ctx,t,blink_=clamp((u-0.2)/0.15),expr='half'); ctx.restore()
        overlay_tint(ctx,(1,1,1),clamp(1-u/0.25)*0.9)
    else:
        ctx.save(); camlerp(ctx,lt-D*0.4,D*0.6,(900,560,1.3),(900,560,1.4)); bg(ctx,'hospital'); heart_monitor(ctx,t); noah_bed(ctx,t,expr='wide',look=(0.5,0)); ctx.restore()
@shot('vale_real')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,900,560,1.4); bg(ctx,'hospital'); heart_monitor(ctx,t); noah_bed(ctx,t,expr='wide',face=0.4,look=(1,0))
    A(ctx,'vale',1240,1060,1.0,t,face=-0.5,look=(-1,0),pose='clasp',expr='happy')
    ctx.restore()
@shot('noah_sad')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,700,640,2.4); bg(ctx,'hospital'); noah_bed(ctx,t,expr='sad',face=-0.1,look=(0,0.5)); ctx.restore()
def curtain(ctx,k,x0=1180,x1=1920):
    w=(x1-x0)*(1-k)
    for i in range(int(w/50)+1):
        ctx.rectangle(x0+i*50*(1-k) if k<1 else x1,110,50*(1-k)+1,960); setc(ctx,'#bfe0e4' if i%2 else '#a8d0d6'); ctx.fill()
@shot('curtain')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1100,560,1.2); bg(ctx,'hospital'); noah_bed(ctx,t,expr='wide',face=0.6,look=(1,0))
    bed(ctx,1550,880,1.0,flip=True); curtain(ctx,0.0)
    ctx.restore()
@shot('emma_real')
def _(ctx,t,lt,D):
    u=lt/D; k=ease(clamp(u/0.35))
    ctx.save(); cam(ctx,1100,560,lerp(1.2,1.4,u)); bg(ctx,'hospital'); noah_bed(ctx,t,expr='wide',face=0.6,look=(1,0))
    bed(ctx,1550,880,1.0,flip=True)
    A(ctx,'emma',1550,1000,0.88,t,sit=True,face=-0.5,look=(-1,0),pose='clasp',expr='smirk' if u>0.4 else 'happy'); blanket(ctx,1550,830,col='#f0b8d8')
    curtain(ctx,k)
    ctx.restore()
    if 0.35<u<0.6: sparkles(ctx,t,1550,520,260,10,color='#ffd0ea',alpha=0.9)
@shot('noah_shock')
def _(ctx,t,lt,D):
    z=lerp(1.8,2.8,ease_out(clamp(lt/0.4)))
    ctx.save(); cam(ctx,700,560,z); bg(ctx,'hospital'); noah_bed(ctx,t,expr='wide',face=0.5,look=(1,0),pose='cover'); ctx.restore()
    speed_lines(ctx,960,500,t,40,'#ffffff',0.3)
@shot('emma_wink')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1490,560,2.3); bg(ctx,'hospital'); bed(ctx,1550,880,1.0,flip=True)
    A(ctx,'emma',1550,1000,0.88,t,sit=True,face=-0.3,look=(-1,0),pose='clasp',expr='smirk',blush=0.5); blanket(ctx,1550,830,col='#f0b8d8')
    ctx.restore()
@shot('cliff_screen')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.45:
        ctx.save(); camlerp(ctx,lt,D*0.45,(960,560,1.0),(960,500,1.3)); bg(ctx,'lab_deep'); tank(ctx,960,1000,0.9,t,body=False,glow=0.2); ctx.restore()
        overlay_tint(ctx,(0,0,0),0.55); vignette(ctx,0.8)
    else:
        ctx.set_source(radgrad(960,540,50,1100,[(0,'#0a1424'),(1,'#020408')])); ctx.paint()
        k=clamp((u-0.45)/0.1)
        rrect(ctx,360,200,1200,680,20); fill_stroke(ctx,'#06101c',10,'#2a3a4a')
        for sl in range(210,870,8): ctx.rectangle(370,sl,1180,3); setc(ctx,'#4ad8ff',0.05*k); ctx.fill()
        text(ctx,"SIMULATION 2",960,470,90,(0.4,0.95,1,k),font="DejaVu Sans Mono")
        dots='.'*(int(t*3)%4)
        text(ctx,"LOADING"+dots,960,600,60,(1,1,1,k),font="DejaVu Sans Mono")
        bw=900*clamp((u-0.5)/0.5); rrect(ctx,510,680,900,30,10); setc(ctx,'#1a2a3a',k); ctx.fill(); rrect(ctx,510,680,max(10,bw),30,10); setc(ctx,'#ff4fae',k); ctx.fill()
        if int(t*4)%5==0: glitch(ctx,t,0.3)
    fade(ctx,lt,D,0.3,0)
@shot('outro_q')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.05)); bg(ctx,'hospital')
    A(ctx,'noah',700,1060,1.0,t,face=0.4,look=(1,0),pose='clasp',expr='happy',blush=0.6,mouth=0)
    A(ctx,'emma',1220,1060,0.96,t,face=-0.4,look=(-1,0),pose='clasp',expr='happy',blush=0.6,mouth=0)
    ctx.restore()
    a=ease_out(clamp((lt-0.4)/0.6))
    ctx.save(); ctx.translate(960,280); ctx.scale(lerp(0.7,1,a),lerp(0.7,1,a))
    rrect(ctx,-700,-130,1400,240,40); setc(ctx,'#1a0610',0.88*a); ctx.fill_preserve(); setc(ctx,'#ff6a8a',a); ctx.set_line_width(5); ctx.stroke()
    text(ctx,"Would you have turned the key?",0,-30,60,(1,1,1,a),font="Fredoka Light")
    text(ctx,"Tell us in the comments!",0,60,56,(1,0.6,0.75,a),font="Fredoka Light"); ctx.restore()
    silver_key(ctx,960,620,0.5,rot=-0.3+0.1*math.sin(t*2),glow=0.5*a)
    fade(ctx,lt,D,0.4,0)

@shot('holo2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,700,470,lerp(2.2,2.6,lt/D)); lab_bg(ctx,t)
    A(ctx,'vale',600,1060,1.0,t,face=0.3,look=(1,0),pose='clasp',expr='sad')
    ctx.restore()
    hologram(ctx,t,1300,420,0.9,k=0.8); k=clamp(lt/(D*0.6)); sky_cracks(ctx,k,cx=1300,cy=420,seed=5,n=8,L=320,col=(1,0.3,0.3))
    if int(t*5)%4==0: glitch(ctx,t,0.2*k)
    lab_grade(ctx,0.08)
S['emma_tease']=S['emma_wink']
