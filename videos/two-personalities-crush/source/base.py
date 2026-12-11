import cairo, math, random
from lib import *
from chars import draw_char, CHARS, SKIN, POSES
import bgs
from bgs import bg, desk, draw_clock_face, cherry_tree
import timeline as TL

CHARS['doctor']=dict(hair='gray',hc='#d8d4dc',hd='#9a94a4',hh='#f0eef4',eye='#3a2f2a',top='coat',tc='#f4f6fa',td='#d8dce6',shirt='#bfe0ff',
             pants='#4a5a7a',shoe='#3a2a20',legs='pants',h=1.05,glasses=True,tie='#5a8ad8')
CHARS['mom']=dict(hair='bob',hc='#c8642a',hd='#8a3a14',hh='#e88a4a',eye='#5a2a1a',top='sweater',tc='#7a9ad8',td='#4a6ab0',
             pants='#4a3a5a',shoe='#3a2a20',legs='pants',h=1.08,lashes=True)
BANNER=cairo.ImageSurface.create_from_png('banner.png')
PET=Petals(70,seed=4); PET_FEW=Petals(30,seed=8,size=(10,20))
PET_BIG=Petals(26,seed=12,size=(18,34),speed=(120,220))

def blink(t,seed=0):
    p=3.3+seed*0.7; x=(t+seed*1.37)%p
    if x<0.07: return 1-x/0.07
    if x<0.14: return (x-0.07)/0.07
    return 1.0
def cam(ctx,cx,cy,z,shake=0,t=0,rot=0):
    ctx.translate(W/2,H/2)
    if shake: ctx.translate(math.sin(t*61)*shake,math.cos(t*47)*shake)
    if rot: ctx.rotate(rot)
    ctx.scale(z,z); ctx.translate(-cx,-cy)
def camlerp(ctx,lt,D,a,b,f=ease,shake=0,t=0):
    u=f(lt/max(D,0.01)); cam(ctx,lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u),shake,t)
def A(ctx,key,x,y,s,t,**kw):
    kw.setdefault('mouth',TL.talk(key,t)); kw.setdefault('blink',blink(t,hash(key)%5)); kw.setdefault('t',t)
    draw_char(ctx,key,x,y,s,**kw)
def fade(ctx,lt,D,fin=0.35,fout=0.35,color=(0,0,0)):
    a=0
    if lt<fin: a=1-lt/fin
    if lt>D-fout: a=max(a,(lt-(D-fout))/fout)
    if a>0: ctx.set_source_rgba(*color,clamp(a)); ctx.paint()
def overlay_tint(ctx,c,a): setc(ctx,c,a); ctx.paint()
def speed_lines(ctx,cx,cy,t,n=40,color='#ffffff',alpha=0.5,rin=380):
    R=random.Random(int(t*12))
    for i in range(n):
        a=R.uniform(0,6.28); r0=R.uniform(rin,rin+200); r1=r0+R.uniform(300,900)
        ctx.move_to(cx+math.cos(a)*r0,cy+math.sin(a)*r0); ctx.line_to(cx+math.cos(a)*r1,cy+math.sin(a)*r1)
        setc(ctx,color,alpha); ctx.set_line_width(R.uniform(2,6)); ctx.stroke()
def caption_card(ctx,txt,sub,lt,x=W/2,y=150):
    a=ease_out(lt/0.6)
    ctx.save(); ctx.translate(x,y); ctx.scale(lerp(0.8,1,a),lerp(0.8,1,a))
    w=max(text_width(ctx,txt,58,"Fredoka Light"),text_width(ctx,sub,32))+90
    rrect(ctx,-w/2,-62,w,118,26); setc(ctx,'#2a1440',0.82*a); ctx.fill()
    text(ctx,txt,0,0,58,(1,0.85,0.95,a),font="Fredoka Light")
    text(ctx,sub,0,40,32,(1,0.8,0.5,a))
    ctx.restore()
def thought_text(ctx,s,x,y,size,lt,col='#7fe8ff',delay=0):
    a=clamp((lt-delay)/0.4)
    if a<=0: return
    ctx.save(); ctx.translate(x,y+ (1-a)*20)
    text(ctx,s,0,0,size,(*hexc(col)[:3],a),font="DejaVu Sans Mono",bold=True,outline=(0.02,0.05,0.2,0.8*a),olw=6)
    ctx.restore()

# ---------------- props ----------------
def notebook(ctx,x,y,s,open_=True,mirror=True,page='mirror',reveal=1.0,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    rrect(ctx,-330,-220,660,440,16); fill_stroke(ctx,'#3a2a5a',5)
    for k in (-1,1):
        rrect(ctx,k*160-150 if k>0 else -315,-205,300,410,8); fill_stroke(ctx,'#fbf6e8',3)
    setc(ctx,'#3a2a5a'); ctx.set_line_width(6); ctx.move_to(0,-210); ctx.line_to(0,210); ctx.stroke()
    setc(ctx,'#9ab4e0',0.6); ctx.set_line_width(1.5)
    for k in (-1,1):
        for j in range(12): ctx.move_to(k*165-140 if k>0 else -300,-170+j*32); ctx.line_to(k*165+140 if k>0 else -20,-170+j*32); ctx.stroke()
    if page=='mirror':
        lines=["E = mc² ... but faster?","gear ratio 48:12:3","tower bell  1962","orbit of Vega +25.0","petal drift = 0.7 m/s","DON'T TELL ANYONE"]
        for k,side in enumerate((-1,1)):
            for j,l in enumerate(lines[k*3:k*3+3]+lines[(k*3+1)%6:(k*3+1)%6+2]):
                if (j+k*5)/10>reveal: continue
                ctx.save(); ctx.translate(side*165 if side>0 else -165,-150+j*64)
                if mirror: ctx.scale(-1,1)
                text(ctx,l,0,0,26,'#2a3a7a',font="Pacifico",bold=False)
                ctx.restore()
    elif page=='blueprint':
        draw_blueprint(ctx,reveal)
    ctx.restore()
def draw_blueprint(ctx,reveal):
    setc(ctx,'#2a5ad8'); ctx.set_line_width(3)
    # left: tower sketch + gears
    if reveal>0.1:
        ctx.rectangle(-250,-150,90,300); ctx.stroke(); ctx.move_to(-260,-150); ctx.line_to(-205,-200); ctx.line_to(-150,-150); ctx.stroke()
        ctx.arc(-205,-80,30,0,6.28); ctx.stroke()
    if reveal>0.3:
        for gx,gy,gr in ((-90,-60,50),(-60,40,34),(-110,120,28)):
            for i in range(12):
                a=i/12*6.28; ctx.move_to(gx+math.cos(a)*gr,gy+math.sin(a)*gr); ctx.line_to(gx+math.cos(a)*(gr+10),gy+math.sin(a)*(gr+10))
            ctx.stroke(); ctx.arc(gx,gy,gr,0,6.28); ctx.stroke(); ctx.arc(gx,gy,6,0,6.28); ctx.stroke()
    # right: star map + equations
    if reveal>0.55:
        R=random.Random(3); pts=[(R.uniform(40,280),R.uniform(-180,-20)) for i in range(7)]
        for i,(px,py) in enumerate(pts):
            ctx.arc(px,py,5,0,6.28); ctx.fill()
            if i: ctx.move_to(*pts[i-1]); ctx.line_to(px,py); ctx.stroke()
    if reveal>0.75:
        for j,s in enumerate(["τ = r × F","ω = 2π / 3600","t = √(2h/g)"]):
            text(ctx,s,160,40+j*50,28,'#2a5ad8',font="DejaVu Sans",bold=False)
def car(ctx,x,y,s,color='#14141c',facing=1,boxes=False,t=0,wheel=0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s*facing,s)
    ctx.move_to(-300,-40); ctx.curve_to(-300,-90,-260,-100,-200,-105); ctx.line_to(-130,-170); ctx.curve_to(-60,-185,80,-185,130,-165)
    ctx.line_to(210,-105); ctx.curve_to(280,-100,310,-80,310,-40); ctx.line_to(310,-10); ctx.line_to(-300,-10); ctx.close_path()
    ctx.set_source(lingrad(0,-185,0,-10,[(0,'#5a5a6a' if color=='#14141c' else '#ffffff'),(0.25,color),(1,color)])); ctx.fill_preserve(); ctx.set_line_width(5); setc(ctx,OL); ctx.stroke()
    ctx.move_to(-115,-155); ctx.line_to(-10,-165); ctx.line_to(-10,-108); ctx.line_to(-175,-108); ctx.close_path(); setc(ctx,'#3a4a6a'); ctx.fill()
    ctx.move_to(10,-165); ctx.line_to(110,-158); ctx.line_to(175,-108); ctx.line_to(10,-108); ctx.close_path(); setc(ctx,'#3a4a6a'); ctx.fill()
    setc(ctx,'#ffffff',0.3); ctx.move_to(-90,-150); ctx.line_to(-60,-150); ctx.line_to(-110,-112); ctx.line_to(-140,-112); ctx.close_path(); ctx.fill()
    ellipse(ctx,300,-60,12,10); setc(ctx,'#fff3a0'); ctx.fill()
    for wx in (-190,190):
        ctx.arc(wx,-10,52,0,6.28); fill_stroke(ctx,'#1a1a1a',4); ctx.arc(wx,-10,24,0,6.28); setc(ctx,'#aaaaaa'); ctx.fill()
        setc(ctx,'#555'); ctx.set_line_width(4)
        for k in range(3):
            a=wheel+k*2.09; ctx.move_to(wx,-10); ctx.line_to(wx+math.cos(a)*22,-10+math.sin(a)*22); ctx.stroke()
    if boxes:
        for bx,bw,bh,cc in ((-120,110,60,'#c8945a'),(0,120,70,'#d8a46a'),(-60,90,50,'#b8844a')):
            rrect(ctx,bx-bw/2,-185-bh- (60 if cc=='#b8844a' else 0),bw,bh,4); fill_stroke(ctx,cc,4)
    ctx.restore()
def test_paper(ctx,x,y,s,stage,lt,score=None,heart_k=0,wrong=0.0,erase=0.0,write=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.rotate(-0.03)
    rrect(ctx,-380,-480,760,960,10); setc(ctx,(0,0,0,0.25)); ctx.save(); ctx.translate(14,16); ctx.fill(); ctx.restore()
    rrect(ctx,-380,-480,760,960,10); fill_stroke(ctx,'#fffdf6',4)
    text(ctx,"CALCULUS · POP QUIZ",-330,-410,34,'#3a2a5a',align='left')
    text(ctx,"Name: Noah Carter",-330,-360,28,'#555',align='left',font="Pacifico",bold=False)
    setc(ctx,'#e88',0.7); ctx.set_line_width(2); ctx.move_to(-300,-480); ctx.line_to(-300,480); ctx.stroke()
    qs=["1)  d/dx [x³ sin x]","2)  ∫₀¹ eˣ dx","3)  lim x→0  sin(x)/x","4)  Solve y'' + y = 0","BONUS:  prove ζ(s) ..."]
    right=["= 3x² sin x + x³ cos x","= e − 1","= 1","y = A cos x + B sin x","∎  (see margin)"]
    bad=["= 3x sin x","= e","= 0","y = 7?","no idea"]
    for j,q in enumerate(qs):
        yy=-260+j*150
        text(ctx,q,-270,yy,32,'#2a2a4a',font="DejaVu Sans",bold=False,align='left')
        # right answers with write reveal
        k=clamp(write*5-j)
        if k>0 and erase<1:
            a=(1-erase)
            s_=right[j][:int(len(right[j])*k)]
            text(ctx,s_,-230,yy+55,34,(0.15,0.2,0.55,a),font="Pacifico",bold=False,align='left')
        if wrong>0:
            kw=clamp(wrong*5-j)
            if kw>0: text(ctx,bad[j][:int(len(bad[j])*kw)],-230,yy+55,34,'#2a3a7a',font="Pacifico",bold=False,align='left')
    if erase>0 and erase<1:
        R=random.Random(int(erase*30))
        for i in range(12):
            setc(ctx,'#e8e2d8',0.6); ellipse(ctx,R.uniform(-240,200),R.uniform(-220,420),R.uniform(30,80),R.uniform(10,20)); ctx.fill()
    if score:
        a=ease_out(score)
        ctx.save(); ctx.translate(250,-390); ctx.scale(lerp(2,1,a),lerp(2,1,a)); ctx.rotate(-0.15)
        setc(ctx,'#e0203a',a); ctx.set_line_width(6); ellipse(ctx,0,0,95,62); ctx.stroke()
        text(ctx,"52%",0,22,64,(0.88,0.12,0.22,a),font="Pacifico",bold=False)
        ctx.restore()
    if heart_k>0.01:
        a=clamp(heart_k)
        ctx.save(); ctx.translate(300,420); ctx.scale(a,a); heart(ctx,0,0,26); setc(ctx,'#ff3a8a'); ctx.fill(); ctx.restore()
        text(ctx,"for E.",300,465,22,(0.9,0.2,0.5,a),font="Pacifico",bold=False)
    ctx.restore()
def pencil(ctx,x,y,s=1,rot=-0.7):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    ctx.rectangle(0,-12,260,24); fill_stroke(ctx,'#ffd23a',3)
    ctx.move_to(0,-12); ctx.line_to(-40,0); ctx.line_to(0,12); ctx.close_path(); fill_stroke(ctx,'#f2d0a0',3)
    ctx.move_to(-28,-4); ctx.line_to(-40,0); ctx.line_to(-28,4); ctx.close_path(); setc(ctx,'#333'); ctx.fill()
    ctx.rectangle(260,-12,40,24); fill_stroke(ctx,'#ff8aa8',3)
    ctx.restore()
def hand_close(ctx,x,y,s,sleeve,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    rrect(ctx,40,-55,400,110,40); fill_stroke(ctx,sleeve,5)
    ellipse(ctx,0,0,70,52); fill_stroke(ctx,SKIN,5)
    for k in range(4): ellipse(ctx,-55,-30+k*20,30,11); fill_stroke(ctx,SKIN,3)
    ctx.restore()
def phone(ctx,x,y,s,content,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    rrect(ctx,-230,-420,460,840,50); fill_stroke(ctx,'#1a1a24',6)
    rrect(ctx,-205,-385,410,770,30); setc(ctx,'#f8f4ea'); ctx.fill()
    ctx.save(); rrect(ctx,-205,-385,410,770,30); ctx.clip(); content(ctx); ctx.restore()
    rrect(ctx,-60,-405,120,20,10); setc(ctx,'#000'); ctx.fill()
    ctx.restore()
def iron_hand(ctx,x,y,s,rot):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    ctx.move_to(-22,0); ctx.line_to(-14,-600); ctx.line_to(0,-680); ctx.line_to(14,-600); ctx.line_to(22,0); ctx.close_path()
    ctx.set_source(lingrad(-22,0,22,0,[(0,'#2a2030'),(0.5,'#6a5a7a'),(1,'#1a1020')])); ctx.fill_preserve(); setc(ctx,'#0a0610'); ctx.set_line_width(4); ctx.stroke()
    ctx.arc(0,0,36,0,6.28); fill_stroke(ctx,'#3a2a4a',4)
    ctx.restore()
def crowd(ctx,t,y=1080,n=22,seed=2,color='#1a0c2a',scale=1.0,cheer=0):
    R=random.Random(seed)
    for i in range(n):
        x=R.uniform(-50,W+50); s=R.uniform(0.8,1.25)*scale; ph=R.uniform(0,6)
        b=abs(math.sin(t*6+ph))*14*cheer
        setc(ctx,color)
        ctx.arc(x,y-200*s-b,48*s,0,6.28); ctx.fill()
        rrect(ctx,x-75*s,y-150*s-b,150*s,260*s,50*s); ctx.fill()
        if cheer>0.5 and i%3==0:
            ctx.set_line_width(26*s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(x+50*s,y-130*s-b); ctx.line_to(x+90*s,y-290*s-b+math.sin(t*8+ph)*20); ctx.stroke()
def dust(ctx,x,y,k,seed=1):
    R=random.Random(seed)
    for i in range(26):
        a=R.uniform(math.pi,2*math.pi); r=k*R.uniform(100,420); rr=R.uniform(40,110)*(0.5+k)
        setc(ctx,'#cdb8e0',0.55*(1-k)); ctx.arc(x+math.cos(a)*r*1.4,y+math.sin(a)*r*0.5,rr,0,6.28); ctx.fill()

# ---------------- generic two-shot ----------------
def two(ctx,t,lt,D,bgname,actors,c0,c1,petals=None,stars_=False,post=None,pre=None):
    ctx.save(); camlerp(ctx,lt,D,c0,c1)
    bg(ctx,bgname)
    if pre: pre(ctx)
    if stars_: pass
    for a in actors:
        a=dict(a); key=a.pop('key'); x=a.pop('x'); y=a.pop('y'); s=a.pop('s')
        A(ctx,key,x,y,s,t,**a)
    if post: post(ctx)
    ctx.restore()
    if petals: petals.draw(ctx,t)

# ================= SHOTS =================
S={}
def shot(name):
    def d(f): S[name]=f; return f
    return d

@shot('open_night')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,460,1.35),(960,520,1.0))
    bg(ctx,'courtyard'); stars(ctx,t,60,seed=99,area=(0,0,W,450))
    cx,cy=960,270; draw_clock_face(ctx,cx,cy,62,math.radians(200),math.radians(312))
    # one lit window with blue glow (Noah's)
    wx,wy=1306,615; ctx.set_source(radgrad(wx+28,wy+36,10,160,[(0,(0.4,0.8,1,0.7+0.2*math.sin(t*3))),(1,(0.3,0.6,1,0))])); ctx.arc(wx+28,wy+36,160,0,6.28); ctx.fill()
    ctx.rectangle(wx,wy,56,72); setc(ctx,'#9ae8ff'); ctx.fill()
    ctx.restore(); PET.draw(ctx,t,0.8); vignette(ctx,0.6)
    if lt<1.5: overlay_tint(ctx,(0,0,0),1-lt/1.5)

@shot('open_window')
def _(ctx,t,lt,D):
    # interior: Noah at desk at night with glowing equations
    ctx.set_source(lingrad(0,0,0,H,[(0,'#10123a'),(1,'#241a4a')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,520,1.18))
    ctx.rectangle(1300,120,500,420); setc(ctx,'#0a0c2a'); ctx.fill(); stars(ctx,t,40,seed=5,area=(1300,120,1800,540))
    setc(ctx,'#3a2a5a'); ctx.set_line_width(14); ctx.rectangle(1300,120,500,420); ctx.stroke()
    ctx.set_source(radgrad(860,620,20,700,[(0,(0.3,0.7,1,0.45)),(1,(0.2,0.4,1,0))])); ctx.paint()
    A(ctx,'noah',860,1120,1.25,t,face=0.1,expr='normal',look=(0,-0.6),pose='write',mouth=0)
    desk(ctx,860,880,1.6)
    eqs=["e^{iπ}+1=0","∇×B = μ₀J","ζ(½+it)=0 ?","P = NP ?","G_{μν}+Λg_{μν}","∑ 1/n² = π²/6","IQ ≈ 300"]
    for i,e in enumerate(eqs):
        a=clamp((lt-i*0.5)/0.6); ang=i*0.9+t*0.15; r=330+i*20
        x=860+math.cos(ang)*r*1.4; y=420+math.sin(ang)*r*0.55
        text(ctx,e,x,y,40 if e!="IQ ≈ 300" else 64,(0.55,0.9,1,0.85*a),font="DejaVu Sans",bold=True,outline=(0.1,0.3,0.8,0.4*a),olw=10)
    ctx.restore(); vignette(ctx,0.5)

@shot('open_emma')
def _(ctx,t,lt,D):
    two(ctx,t,lt,D,'courtyard',[dict(key='emma',x=960,y=1250,s=1.55,face=0.0,expr='normal',blush=0.5,pose='clasp',look=(0,-0.2),mouth=0)],
        (960,600,1.0),(960,560,1.25),petals=PET)
    sparkles(ctx,t,960,420,300,12,alpha=0.8); vignette(ctx,0.5)
    if lt>D-0.5: overlay_tint(ctx,(1,1,1),(lt-(D-0.5))/0.5)

@shot('title')
def _(ctx,t,lt,D):
    z=lerp(1.08,1.0,ease(lt/D))
    ctx.save(); ctx.translate(W/2,H/2); ctx.scale(z,z); ctx.translate(-W/2,-1067/2)
    ctx.set_source_surface(BANNER,0,0); ctx.get_source().set_filter(cairo.FILTER_GOOD); ctx.paint(); ctx.restore()
    setc(ctx,'#1a0830',0.55); ctx.paint()
    PET_BIG.draw(ctx,t,0.8)
    a1=ease_out((lt-0.3)/0.6); a2=ease_out((lt-1.1)/0.6)
    for (s_,y,a,col) in (("WHAT IF MY CRUSH HAD AN IQ OF 300…",430,a1,'#ffffff'),("BUT I WAS THE ONLY ONE",560,a2,'#ff8ad0'),("WHO KNEW HIS SECRET?",670,a2,'#ff8ad0')):
        if a<=0: continue
        ctx.save(); ctx.translate(W/2,y); sc=lerp(1.4,1,a); ctx.scale(sc,sc)
        text(ctx,s_,0,0,92,(*hexc(col)[:3],a),font="Fredoka Light",outline=(0.18,0.02,0.25,a),olw=16)
        ctx.restore()
    sparkles(ctx,t,W/2,540,700,16,alpha=0.9)
    if lt<0.5: overlay_tint(ctx,(1,1,1),1-lt/0.5)
    fade(ctx,lt,D,0,0.5)

# ---------- classroom ----------
def class_scene(ctx,t,focus=None,noah_kw=None,emma_kw=None,teacher=True,jake=True,teacher_kw=None,jake_kw=None):
    bg(ctx,'classroom')
    if teacher: A(ctx,'harlan',1450,880,0.95,t,**(teacher_kw or dict(pose='hips',face=-0.4)))
    # back row (Emma behind Noah) – Emma desk at back right
    A(ctx,'jake',420,1010,0.9,t,sit=True,**(jake_kw or dict(face=0.3,pose='down'))) if jake else None
    desk(ctx,420,860,0.85)
    A(ctx,'emma',1010,1000,0.92,t,sit=True,**(emma_kw or dict(face=-0.2,pose='write',look=(0,0.4))))
    desk(ctx,1010,850,0.9)
    A(ctx,'noah',780,1160,1.05,t,sit=True,**(noah_kw or dict(face=0.2,pose='write',look=(0,0.6),expr='half')))
    desk(ctx,780,990,1.05)
@shot('class_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(900,600,1.1)); class_scene(ctx,t); ctx.restore(); fade(ctx,lt,D,0.4,0)
@shot('class_teacher')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1430,520,1.9),(1430,500,2.05)); class_scene(ctx,t,teacher_kw=dict(pose='point',face=-0.5,brow=-1,flip=True)); ctx.restore()
@shot('class_jake')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(560,700,1.7),(600,700,1.8))
    class_scene(ctx,t,jake_kw=dict(face=0.5,pose='point',expr='normal',mouth_shape='grin'),noah_kw=dict(face=-0.2,pose='down',expr='half'))
    ctx.restore()
    if lt>TL.line_at(t)['end']-TL.line_at(t)['start'] if TL.line_at(t) else False: pass
    k=clamp((lt-2.0)/0.3)*(1-clamp((lt-3.6)/0.4))
    if k>0:
        for i,(x,y) in enumerate(((300,300),(1500,260),(1700,600),(200,640))):
            text(ctx,"HA" if i%2 else "haha",x,y+math.sin(t*12+i)*8,60,(1,1,1,k),font="Fredoka Light",outline=(0.2,0.05,0.3,k),olw=10)
@shot('class_behind')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(880,620,1.5),(860,640,1.75))
    class_scene(ctx,t,noah_kw=dict(face=0.3,pose='shrug' if lt<2.2 else 'write',expr='half',look=(0,0.6)),
                emma_kw=dict(face=-0.3,pose='write',look=(-0.6,0.6),blush=0.3))
    ctx.restore()
@shot('class_paper')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#d9a46a'),(1,'#b07a48')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.12))
    w=clamp(lt/2.2)
    test_paper(ctx,960,620,0.95,0,lt,write=w)
    # writing hand
    j=min(4,int(w*5)); px=960-120+((w*5)%1)*240; py=620+(-260+j*150+55)*0.95
    if w<1: hand_close(ctx,px+120,py+80,0.8,'#2141c4',rot=0.5); pencil(ctx,px+10,py+5,0.9,rot=-1.0)
    else: hand_close(ctx,1500,1000,0.8,'#2141c4',rot=0.5)
    ctx.restore()
    if lt>2.3:
        k=clamp((lt-2.3)/0.4)
        text(ctx,"0:40",1700,140,72,(1,0.9,0.3,k),font="DejaVu Sans Mono",outline=(0.2,0.1,0.0,k),olw=8)
        sparkles(ctx,t,700,700,300,10,color='#fff6a0',alpha=k)
@shot('class_erase')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#d9a46a'),(1,'#b07a48')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.12),(960,620,1.2))
    er=clamp((lt-0.6)/2.0); wr=clamp((lt-3.2)/(D-3.6))
    test_paper(ctx,960,620,0.95,0,lt,write=1,erase=er,wrong=wr)
    if er<1 and lt>0.6:
        ex=960+math.sin(lt*14)*180; ey=520+er*500
        ctx.save(); ctx.translate(ex,ey); ctx.rotate(0.3); rrect(ctx,-50,-30,100,60,10); fill_stroke(ctx,'#ff8aa8',4); ctx.restore()
        hand_close(ctx,ex+120,ey+70,0.8,'#2141c4',rot=0.5)
    elif wr>0 and wr<1:
        j=min(4,int(wr*5)); px=960-120+((wr*5)%1)*240; py=620+(-260+j*150+55)*0.95
        hand_close(ctx,px+120,py+80,0.8,'#2141c4',rot=0.5); pencil(ctx,px+10,py+5,0.9,rot=-1.0)
    ctx.restore()
@shot('class_emma_close')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1010,560,2.6),(1010,545,2.8))
    class_scene(ctx,t,emma_kw=dict(face=-0.1,pose='write',expr='wide' if lt<0.6 else 'normal',look=(0,0),brow=-1))
    ctx.restore(); vignette(ctx,0.5)
@shot('class_teacher2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.4),(1150,560,1.5))
    bg(ctx,'classroom')
    A(ctx,'harlan',1250,960,1.05,t,pose='hold',face=-0.5,brow=-1,hand_obj=lambda c,hl,hr: _paper_in_hand(c,hl,hr))
    A(ctx,'noah',820,1160,1.05,t,sit=True,face=0.4,pose='down',expr='half')
    desk(ctx,820,990,1.05)
    ctx.restore()
def _paper_in_hand(ctx,hl,hr):
    if not hr: return
    ctx.save(); ctx.translate(hr[0]-60,hr[1]-130); ctx.rotate(-0.1); rrect(ctx,-70,0,140,180,6); fill_stroke(ctx,'#fffdf6',3)
    text(ctx,"52%",30,50,36,'#e0203a',font="Pacifico",bold=False); ctx.restore()
@shot('class_noah_close')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(800,620,2.4),(800,600,2.6))
    bg(ctx,'classroom')
    A(ctx,'noah',820,1160,1.05,t,sit=True,face=0.35,pose='shrug' if lt>0.3 else 'down',expr='normal',mouth_shape='grin' if not TL.speaking('noah',t) else None)
    desk(ctx,820,990,1.05)
    ctx.restore()
    if lt>D-0.4: overlay_tint(ctx,(0,0,0),(lt-(D-0.4))/0.4)

# ---------- library ----------
def lib_scene(ctx,t,noah=None,emma=None,book=True):
    bg(ctx,'library')
    if emma: A(ctx,'emma',**emma, t=t) if False else A(ctx,'emma',emma.pop('x'),emma.pop('y'),emma.pop('s'),t,**emma)
    if noah: A(ctx,'noah',noah.pop('x'),noah.pop('y'),noah.pop('s'),t,**noah)
    # table foreground
    ctx.move_to(300,830); ctx.line_to(1620,830); ctx.line_to(1700,900); ctx.line_to(220,900); ctx.close_path(); fill_stroke(ctx,'#8a4a2a',5)
    ctx.rectangle(240,900,1440,40); fill_stroke(ctx,'#5a2e1a',4)
    # lamp
    ctx.move_to(1450,830); ctx.line_to(1450,700); ctx.stroke(); ctx.move_to(1390,700); ctx.line_to(1510,700); ctx.line_to(1480,640); ctx.line_to(1420,640); ctx.close_path(); fill_stroke(ctx,'#3a8a5a',4)
    ctx.set_source(radgrad(1450,720,10,300,[(0,(1,0.9,0.6,0.35)),(1,(1,0.9,0.6,0))])); ctx.arc(1450,720,300,0,6.28); ctx.fill()
    if book:
        ctx.save(); ctx.translate(900,850); ctx.scale(1,0.35); rrect(ctx,-120,-80,240,160,8); fill_stroke(ctx,'#3a2a5a',8); ctx.restore()
@shot('lib_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,560,1.12))
    walkx=lerp(1350,2300,clamp(lt/4.0))
    lib_scene(ctx,t,noah=dict(x=walkx,y=1000,s=0.95,face=0.6,walk=lt*1.2,expr='normal') if lt<4 else None,
              emma=dict(x=lerp(-200,520,clamp((lt-3.5)/3)),y=1000,s=0.95,face=0.5,walk=lt*1.2 if lt<6.5 else None,expr='normal',look=(1,0.3)))
    ctx.restore(); fade(ctx,lt,D,0.4,0)
@shot('lib_book')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#8a4a2a'),(1,'#5a2e1a')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,540,0.9),(960,540,1.15))
    notebook(ctx,960,560,1.6,reveal=clamp(lt/1.2))
    ctx.restore(); vignette(ctx,0.6)
    text(ctx,"?",1650,260,140,(1,0.85,0.95,clamp((lt-1)/0.3)),font="Fredoka Light",outline=(0.3,0.05,0.3,1),olw=12)
@shot('hist_davinci')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(980,560,1.1))
    bg(ctx,'parchment')
    setc(ctx,'#5a3a1a'); ctx.set_line_width(3)
    # vitruvian figure
    cx,cy=560,560
    ctx.arc(cx,cy,230,0,6.28); ctx.stroke(); ctx.rectangle(cx-200,cy-200,400,420); ctx.stroke()
    ctx.arc(cx,cy-150,40,0,6.28); ctx.stroke(); ctx.move_to(cx,cy-110); ctx.line_to(cx,cy+60); ctx.stroke()
    for a in (-0.15,0.15,-0.6,0.6):
        ctx.move_to(cx,cy-70); ctx.line_to(cx+math.copysign(210,a),cy-70+ (abs(a)-0.3)*300); ctx.stroke()
    for a in (-1,1): ctx.move_to(cx,cy+60); ctx.line_to(cx+a*90,cy+220); ctx.stroke(); ctx.move_to(cx,cy+60); ctx.line_to(cx+a*170,cy+180); ctx.stroke()
    # ornithopter wings
    wx,wy=1350,420; flap=math.sin(t*3)*0.15
    for k in (-1,1):
        ctx.save(); ctx.translate(wx,wy); ctx.rotate(k*flap); ctx.scale(k,1)
        ctx.move_to(0,0); ctx.curve_to(120,-120,300,-90,380,-20); ctx.curve_to(300,0,200,10,0,20); ctx.stroke()
        for j in range(5): ctx.move_to(20+j*30,10); ctx.line_to(80+j*60,-80+j*12); ctx.stroke()
        ctx.restore()
    # mirror script
    for j in range(6):
        if j/6>lt/2.5: continue
        ctx.save(); ctx.translate(1350,640+j*55); ctx.scale(-1,1)
        text(ctx,["Il sole non si muove","l'acqua che tocchi","ogni cosa è luce","volare come uccelli","studia la natura","segreto"][j],0,0,36,'#5a3a1a',font="Pacifico",bold=False)
        ctx.restore()
    ctx.restore()
    caption_card(ctx,"Leonardo da Vinci","1452 – 1519 · mirror writing",lt,y=130)
    vignette(ctx,0.35,(0.2,0.1,0)); fade(ctx,lt,D,0.3,0.3)
@shot('lib_phone')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#8a4a2a'),(1,'#4a2414')])); ctx.paint()
    notebook(ctx,960,640,1.7,reveal=1,rot=0.05)
    flip=ease(clamp((lt-1.4)/0.8))
    def cont(c):
        c.save(); c.translate(0,0); c.scale(lerp(-1,1,flip) if abs(lerp(-1,1,flip))>0.02 else 0.02,1)
        c.scale(0.62,0.62); notebook(c,0,0,1.0,mirror=True,reveal=1)
        c.restore()
        rrect(c,-150,300,300,60,30); setc(c,'#ff4fae'); c.fill(); text(c,"FLIP",0,342,32,'#fff')
    rise=ease_out(clamp(lt/0.8))
    phone(ctx,1000,lerp(1500,560,rise),1.05,cont,rot=-0.06)
    hand_close(ctx,1180,lerp(1900,960,rise),0.9,'#ff4fae',rot=-1.9)
    vignette(ctx,0.5)
@shot('lib_blueprint')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#fbf6e8'),(1,'#e8dcc0')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,540,1.15))
    notebook(ctx,960,560,2.1,page='blueprint',reveal=clamp(lt/(D*0.8)))
    ctx.restore()
    for i,(w,x,y) in enumerate((("EQUATIONS",300,180),("BLUEPRINTS",960,130),("STAR MAPS",1620,180))):
        k=clamp((lt-i*0.9)/0.4)
        text(ctx,w,x,y,54,(0.16,0.35,0.85,k),font="Fredoka Light",outline=(1,1,1,k),olw=10)
    k=clamp((lt-3.2)/0.4)
    if k>0: text(ctx,"CLOCK TOWER · stopped 1962",960,1000-40*0,48,(0.85,0.2,0.4,k),font="Fredoka Light",outline=(1,1,1,k),olw=10)
    vignette(ctx,0.4)
def lib_two_draw(ctx,t,lt,close=False):
    noah_in=ease_out(clamp(lt/1.0)) if not close else 1
    emma_expr='wide' if (lt<2.6 and not close) else 'normal'
    it=TL.line_at(t); idx=it['i'] if it else -1
    emma_blush=0.6 if close else (0.8 if lt>1.5 else 0)
    e=dict(x=760,y=1010,s=1.0,face=0.5,expr=emma_expr,look=(1,0),blush=emma_blush,pose='hold' if not close else 'clasp',
           sweat=(not close and 1.5<lt<5.5),brow=-0.5)
    n=dict(x=lerp(1500,1160,noah_in),y=1010,s=1.04,face=-0.5,look=(-1,0),pose='hold' if not close else 'down',
           expr='sad' if close and idx in (26,) else 'normal', blush=0.3 if close else 0)
    lib_scene(ctx,t,noah=n,emma=e,book=False)
@shot('lib_two')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.35),(960,600,1.45)); lib_two_draw(ctx,t,lt); ctx.restore()
    if lt<0.5: speed_lines(ctx,960,540,t,30,'#ffffff',0.5*(1-lt/0.5))
    vignette(ctx,0.4)
@shot('lib_two_close')
def _(ctx,t,lt,D):
    sp_n=TL.speaking('noah',t)
    ctx.save(); camlerp(ctx,lt,D,(1000,560,1.9),(980,560,2.0))
    lib_two_draw(ctx,t,lt,close=True); ctx.restore(); vignette(ctx,0.45)
@shot('flashback')
def _(ctx,t,lt,D):
    it=TL.line_at(t)
    part2 = lt> (TL.SHOTS_BY_NAME['flashback']['lines'][1]['start']-TL.SHOTS_BY_NAME['flashback']['start'])-0.3
    ctx.save()
    if not part2:
        camlerp(ctx,lt,D*0.45,(960,560,1.0),(1200,520,1.15))
        bg(ctx,'flashback')
        A(ctx,'doctor',600,1000,1.0,t,face=0.4,pose='hold',expr='wide',mouth=0)
        A(ctx,'noah',960,1000,1.0,t,kid=True,face=0.2,pose='down',expr='normal',look=(1,0),mouth=0)
        if int(t*4)%2==0:
            ctx.set_source(radgrad(1410,430,10,300,[(0,(1,0.3,0.3,0.4)),(1,(1,0.2,0.2,0))])); ctx.arc(1410,430,300,0,6.28); ctx.fill()
    else:
        lt2=lt-(TL.SHOTS_BY_NAME['flashback']['lines'][1]['start']-TL.SHOTS_BY_NAME['flashback']['start'])
        cam(ctx,960,540,1.0)
        ctx.set_source(lingrad(0,0,0,H,[(0,'#f6d8b0'),(1,'#e8b890')])); ctx.paint()
        R=random.Random(2)
        for i in range(10):
            bx=((i*230-lt2*120)%2400)-200; ctx.rectangle(bx,500,180,300); setc(ctx,'#d8a888'); ctx.fill()
        ctx.rectangle(0,800,W,280); setc(ctx,'#a89080'); ctx.fill()
        # phones ringing
        for i in range(4):
            k=clamp((lt2-i*0.6)/0.3)*(1-clamp((lt2-5.5)/0.5))
            if k<=0: continue
            x,y=300+i*420,250+ (i%2)*120
            ctx.save(); ctx.translate(x+math.sin(t*40)*4*k,y); ctx.scale(k,k); rrect(ctx,-50,-80,100,160,16); fill_stroke(ctx,'#2a2a3a',4)
            rrect(ctx,-40,-65,80,120,8); setc(ctx,'#9ae0ff'); ctx.fill(); text(ctx,"☎",0,15,50,'#2a2a3a',font="DejaVu Sans"); ctx.restore()
            text(ctx,["UNIVERSITY","COMPANY","UNKNOWN","UNKNOWN"][i],x,y+130,30,(0.3,0.2,0.2,k))
        cx_=lerp(2200,-600,clamp((lt2-3.5)/5.0))
        car(ctx,cx_,900,0.9,color='#3a6ac8',facing=-1,boxes=True,wheel=-lt2*8)
    ctx.restore()
    # sepia/dream look
    setc(ctx,'#a07040',0.18); ctx.paint(); vignette(ctx,0.75,(0.25,0.15,0.05))
    R=random.Random(int(t*24))
    for i in range(30): setc(ctx,'#ffffff',0.08); ctx.rectangle(R.uniform(0,W),R.uniform(0,H),2,R.uniform(10,60)); ctx.fill()
    if lt<0.4 or lt>D-0.4: overlay_tint(ctx,(1,1,1),1-min(lt,D-lt)/0.4)
@shot('pinky')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffcf9a'),(1,'#d87a6a')])); ctx.paint()
    ctx.set_source(radgrad(960,540,50,700,[(0,(1,1,0.9,0.6)),(1,(1,1,0.9,0))])); ctx.paint()
    k=ease(clamp(lt/1.5))
    hand_close(ctx,lerp(500,820,k),560,1.2,'#2141c4',rot=math.pi)
    hand_close(ctx,lerp(1420,1100,k),520,1.2,'#ff4fae',rot=0)
    # pinkies
    setc(ctx,SKIN); ctx.set_line_width(26); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(lerp(500,820,k)+60,520); ctx.curve_to(lerp(500,820,k)+120,470,lerp(500,820,k)+140,440,lerp(500,820,k)+150,470); ctx.stroke()
    ctx.move_to(lerp(1420,1100,k)-60,490); ctx.curve_to(lerp(1420,1100,k)-120,440,lerp(1420,1100,k)-140,420,lerp(1420,1100,k)-150,440); ctx.stroke()
    if k>0.95:
        a=clamp((lt-1.5)/0.4); ctx.save(); ctx.translate(960,330); ctx.scale(0.5+a*0.5+math.sin(t*5)*0.04,0.5+a*0.5+math.sin(t*5)*0.04)
        heart(ctx,0,0,80); setc(ctx,'#ff3a8a',a); ctx.fill(); ctx.restore()
        sparkles(ctx,t,960,450,400,14,alpha=a)
    PET_FEW.draw(ctx,t,0.7); fade(ctx,lt,D,0.3,0.4)

# ---------- montage ----------
def lunch_draw(ctx,t,lt,laugh=False):
    bg(ctx,'courtyard')
    setc(ctx,'#ffe8c0',0.25); ctx.paint()
    ctx.rectangle(560,880,800,40); fill_stroke(ctx,'#8a5a3a',4)
    A(ctx,'noah',760,1080,1.0,t,sit=True,face=0.4,look=(1,0),pose='point' if TL.speaking('noah',t) else 'down',expr='normal',blush=0.2)
    A(ctx,'emma',1180,1080,1.0,t,sit=True,flip=True,face=0.4,look=(1,0),pose='chin' if not laugh else 'cover',expr='happy' if laugh else 'normal',blush=0.5)
@shot('lunch')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,620,1.15),(960,600,1.35)); lunch_draw(ctx,t,lt); ctx.restore(); PET.draw(ctx,t,0.7); fade(ctx,lt,D,0.4,0)
@shot('lunch_laugh')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.5),(960,600,1.6)); lunch_draw(ctx,t,lt,laugh=lt<2.4)
    ctx.restore(); PET.draw(ctx,t,0.7)
    if lt<2.4: text(ctx,"pfft!",1400,300,80,(1,0.6,0.85,1),font="Fredoka Light",outline=(0.3,0.05,0.3,1),olw=10)
@shot('hist_archimedes')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,520,1.08))
    ctx.set_source(lingrad(0,0,0,H,[(0,'#9ad0f0'),(1,'#f6e2b8')])); ctx.paint()
    for i in range(6):
        x=150+i*330; ctx.rectangle(x-40,200,80,620); ctx.set_source(lingrad(x-40,0,x+40,0,[(0,'#d8ccb0'),(0.5,'#fff6e0'),(1,'#c8b898')])); ctx.fill()
        ctx.rectangle(x-60,180,120,30); setc(ctx,'#e8dcc0'); ctx.fill(); ctx.rectangle(x-60,810,120,30); ctx.fill()
    ctx.move_to(0,180); ctx.line_to(W,180); ctx.line_to(W,120); ctx.line_to(960,30); ctx.line_to(0,120); ctx.close_path(); setc(ctx,'#e8dcc0'); ctx.fill()
    ctx.rectangle(0,840,W,240); setc(ctx,'#d8c8a8'); ctx.fill()
    # bathtub with Archimedes
    phase=lt/D
    rise=ease(clamp((phase-0.25)/0.3))
    ctx.save(); ctx.translate(700,840)
    # man
    ctx.arc(0,-260,70,0,6.28); fill_stroke(ctx,SKIN,4)
    ctx.move_to(-60,-240); ctx.curve_to(-70,-150,70,-150,60,-240); ctx.curve_to(30,-200,-30,-200,-60,-240); fill_stroke(ctx,'#e8e8e8',4)
    ctx.arc(-24,-275,7,0,6.28); ctx.arc(24,-275,7,0,6.28); setc(ctx,OL); ctx.fill()
    if rise>0.8:
        ellipse(ctx,0,-225,14,16); setc(ctx,OL); ctx.fill()
    ctx.move_to(-80,-330); ctx.curve_to(-40,-345,40,-345,80,-330); ctx.set_line_width(14); setc(ctx,'#5aa04a'); ctx.stroke()
    # tub
    ctx.move_to(-300,-170); ctx.curve_to(-290,0,290,0,300,-170); ctx.close_path(); fill_stroke(ctx,'#c8a070',5)
    wl=-170-rise*40
    ctx.move_to(-300,wl); 
    for i in range(13): ctx.line_to(-300+i*50,wl+math.sin(t*5+i)*6)
    ctx.line_to(300,-170); ctx.line_to(-300,-170); ctx.close_path(); setc(ctx,'#6ab8f0',0.8); ctx.fill()
    if rise>0.5:
        for i in range(12):
            a=math.pi+i/11*math.pi; r=320+((t*200+i*40)%120)
            ctx.arc(math.cos(a)*r*1.0,-170+math.sin(a)*r*0.4,10,0,6.28); setc(ctx,'#6ab8f0',0.8); ctx.fill()
    ctx.restore()
    # crown
    ctx.save(); ctx.translate(1380,520+math.sin(t*2)*15); ctx.scale(1.6,1.6)
    ctx.move_to(-90,40); ctx.line_to(-100,-50); ctx.line_to(-50,0); ctx.line_to(0,-70); ctx.line_to(50,0); ctx.line_to(100,-50); ctx.line_to(90,40); ctx.close_path()
    ctx.set_source(lingrad(0,-70,0,40,[(0,'#fff0a0'),(1,'#d8a020')])); ctx.fill_preserve(); setc(ctx,'#7a5010'); ctx.set_line_width(4); ctx.stroke()
    for x in (-50,0,50): ctx.arc(x,20,9,0,6.28); setc(ctx,'#e0306a'); ctx.fill()
    ctx.restore(); sparkles(ctx,t,1380,520,180,8,color='#fff3a0')
    ctx.restore()
    caption_card(ctx,"Archimedes","c. 287 – 212 BC · Syracuse",lt,y=130)
    if phase>0.82:
        k=ease_out((phase-0.82)/0.08)
        ctx.save(); ctx.translate(960,560); ctx.rotate(-0.08); ctx.scale(k*1.1,k*1.1)
        text(ctx,"EUREKA!",0,0,170,'#ffe04a',font="Fredoka Light",outline=(0.4,0.1,0.0,1),olw=20); ctx.restore()
        speed_lines(ctx,960,500,t,40,'#ffffff',0.4)
    fade(ctx,lt,D,0.3,0.3)
@shot('hist_tesla')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,540,1.1))
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0a2a'),(1,'#2a1a4a')])); ctx.paint()
    # coil
    cx,cy=1250,820
    ctx.rectangle(cx-60,cy-420,120,420); ctx.set_source(lingrad(cx-60,0,cx+60,0,[(0,'#7a4a2a'),(0.5,'#d89a5a'),(1,'#6a3a1a')])); ctx.fill()
    setc(ctx,'#e8b070'); ctx.set_line_width(2)
    for j in range(40): ctx.move_to(cx-60,cy-410+j*10); ctx.line_to(cx+60,cy-405+j*10); ctx.stroke()
    ellipse(ctx,cx,cy-470,170,60); ctx.set_source(radgrad(cx-40,cy-490,10,190,[(0,'#ffffff'),(1,'#8a8aa0')])); ctx.fill()
    R=random.Random(int(t*15))
    for k in range(7):
        a=R.uniform(-2.8,-0.3); x,y=cx+math.cos(a)*170,cy-470+math.sin(a)*60
        ctx.move_to(x,y)
        for s_ in range(9): x+=math.cos(a)*55+R.uniform(-30,30); y+=math.sin(a)*55+R.uniform(-30,30); ctx.line_to(x,y)
        setc(ctx,'#b8a0ff',0.5); ctx.set_line_width(12); ctx.stroke_preserve(); setc(ctx,'#ffffff'); ctx.set_line_width(3); ctx.stroke()
    ctx.set_source(radgrad(cx,cy-470,20,600,[(0,(0.7,0.6,1,0.4)),(1,(0.5,0.4,1,0))])); ctx.paint()
    # Tesla silhouette with thought machine
    ctx.save(); ctx.translate(520,900)
    setc(ctx,'#05050f'); ctx.arc(0,-420,85,0,6.28); ctx.fill(); rrect(ctx,-140,-330,280,400,80); ctx.fill()
    ctx.move_to(-80,-480); ctx.curve_to(-40,-540,60,-540,90,-470); ctx.line_to(80,-440); ctx.line_to(-90,-440); ctx.close_path(); ctx.fill()
    ctx.restore()
    # imagined gear in thought bubble
    for i,(x,y,r) in enumerate(((620,470,20),(680,410,32))): ctx.arc(x,y,r,0,6.28); setc(ctx,'#ffffff',0.85); ctx.fill()
    ellipse(ctx,820,300,190,120); setc(ctx,'#ffffff',0.9); ctx.fill()
    ctx.save(); ctx.translate(820,300); ctx.rotate(t*1.5); setc(ctx,'#3a5ad8'); ctx.set_line_width(5)
    for i in range(10): a=i/10*6.28; ctx.move_to(math.cos(a)*55,math.sin(a)*55); ctx.line_to(math.cos(a)*75,math.sin(a)*75); ctx.stroke()
    ctx.arc(0,0,55,0,6.28); ctx.stroke(); ctx.arc(0,0,15,0,6.28); ctx.stroke(); ctx.restore()
    ctx.restore()
    caption_card(ctx,"Nikola Tesla","1856 – 1943 · inventor",lt,y=130)
    fade(ctx,lt,D,0.3,0.3)
@shot('hist_ada')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,560,1.08))
    bg(ctx,'parchment')
    # analytical engine gears column
    for row in range(5):
        for col in range(3):
            gx,gy=1200+col*150,250+row*130; ctx.save(); ctx.translate(gx,gy); ctx.rotate(t*(1 if (row+col)%2 else -1))
            setc(ctx,'#8a6a3a'); ctx.set_line_width(5)
            for i in range(10): a=i/10*6.28; ctx.move_to(math.cos(a)*45,math.sin(a)*45); ctx.line_to(math.cos(a)*60,math.sin(a)*60); ctx.stroke()
            ctx.arc(0,0,45,0,6.28); ctx.stroke(); text(ctx,str((row*3+col+int(t*2))%10),0,14,36,'#5a3a1a',font="DejaVu Serif"); ctx.restore()
    # Ada silhouette profile
    ctx.save(); ctx.translate(520,900)
    setc(ctx,'#3a2418'); ctx.move_to(-200,0); ctx.curve_to(-200,-250,-120,-330,0,-340); ctx.curve_to(120,-330,200,-250,200,0); ctx.close_path(); ctx.fill()
    ctx.arc(0,-460,95,0,6.28); ctx.fill(); ellipse(ctx,-90,-470,60,70); ctx.fill(); ellipse(ctx,-120,-420,40,45); ctx.fill()
    ctx.move_to(85,-470); ctx.line_to(115,-440); ctx.line_to(90,-430); ctx.close_path(); ctx.fill()
    ctx.restore()
    for j,s_ in enumerate(["Note G — 1843","V1 = 1","V2 = 2","B7 = −(A0 + B1A1 ...)","“The Analytical Engine weaves","algebraic patterns...”"]):
        if j/6>lt/3: continue
        text(ctx,s_,820,380+j*60,34 if j else 42,'#4a2a10',font="Pacifico" if j in (0,4,5) else "DejaVu Serif",bold=False,align='left')
    ctx.restore()
    caption_card(ctx,"Ada Lovelace","1815 – 1852 · first computer program, 1843",lt,y=130)
    vignette(ctx,0.35,(0.2,0.1,0)); fade(ctx,lt,D,0.3,0.4)
def roof_draw(ctx,t,lt,noah_kw,emma_kw):
    bg(ctx,'rooftop')
    A(ctx,'noah',780,1060,1.0,t,sit=True,**noah_kw)
    A(ctx,'emma',1150,1060,1.0,t,sit=True,flip=True,**emma_kw)
@shot('roof_count')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.2))
    roof_draw(ctx,t,lt,dict(face=0.1,look=(0,-1),pose='point',expr='normal'),dict(face=0.3,look=(1,-0.3),pose='chin',blush=0.5))
    ctx.restore(); PET.draw(ctx,t,0.9)
    it=TL.line_at(t)
    if it and it['sp']=='NO':
        n=int(41206*clamp((t-it['start'])/max(0.1,(it['end']-it['start'])*0.6)))
        text(ctx,f"{n:,}",960,200,100,'#9ae8ff',font="DejaVu Sans Mono",outline=(0.05,0.1,0.35,1),olw=10)
    fade(ctx,lt,D,0.4,0)
@shot('roof_emma_look')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1080,560,2.0),(1120,560,2.3))
    roof_draw(ctx,t,lt,dict(face=0.1,look=(0,-1),pose='point',mouth=0.25+0.25*math.sin(t*9)),dict(face=0.35,look=(1,-0.2),pose='chin',blush=lerp(0.5,1.0,clamp(lt/4)),expr='normal'))
    ctx.restore(); PET.draw(ctx,t,0.9)
    if lt>4:
        k=clamp((lt-4)/0.5); 
        for i in range(5):
            x=1300+i*80+math.sin(t*2+i)*20; y=500-((t*80+i*70)%400)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,26*k); setc(ctx,'#ff5aa8',0.85*k); ctx.fill(); ctx.restore()
    vignette(ctx,0.45)
    if lt>D-0.4: overlay_tint(ctx,(0,0,0),(lt-(D-0.4))/0.4)

# ---------- Voss ----------
@shot('car')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(1000,620,1.2))
    bg(ctx,'school_front')
    k=ease_out(clamp(lt/2.5)); car(ctx,lerp(2400,1050,k),940,1.0,wheel=-(1-k)*30)
    if lt>3: A(ctx,'emma',420,1010,0.8,t,face=0.6,look=(1,0),expr='wide',pose='hold')
    ctx.restore()
    if lt>2.4: text(ctx,"Halbrook Institute",1050,320,0,'#fff')
    fade(ctx,lt,D,0.4,0)
def voss_scene(ctx,t,lt,emma_kw,voss_kw,card=0):
    bg(ctx,'school_front')
    car(ctx,1500,940,1.0)
    def card_obj(c,hl,hr):
        if card and hr:
            c.save(); c.translate(hr[0]+10,hr[1]-20); c.rotate(-0.2); rrect(c,-60,-36,120,72,8); fill_stroke(c,'#ffffff',3)
            text(c,"HALBROOK",0,-4,18,'#1a1a2a'); text(c,"INSTITUTE",0,18,14,'#7a1020'); c.restore()
    A(ctx,'voss',1080,1010,1.0,t,hand_obj=card_obj,**voss_kw)
    A(ctx,'emma',700,1010,0.92,t,**emma_kw)
@shot('voss_talk')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,600,1.4),(1000,560,1.75))
    voss_scene(ctx,t,lt,dict(face=0.5,look=(1,-0.3),pose='hold',expr='normal'),dict(face=-0.4,pose='hold' if lt>2 else 'down'))
    ctx.restore(); vignette(ctx,0.5)
@shot('voss_card')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,560,1.7),(860,560,1.9))
    voss_scene(ctx,t,lt,dict(face=0.5,look=(1,0),pose='hold',expr='wide' if lt>4 else 'normal',sweat=lt>4),dict(face=-0.4,pose='reach'),card=1)
    ctx.restore(); vignette(ctx,0.55)
@shot('emma_think')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a1a5a'),(1,'#5a2a7a')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.6),(960,540,1.75))
    A(ctx,'emma',820,1140,1.0,t,face=0.2,look=(0.6,-0.5),pose='think',expr='worried')
    ctx.restore()
    # thought bubbles: card vs. Noah
    for i,(x,y,r) in enumerate(((1100,560,16),(1160,480,26))): ctx.arc(x,y,r,0,6.28); setc(ctx,'#ffffff',0.9); ctx.fill()
    ellipse(ctx,1450,300,330,190); setc(ctx,'#ffffff',0.95); ctx.fill()
    ctx.save(); ctx.translate(1340,300); ctx.rotate(-0.1); rrect(ctx,-110,-66,220,132,12); fill_stroke(ctx,'#ffffff',4)
    text(ctx,"FULL",0,-10,36,'#1a1a2a'); text(ctx,"SCHOLARSHIP",0,30,26,'#7a1020'); ctx.restore()
    ctx.save(); ctx.translate(1590,330); ctx.scale(0.5,0.5); 
    from chars import draw_head
    draw_head(ctx,CHARS['noah'],0,0,0.0,'happy',0,1,0.3,(0,0),0,t,False,None); ctx.restore()
    text(ctx,"vs",1470,320,50,'#ff4fae',font="Fredoka Light")
    vignette(ctx,0.5)
@shot('voss_talk2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,580,1.5),(920,580,1.6))
    voss_scene(ctx,t,lt,dict(face=0.5,look=(1,-0.2),pose='hips',expr='normal',mouth_shape='grin' if not TL.speaking('emma',t) else None),
               dict(face=-0.4,pose='reach' if TL.speaking('voss',t) else 'down'),card=TL.speaking('voss',t))
    ctx.restore()
@shot('tear')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffd0e8'),(1,'#b8a0d8')])); ctx.paint()
    k=ease(clamp((lt-0.8)/0.6))
    for side in (-1,1):
        ctx.save(); ctx.translate(960+side*k*180,560+k*120); ctx.rotate(side*k*0.5)
        ctx.rectangle(-330 if side<0 else 0,-200,330,400); ctx.clip()
        rrect(ctx,-330,-200,660,400,24); fill_stroke(ctx,'#ffffff',6)
        text(ctx,"HALBROOK INSTITUTE",0,-60,52,'#1a1a2a'); text(ctx,"Full Scholarship Offer",0,20,40,'#7a1020'); text(ctx,"Dr. Adrian Voss",0,110,36,'#555',font="Pacifico",bold=False)
        ctx.restore()
    hand_close(ctx,560-k*180,600+k*120,1.0,'#ff4fae',rot=math.pi-0.3-k*0.5)
    hand_close(ctx,1360+k*180,600+k*120,1.0,'#ff4fae',rot=0.3+k*0.5)
    if 0.8<lt<1.4: speed_lines(ctx,960,560,t,30,'#ffffff',0.6,rin=200)
    PET_FEW.draw(ctx,t,0.6); fade(ctx,lt,D,0.2,0.4)

# ---------- festival ----------
CLOCK=(960,270)
def fest_bg(ctx,t,glow=0,hour=-0.0,minute=-0.0,missing=False,cheer=0):
    bg(ctx,'festival')
    draw_clock_face(ctx,CLOCK[0],CLOCK[1],62,hour,minute,glow=glow,hand_missing=missing)
@shot('fest_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,640,1.0),(960,560,1.1))
    fest_bg(ctx,t,0,math.radians(355),math.radians(340))
    A(ctx,'noah',860,1040,0.7,t,face=0.4,pose='down',look=(1,-0.5)); A(ctx,'emma',1060,1040,0.67,t,face=-0.4,pose='clasp',look=(-1,0),blush=0.4)
    crowd(ctx,t,1180,24,cheer=0.3)
    ctx.restore(); PET.draw(ctx,t,0.8); fade(ctx,lt,D,0.5,0)
@shot('fest_two')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.6),(960,560,1.7))
    fest_bg(ctx,t,0,math.radians(355),math.radians(354))
    A(ctx,'noah',820,1040,1.0,t,face=0.4,pose='point',look=(1,-0.6),expr='normal',mouth_shape='grin' if not TL.speaking('noah',t) else None)
    A(ctx,'emma',1100,1040,0.96,t,face=-0.4,pose='clasp',look=(-1,0),blush=0.6)
    ctx.restore(); PET.draw(ctx,t,0.8)
@shot('fest_clock')
def _(ctx,t,lt,D):
    tick=lt>0.8
    ctx.save()
    z=lerp(3.4,1.4,ease(clamp((lt-2.5)/3.5)))
    cam(ctx,CLOCK[0],lerp(CLOCK[1],560,ease(clamp((lt-2.5)/3.5))),z)
    m=math.radians(354)+ (math.radians(6)*min(1,(lt-0.8)/0.2) if tick else 0) + (math.radians(6)*int(max(0,lt-1.8)) if lt>1.8 else 0)
    fest_bg(ctx,t,glow=clamp((lt-0.8)/0.5),hour=0.0,minute=m)
    crowd(ctx,t,1180,24,cheer=clamp((lt-2)/0.5))
    ctx.restore(); PET.draw(ctx,t,0.8)
    if tick:
        for i in range(6):
            x=200+i*300; y=300+math.sin(i*2)*120; k=clamp((lt-2-i*0.2)/0.3)
            if k>0: 
                ctx.save(); ctx.translate(x,y); ctx.scale(k,k); star4(ctx,0,0,40); setc(ctx,['#ffe04a','#ff7ad0','#9ae8ff'][i%3]); ctx.fill(); ctx.restore()
@shot('fest_crack')
def _(ctx,t,lt,D):
    ctx.save()
    sh=4 if lt>1.6 else 0
    cam(ctx,CLOCK[0],CLOCK[1],lerp(2.6,3.6,ease(lt/D)),shake=sh,t=t)
    wob=math.sin(t*25)*0.05*clamp((lt-1.6)/0.3)
    fest_bg(ctx,t,glow=0.8,hour=0,minute=math.radians(6)+wob,missing=False)
    if lt>1.6:
        setc(ctx,'#1a0a10'); ctx.set_line_width(3)
        R=random.Random(1); x,y=CLOCK
        for k in range(4):
            ctx.move_to(x,y); px,py=x,y
            for j in range(4): px+=R.uniform(-14,14); py+=R.uniform(-14,14); ctx.line_to(px,py)
            ctx.stroke()
    ctx.restore()
    overlay_tint(ctx,(0.1,0.0,0.15),0.15+0.2*clamp((lt-1.6)/0.5)); vignette(ctx,0.7)
    if 1.6<lt<2.3: text(ctx,"CRACK!",1500,300,110,'#ffffff',font="Fredoka Light",outline=(0.5,0,0.1,1),olw=16)
@shot('fest_below')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0820'),(1,'#3a1a4a')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(960,640,1.2))
    stars(ctx,t,80,seed=4,area=(0,0,W,600))
    iron_hand(ctx,960,-120,1.5,math.pi+math.sin(t*18)*0.05)
    A(ctx,'emma',960,1300,1.4,t,face=0,look=(0,-1),expr='wide',pose='clasp',sweat=True,mouth=0)
    ctx.restore(); overlay_tint(ctx,(0.6,0,0.1),0.12+0.08*math.sin(t*8)); vignette(ctx,0.7)
@shot('noah_calc')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#020a2a'),(1,'#0a2a5a')])); ctx.paint()
    setc(ctx,'#3a8aff',0.15); ctx.set_line_width(1)
    for i in range(0,W,60): ctx.move_to(i,0); ctx.line_to(i,H); ctx.stroke()
    for j in range(0,H,60): ctx.move_to(0,j); ctx.line_to(W,j); ctx.stroke()
    ctx.save(); camlerp(ctx,lt,D,(700,560,2.1),(700,520,2.4))
    A(ctx,'noah',700,1100,1.0,t,face=0.3,look=(1,-0.6),expr='determined',pose='down',mouth=0)
    ctx.restore()
    # trajectory
    a=clamp(lt/1.0)
    setc(ctx,'#7fe8ff',0.8*a); ctx.set_line_width(4); ctx.set_dash([18,12])
    ctx.move_to(1500,80); ctx.line_to(1500,900); ctx.stroke(); ctx.set_dash([])
    ctx.arc(1500,900,40,0,6.28); ctx.stroke(); ctx.move_to(1380,900); ctx.line_to(1620,900); ctx.stroke()
    thought_text(ctx,"m = 200 kg",1500,250,52,lt,delay=0.2)
    thought_text(ctx,"h = 18 m",1500,370,52,lt,delay=1.4)
    thought_text(ctx,"t = √(2h/g) = 1.9 s",1430,520,52,lt,delay=2.8)
    thought_text(ctx,"→ 2 STEPS LEFT",1430,680,64,lt,col='#ffe04a',delay=4.2)
    vignette(ctx,0.6,(0,0.02,0.1))
@shot('noah_shout')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(860,560,1.8),(860,560,2.0),shake=0)
    fest_bg(ctx,t,0.8,0,math.radians(6))
    A(ctx,'noah',860,1080,1.05,t,face=0.5,look=(1,-0.2),expr='determined',pose='shout',brow=1)
    ctx.restore(); speed_lines(ctx,860,450,t,40,'#ffffff',0.45)
@shot('fest_fall')
def _(ctx,t,lt,D):
    # Emma steps left at ~ line midpoint; hand falls at crash time
    step=ease(clamp((lt-1.2)/0.5))
    crash_t=D-2.6
    fall=clamp((lt-(crash_t-0.6))/0.6)**2
    sh=18*clamp(1-(lt-crash_t)/0.8) if lt>crash_t else 0
    ctx.save(); cam(ctx,960,620,1.15,shake=sh,t=t)
    fest_bg(ctx,t,0.6,0,0,missing=True)
    A(ctx,'emma',lerp(1060,760,step),1040,0.95,t,face=-0.3,look=(0,-1) if fall<1 else (1,0.3),expr='wide',pose='clasp',sweat=True,mouth=0,walk=lt*2 if 0<step<1 else None)
    if fall<1: iron_hand(ctx,1060,lerp(-200,1060,fall),1.0,math.pi+0.1)
    else:
        iron_hand(ctx,1080,1060,1.0,math.pi*0.52)
        dust(ctx,1080,1060,clamp((lt-crash_t)/1.6))
    crowd(ctx,t,1180,24,cheer=0)
    ctx.restore()
    if crash_t<lt<crash_t+0.15: overlay_tint(ctx,(1,1,1),0.9)
    if crash_t<lt<crash_t+1.0: text(ctx,"CRASH!",960,280,150,'#ffffff',font="Fredoka Light",outline=(0.4,0,0.1,1),olw=18)
    vignette(ctx,0.5)
@shot('fest_after')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,800,1.6),(880,780,1.8))
    fest_bg(ctx,t,0.6,0,0,missing=True)
    A(ctx,'emma',760,1040,0.95,t,face=0.5,look=(1,0.4),expr='wide',pose='clasp',sweat=True,mouth=0)
    iron_hand(ctx,1080,1060,1.0,math.pi*0.52); dust(ctx,1080,1060,0.6+clamp(lt/4)*0.4)
    # measure line
    k=clamp((lt-2.5)/0.5)
    if k>0:
        setc(ctx,'#7fe8ff',k); ctx.set_line_width(4); ctx.move_to(820,1080); ctx.line_to(1020,1080); ctx.stroke()
        text(ctx,"1 cm",920,1120,34,(0.5,0.9,1,k),font="DejaVu Sans Mono")
    ctx.restore()
def fest_pair(ctx,t,lt,emma_kw=None,noah_kw=None):
    fest_bg(ctx,t,0.6,0,0,missing=True)
    iron_hand(ctx,1350,1060,1.0,math.pi*0.52)
    A(ctx,'emma',760,1040,0.95,t,**(emma_kw or dict(face=0.5,look=(1,0),expr='wide',pose='clasp',blush=0.4)))
    A(ctx,'noah',1050,1040,1.0,t,**(noah_kw or dict(face=-0.5,look=(-1,0),pose='down',expr='worried')))
@shot('fest_two_after')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,580,1.6),(900,580,1.75))
    fest_pair(ctx,t,lt); crowd(ctx,t,1300,10,seed=6,cheer=0)
    ctx.restore()
@shot('fest_voss')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,620,1.0),(1580,540,2.4),f=lambda u:ease(clamp((u-0.2)/0.8)))
    fest_bg(ctx,t,0.6,0,0,missing=True)
    A(ctx,'voss',1580,1000,0.8,t,face=-0.3,pose='down',mouth=0)
    crowd(ctx,t,1180,16,seed=9)
    ctx.restore()
    if lt>D-1.2:
        k=math.sin(clamp((lt-(D-1.2))/0.6)*math.pi); star4(ctx,1000,420,60*k); setc(ctx,'#ffffff',k); ctx.fill()
    vignette(ctx,0.6)
# ---------- resolution ----------
@shot('res_three')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1000,580,1.35),(1000,580,1.45))
    fest_bg(ctx,t,0.6,0,0,missing=True)
    it=TL.line_at(t); i=it['i'] if it else 0
    e_pose='hips' if TL.speaking('emma',t) else 'clasp'
    A(ctx,'voss',1450,1040,1.0,t,face=-0.5,pose='down')
    A(ctx,'emma',980,1040,0.95,t,face=0.5,look=(1,0),pose=e_pose,expr='angry' if TL.speaking('emma',t) else 'normal')
    A(ctx,'noah',650,1040,1.0,t,face=0.5,look=(1,0),pose='reach' if TL.speaking('noah',t) else 'down',expr='normal')
    ctx.restore(); PET_FEW.draw(ctx,t,0.6)
@shot('res_noah')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(760,560,2.0),(760,540,2.3))
    fest_bg(ctx,t,0.6,0,0,missing=True)
    A(ctx,'noah',760,1060,1.05,t,face=0.45,look=(1,0),pose='down',expr='determined')
    ctx.restore(); PET_FEW.draw(ctx,t,0.6); vignette(ctx,0.45)
@shot('res_leave')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(900,600,1.3))
    fest_bg(ctx,t,0.6,0,0,missing=True)
    A(ctx,'voss',lerp(1450,2300,clamp(lt/4)),1040,1.0,t,face=0.6,walk=lt*1.1,flip=True,mouth=0)
    A(ctx,'emma',980,1040,0.95,t,face=-0.4,look=(-1,0),pose='clasp',blush=0.5,mouth=0)
    A(ctx,'noah',650,1040,1.0,t,face=0.4,look=(1,0),pose='down',expr='happy' if lt>3.5 else 'normal',mouth=0)
    ctx.restore(); PET.draw(ctx,t,0.8); fade(ctx,lt,D,0,0.5)
# ---------- confession ----------
def conf_draw(ctx,t,noah_kw=None,emma_kw=None,hold=False):
    bg(ctx,'rooftop')
    A(ctx,'noah',820,1060,1.0,t,sit=True,**(noah_kw or dict(face=0.4,look=(1,0),pose='down',blush=0.4)))
    A(ctx,'emma',1100,1060,1.0,t,sit=True,flip=True,**(emma_kw or dict(face=0.4,look=(1,0),pose='clasp',blush=0.5)))
@shot('conf_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,380,1.0),(960,600,1.15)); conf_draw(ctx,t); ctx.restore(); PET.draw(ctx,t,1.0); fade(ctx,lt,D,0.6,0)
@shot('conf_two')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,640,1.6),(960,640,1.7))
    sp=TL.speaking('emma',t)
    conf_draw(ctx,t,dict(face=0.3,look=(0.3,-0.6) if lt<6 else (1,0),pose='down',blush=0.3),dict(face=0.4,look=(1,0),pose='hips' if sp else 'clasp',expr='normal',blush=0.5,mouth_shape='pout'))
    ctx.restore(); PET.draw(ctx,t,1.0)
@shot('conf_noah')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(820,560,2.6),(820,550,2.8))
    conf_draw(ctx,t,dict(face=0.5,look=(1,0),pose='down',blush=lerp(0.4,0.9,clamp(lt/5)),expr='normal'))
    ctx.restore(); PET.draw(ctx,t,0.9); vignette(ctx,0.45)
@shot('conf_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,2.6),(1100,550,2.8))
    it=TL.line_at(t); last=it and 'one hundred' in it['text']
    conf_draw(ctx,t,None,dict(face=0.5,look=(1,0),pose='chin' if last else 'clasp',blush=0.9 if last else 0.6,expr='normal',mouth_shape='grin' if not TL.speaking('emma',t) else None))
    ctx.restore(); PET.draw(ctx,t,0.9); vignette(ctx,0.45)
    if last: sparkles(ctx,t,1100,400,400,12,color='#ffd0ea')
@shot('conf_hand')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a6a'),(1,'#6a2a8a')])); ctx.paint(); stars(ctx,t,120,seed=31,area=(0,0,W,H))
    k=ease(clamp(lt/2.5))
    hand_close(ctx,lerp(300,780,k),640,1.3,'#2141c4',rot=math.pi)
    hand_close(ctx,lerp(1620,1140,k),660,1.3,'#ff4fae',rot=0)
    if k>0.9:
        a=clamp((lt-2.5)/0.6)
        ctx.set_source(radgrad(960,640,10,400,[(0,(1,0.7,0.9,0.6*a)),(1,(1,0.6,0.9,0))])); ctx.paint()
        for i in range(8):
            x=960+math.sin(i*1.7+t)*260; y=560-((t*90+i*60)%420)
            ctx.save(); ctx.translate(x,y); heart(ctx,0,0,22*a); setc(ctx,'#ff7ac0',0.9*a); ctx.fill(); ctx.restore()
    PET.draw(ctx,t,1.0)
    # second half: pull back to both smiling
    if lt>D*0.55:
        a=clamp((lt-D*0.55)/0.6)
        ctx.save(); ctx.push_group(); camlerp(ctx,lt-D*0.55,D*0.45,(960,600,1.8),(960,620,1.6))
        conf_draw(ctx,t,dict(face=0.5,look=(1,0),pose='reach',blush=0.9,expr='happy'),dict(face=0.5,look=(1,0),pose='reach',blush=0.9,expr='happy'))
        ctx.pop_group_to_source(); ctx.paint_with_alpha(a); ctx.restore(); PET.draw(ctx,t,a)
    vignette(ctx,0.4)
@shot('conf_sky')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,640,1.2),(960,300,1.0))
    conf_draw(ctx,t,dict(face=0.5,look=(1,-0.2),pose='reach',blush=0.8,expr='happy'),dict(face=0.5,look=(1,-0.2),pose='reach',blush=0.8,expr='happy'))
    ctx.restore(); PET.draw(ctx,t,1.0); PET_BIG.draw(ctx,t,0.6)
    n=41000+int(207*clamp(lt/(D*0.7)))
    a=clamp((lt-1)/0.5)
    text(ctx,f"{n:,}",960,180,80,(1,0.85,0.95,a),font="DejaVu Sans Mono",outline=(0.3,0.05,0.4,a),olw=10)
    fade(ctx,lt,D,0,0.6)
# ---------- epilogue ----------
@shot('epi_paper')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#d9a46a'),(1,'#b07a48')])); ctx.paint()
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1150,900,1.8),f=lambda u:ease(clamp((u-0.4)/0.6)))
    test_paper(ctx,960,620,0.95,0,lt,write=0,wrong=1,score=1,heart_k=clamp((lt-D*0.55)/0.5))
    ctx.restore(); fade(ctx,lt,D,0.5,0)
@shot('epi_teacher')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1250,520,1.9),(1250,500,2.1))
    bg(ctx,'classroom'); A(ctx,'harlan',1250,960,1.05,t,pose='hold',face=-0.2,brow=-1,expr='wide' if lt>1.5 else 'normal',hand_obj=_paper_in_hand)
    ctx.restore()
@shot('epi_noah')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(900,640,1.5),(900,640,1.6))
    bg(ctx,'classroom')
    A(ctx,'emma',1150,1000,0.92,t,sit=True,face=-0.3,pose='chin',blush=0.9,expr='happy' if lt>1.5 else 'normal',mouth=0)
    desk(ctx,1150,850,0.9)
    A(ctx,'noah',820,1160,1.05,t,sit=True,face=0.5,look=(1,0),pose='shrug',expr='normal',blush=0.4,mouth_shape='grin' if not TL.speaking('noah',t) else None)
    desk(ctx,820,990,1.05)
    ctx.restore()
    if lt>D-1.2:
        a=clamp((lt-(D-1.2))/0.3); text(ctx,"♥",1300,380,120,(1,0.3,0.6,a),font="DejaVu Sans")
    fade(ctx,lt,D,0,0.5)
# ---------- outro ----------
@shot('outro_q')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.05))
    bg(ctx,'courtyard')
    A(ctx,'noah',560,1060,1.05,t,face=0.4,look=(1,0),pose='down',blush=0.4,mouth=0)
    A(ctx,'emma',1360,1060,1.0,t,face=-0.4,look=(-1,0),pose='chin',blush=0.6,mouth=0)
    ctx.restore(); PET.draw(ctx,t,0.9)
    a=ease_out(clamp((lt-0.4)/0.6))
    ctx.save(); ctx.translate(960,330); ctx.scale(lerp(0.7,1,a),lerp(0.7,1,a))
    rrect(ctx,-560,-150,1120,260,40); setc(ctx,'#2a1040',0.85*a); ctx.fill_preserve(); setc(ctx,'#ff6ac0',a); ctx.set_line_width(5); ctx.stroke()
    text(ctx,"Would you keep his secret…",0,-50,64,(1,1,1,a),font="Fredoka Light")
    text(ctx,"or tell the whole world?",0,40,64,(1,0.6,0.85,a),font="Fredoka Light")
    ctx.restore()
    k=clamp((lt-1.5)/0.4)
    text(ctx,"COMMENT BELOW",960,560+math.sin(t*4)*6,44,(1,0.9,0.5,k),font="Nunito ExtraLight",outline=(0.2,0,0.3,k),olw=8)
    fade(ctx,lt,D,0.4,0)
@shot('outro_logo')
def _(ctx,t,lt,D):
    ctx.set_source_surface(BANNER,0,(H-1067)/2); ctx.paint()
    PET_BIG.draw(ctx,t,0.6)
    a=ease_out(clamp((lt-2.0)/0.5))
    # subscribe button
    ctx.save(); ctx.translate(960,960); s=lerp(0.6,1,a)*(1+0.04*math.sin(t*6)); ctx.scale(s,s)
    clicked=lt>4.6
    rrect(ctx,-230,-50,460,100,50); setc(ctx,'#888888' if clicked else '#ff2a4a',a); ctx.fill()
    text(ctx,"SUBSCRIBED" if clicked else "SUBSCRIBE",0,16,46,(1,1,1,a),font="Nunito ExtraLight")
    ctx.restore()
    if lt>3.6:
        k=ease(clamp((lt-3.6)/0.8)); cx=lerp(1500,1000,k); cy=lerp(1100,985,k)
        ctx.move_to(cx,cy); ctx.line_to(cx,cy+60); ctx.line_to(cx+15,cy+46); ctx.line_to(cx+30,cy+75); ctx.line_to(cx+40,cy+70); ctx.line_to(cx+26,cy+42); ctx.line_to(cx+45,cy+40); ctx.close_path(); fill_stroke(ctx,'#ffffff',3,'#000000')

    fade(ctx,lt,D,0.5,1.2)

# index shots by name for multi-use
TL.SHOTS_BY_NAME={}
for s in TL.SHOTS: TL.SHOTS_BY_NAME.setdefault(s['name'],s)
