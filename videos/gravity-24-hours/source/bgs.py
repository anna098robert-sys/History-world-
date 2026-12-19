import cairo, math, random
from lib import *
_cache={}
def cached(name,fn,scale=1.5):
    if name not in _cache:
        s=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(W*scale),int(H*scale)); c=cairo.Context(s); c.scale(scale,scale); fn(c)
        _cache[name]=(s,scale)
    return _cache[name]
def paint_bg(ctx,name,fn):
    s,sc=cached(name,fn)
    ctx.save(); ctx.scale(1/sc,1/sc); ctx.set_source_surface(s,0,0); ctx.get_source().set_filter(cairo.FILTER_GOOD); ctx.paint(); ctx.restore()

def cherry_tree(ctx,x,y,s,R,dark=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    tr='#3a2240' if dark else '#5a3448'
    ctx.move_to(-18,0); ctx.curve_to(-14,-120,-30,-200,-60,-260); ctx.line_to(-40,-270); ctx.curve_to(-10,-220,0,-200,8,-180)
    ctx.curve_to(30,-230,60,-250,90,-270); ctx.line_to(100,-255); ctx.curve_to(50,-220,20,-150,18,0); ctx.close_path(); setc(ctx,tr); ctx.fill()
    cols=['#ff9fd0','#ffb8de','#f77fbf','#ffd0ea'] if not dark else ['#c45aa8','#d870b8','#a8489a','#e48ac8']
    for i in range(70):
        a=R.uniform(0,6.28); r=R.uniform(0,170)*R.uniform(0.6,1)
        bx=math.cos(a)*r*1.3; by=-300+math.sin(a)*r*0.75
        setc(ctx,R.choice(cols),0.9); ellipse(ctx,bx,by,R.uniform(30,60),R.uniform(25,45)); ctx.fill()
    for i in range(60):
        a=R.uniform(0,6.28); r=R.uniform(0,190)
        setc(ctx,'#ffffff',0.5); ctx.arc(math.cos(a)*r*1.3,-300+math.sin(a)*r*0.75,R.uniform(2,5),0,6.28); ctx.fill()
    ctx.restore()

def clock_tower_building(ctx,cx,base,night=True,lit=True):
    wall='#c86fae' if night else '#e8a0b8'; wall2='#9a4c8c' if night else '#c87898'; roof='#4a2a6a'
    # main building
    ctx.rectangle(cx-520,base-260,1040,260); setc(ctx,wall2); ctx.fill()
    ctx.rectangle(cx-500,base-250,1000,250); ctx.set_source(lingrad(0,base-250,0,base,[(0,wall),(1,wall2)])); ctx.fill()
    ctx.move_to(cx-540,base-250); ctx.line_to(cx+540,base-250); ctx.line_to(cx+500,base-290); ctx.line_to(cx-500,base-290); ctx.close_path(); setc(ctx,roof); ctx.fill()
    for row in range(2):
        for i in range(10):
            if 4<=i<=5: continue
            wx=cx-470+i*96; wy=base-225+row*110
            ctx.rectangle(wx,wy,56,72); setc(ctx,'#ffd98a' if (lit and (i*3+row)%4!=0) else '#3a2a6a'); ctx.fill()
            setc(ctx,wall2); ctx.set_line_width(4); ctx.move_to(wx+28,wy); ctx.line_to(wx+28,wy+72); ctx.stroke(); ctx.move_to(wx,wy+36); ctx.line_to(wx+56,wy+36); ctx.stroke()
    # tower
    tw=200
    ctx.rectangle(cx-tw/2,base-700,tw,700); ctx.set_source(lingrad(cx-tw/2,0,cx+tw/2,0,[(0,wall2),(0.3,wall),(1,wall2)])); ctx.fill()
    ctx.move_to(cx-tw/2-30,base-700); ctx.line_to(cx,base-900); ctx.line_to(cx+tw/2+30,base-700); ctx.close_path(); setc(ctx,roof); ctx.fill()
    ctx.rectangle(cx-tw/2-20,base-710,tw+40,20); setc(ctx,'#5a3a7a'); ctx.fill()
    # door arch
    ctx.move_to(cx-50,base); ctx.line_to(cx-50,base-110); ctx.arc(cx,base-110,50,math.pi,0); ctx.line_to(cx+50,base); ctx.close_path(); setc(ctx,'#3a2050'); ctx.fill()
    return (cx,base-560)  # clock center

def draw_clock_face(ctx,x,y,r,hour_a,min_a,glow=0.0,hand_missing=False):
    if glow>0:
        ctx.set_source(radgrad(x,y,r*0.5,r*2.2,[(0,(1,0.95,0.7,0.6*glow)),(1,(1,0.9,0.6,0)) ])); ctx.arc(x,y,r*2.2,0,6.28); ctx.fill()
    ctx.arc(x,y,r+10,0,6.28); setc(ctx,'#5a3a7a'); ctx.fill()
    ctx.arc(x,y,r,0,6.28); ctx.set_source(radgrad(x,y,0,r,[(0,'#fffbe8'),(1,'#f2dcb0')])); ctx.fill()
    setc(ctx,'#3a2050')
    for i in range(12):
        a=i/12*6.283; ctx.set_line_width(6 if i%3==0 else 3)
        ctx.move_to(x+math.sin(a)*r*0.8,y-math.cos(a)*r*0.8); ctx.line_to(x+math.sin(a)*r*0.92,y-math.cos(a)*r*0.92); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_width(9); ctx.move_to(x,y); ctx.line_to(x+math.sin(hour_a)*r*0.5,y-math.cos(hour_a)*r*0.5); ctx.stroke()
    if not hand_missing:
        ctx.set_line_width(6); ctx.move_to(x,y); ctx.line_to(x+math.sin(min_a)*r*0.78,y-math.cos(min_a)*r*0.78); ctx.stroke()
    ctx.arc(x,y,8,0,6.28); ctx.fill()

def night_sky(ctx,top='#141a6a',mid='#3a2a9a',bot='#a24aa6'):
    ctx.set_source(lingrad(0,0,0,H,[(0,top),(0.55,mid),(1,bot)])); ctx.paint()
def clouds(ctx,R,n=6,color=(0.75,0.45,0.85),alpha=0.35,ymax=450):
    for i in range(n):
        x=R.uniform(0,W); y=R.uniform(60,ymax); s=R.uniform(0.6,1.4)
        setc(ctx,color,alpha)
        for j in range(5): ellipse(ctx,x+j*60*s-120*s,y+math.sin(j*1.7)*10*s,70*s,35*s); ctx.fill()

def bg_courtyard(ctx,festival=False):
    R=random.Random(7)
    night_sky(ctx)
    stars(ctx,0,n=180,seed=11,area=(0,0,W,520))
    ctx.arc(1600,170,70,0,6.28); setc(ctx,'#fff3d6'); ctx.fill()
    ctx.set_source(radgrad(1600,170,60,260,[(0,(1,0.95,0.85,0.35)),(1,(1,0.9,0.8,0))])); ctx.arc(1600,170,260,0,6.28); ctx.fill()
    clouds(ctx,R)
    # far city
    for i in range(30):
        bx=i*70-20; bh=R.uniform(80,220); ctx.rectangle(bx,820-bh,64,bh); setc(ctx,'#4a2a7a'); ctx.fill()
    clock_tower_building(ctx,960,830)
    cherry_tree(ctx,180,880,1.2,R); cherry_tree(ctx,1760,880,1.25,R)
    # ground
    ctx.rectangle(0,830,W,250); ctx.set_source(lingrad(0,830,0,H,[(0,'#5a3a8a'),(1,'#2a1a4a')])); ctx.fill()
    setc(ctx,'#7a5aaa',0.5); ctx.set_line_width(3)
    for i in range(-10,30): ctx.move_to(960+(i-10)*40,830); ctx.line_to(960+(i-10)*160,H); ctx.stroke()
    # railing
    setc(ctx,'#2a1a40'); ctx.rectangle(0,860,W,10); ctx.fill()
    for i in range(0,W,60):
        if 700<i<1220: continue
        ctx.rectangle(i,860,8,70); ctx.fill()
    ctx.rectangle(0,925,700,8); ctx.fill(); ctx.rectangle(1220,925,700,8); ctx.fill()
    if festival:
        for row,(y0,sag) in enumerate([(380,90),(470,70)]):
            setc(ctx,'#2a1a40'); ctx.set_line_width(3); ctx.move_to(0,y0); ctx.curve_to(W*0.33,y0+sag,W*0.66,y0+sag,W,y0); ctx.stroke()
            for i in range(18):
                u=(i+0.5)/18; lx=u*W; ly=y0+sag*4*u*(1-u)*0.75+12
                col=['#ff5a7a','#ffb03a','#ff7ad0','#ffe066'][i%4]
                ctx.set_source(radgrad(lx,ly,5,60,[(0,(*hexc(col)[:3],0.6)),(1,(*hexc(col)[:3],0))])); ctx.arc(lx,ly,60,0,6.28); ctx.fill()
                ellipse(ctx,lx,ly,16,20); setc(ctx,col); ctx.fill()
                setc(ctx,'#2a1a40'); ctx.rectangle(lx-8,ly-24,16,5); ctx.fill()

def bg_classroom(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#e9e0f6'),(1,'#d4c6ec')])); ctx.paint()
    # windows left
    for i in range(2):
        wx=60+i*330; ctx.rectangle(wx,170,280,430); setc(ctx,'#ffffff'); ctx.fill()
        ctx.rectangle(wx+12,182,256,406); ctx.set_source(lingrad(0,182,0,588,[(0,'#7ab8ff'),(1,'#d6ecff')])); ctx.fill()
        R=random.Random(i+3); ctx.save(); ctx.rectangle(wx+12,182,256,406); ctx.clip()
        cherry_tree(ctx,wx+140,760,1.0,R); ctx.restore()
        setc(ctx,'#ffffff'); ctx.rectangle(wx+136,182,8,406); ctx.fill(); ctx.rectangle(wx+12,380,256,8); ctx.fill()
    # chalkboard
    ctx.rectangle(790,160,1000,440); setc(ctx,'#8a5a3a'); ctx.fill()
    ctx.rectangle(810,180,960,400); ctx.set_source(lingrad(0,180,0,580,[(0,'#2f5a48'),(1,'#244a3a')])); ctx.fill()
    for i,s in enumerate(["∫ x² dx = x³/3 + C","d/dx (sin x) = cos x","lim  (1 + 1/n)ⁿ = e","f(x) = 3x² − 2x + 7"]):
        text(ctx,s,850,260+i*85,46,(1,1,1,0.85),font="DejaVu Sans",bold=False,align='left')
    text(ctx,"POP QUIZ",1600,560,40,(1,0.85,0.4,0.9),font="Fredoka Light")
    # wall clock
    ctx.arc(1840,110,46,0,6.28); setc(ctx,'#ffffff'); ctx.fill_preserve(); setc(ctx,OL); ctx.set_line_width(5); ctx.stroke()
    ctx.move_to(1840,110); ctx.line_to(1840,80); ctx.stroke(); ctx.move_to(1840,110); ctx.line_to(1862,118); ctx.stroke()
    # floor
    ctx.rectangle(0,700,W,380); ctx.set_source(lingrad(0,700,0,H,[(0,'#c79a72'),(1,'#9a6a48')])); ctx.fill()
    setc(ctx,'#8a5a3a',0.4); ctx.set_line_width(3)
    for i in range(0,W+400,120): ctx.move_to(i,700); ctx.line_to(i-300,H); ctx.stroke()
    ctx.rectangle(0,690,W,14); setc(ctx,'#b08ad0'); ctx.fill()

def desk(ctx,x,y,s=1.0,paper=None):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    setc(ctx,'#6a4a3a'); ctx.rectangle(-150,0,14,170); ctx.fill(); ctx.rectangle(136,0,14,170); ctx.fill()
    ctx.move_to(-175,-12); ctx.line_to(175,-12); ctx.line_to(165,22); ctx.line_to(-165,22); ctx.close_path(); fill_stroke(ctx,'#d9a46a',4)
    ctx.rectangle(-165,22,330,16); fill_stroke(ctx,'#b07a48',3)
    if paper: paper(ctx)
    ctx.restore()

def bg_library(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#6a3a3a'),(1,'#3a1e2a')])); ctx.paint()
    # big arched window center
    wx,wy,ww,wh=760,120,400,560
    ctx.move_to(wx,wy+wh); ctx.line_to(wx,wy+200); ctx.arc(wx+ww/2,wy+200,ww/2,math.pi,0); ctx.line_to(wx+ww,wy+wh); ctx.close_path()
    ctx.set_source(lingrad(0,wy,0,wy+wh,[(0,'#ff9a6a'),(0.6,'#ffcf7a'),(1,'#ffe8a8')])); ctx.fill()
    ctx.arc(wx+ww/2,wy+420,80,0,6.28); setc(ctx,'#fff3c8',0.9); ctx.fill()
    setc(ctx,'#3a1e2a'); ctx.set_line_width(12); ctx.move_to(wx+ww/2,wy); ctx.line_to(wx+ww/2,wy+wh); ctx.stroke(); ctx.move_to(wx,wy+300); ctx.line_to(wx+ww,wy+300); ctx.stroke()
    # light shaft
    ctx.move_to(wx,wy+wh); ctx.line_to(wx+ww,wy+wh); ctx.line_to(wx+ww+300,H); ctx.line_to(wx-300,H); ctx.close_path(); setc(ctx,'#ffd890',0.12); ctx.fill()
    R=random.Random(4)
    for side in (0,1):
        x0=40 if side==0 else 1200
        ctx.rectangle(x0,80,680,640); setc(ctx,'#4a2418'); ctx.fill()
        for sh in range(5):
            sy=110+sh*125
            x=x0+20
            while x<x0+660:
                bw=R.uniform(18,36); bh=R.uniform(80,110)
                ctx.rectangle(x,sy+110-bh,bw,bh); setc(ctx,R.choice(['#c84a5a','#3a6aa8','#e8b04a','#5a9a6a','#8a4aa8','#e07a3a','#d8c8a8'])); ctx.fill()
                setc(ctx,'#ffffff',0.25); ctx.rectangle(x+3,sy+120-bh,bw-6,4); ctx.fill()
                x+=bw+2
            ctx.rectangle(x0,sy+110,680,14); setc(ctx,'#2a140c'); ctx.fill()
    ctx.rectangle(0,720,W,360); ctx.set_source(lingrad(0,720,0,H,[(0,'#5a2e24'),(1,'#2a1410')])); ctx.fill()

def bg_rooftop(ctx):
    night_sky(ctx,'#0a0e4a','#2a2088','#8a3a9a')
    stars(ctx,0,n=320,seed=21,area=(0,0,W,700))
    # milky glow
    ctx.set_source(radgrad(1300,250,0,600,[(0,(0.7,0.5,1,0.25)),(1,(0.5,0.3,0.9,0))])); ctx.paint()
    ctx.arc(380,180,55,0,6.28); setc(ctx,'#fff6dd'); ctx.fill()
    R=random.Random(9)
    for i in range(40):
        bx=i*52-30; bh=R.uniform(60,260)
        ctx.rectangle(bx,760-bh,48,bh); setc(ctx,'#24145a'); ctx.fill()
        for k in range(int(bh/30)):
            if R.random()<0.4: ctx.rectangle(bx+8+R.randint(0,2)*12,760-bh+10+k*30,7,10); setc(ctx,'#ffd98a',0.85); ctx.fill()
    ctx.rectangle(0,760,W,320); ctx.set_source(lingrad(0,760,0,H,[(0,'#3a2a6a'),(1,'#1a1030')])); ctx.fill()
    # fence
    setc(ctx,'#1a0e30'); ctx.rectangle(0,700,W,10); ctx.fill(); ctx.rectangle(0,800,W,10); ctx.fill()
    ctx.set_line_width(3)
    for i in range(0,W,36): ctx.move_to(i,700); ctx.line_to(i,860); ctx.stroke()
    cherry_tree(ctx,1880,1300,1.6,R,dark=False)

def bg_hallway(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#dfe6ff'),(1,'#c4c8f0')])); ctx.paint()
    for i in range(14):
        x=i*140-20; ctx.rectangle(x,250,130,470); setc(ctx,'#3a62c8'); ctx.fill_preserve(); setc(ctx,'#24409a'); ctx.set_line_width(4); ctx.stroke()
        for k in range(4): ctx.rectangle(x+30,280+k*14,70,5); setc(ctx,'#24409a'); ctx.fill()
        ctx.rectangle(x+100,460,10,40); setc(ctx,'#c0c8e0'); ctx.fill()
    ctx.rectangle(0,720,W,360); ctx.set_source(lingrad(0,720,0,H,[(0,'#e8d8c8'),(1,'#b8a090')])); ctx.fill()
    for i in range(6):
        ctx.rectangle(i*340+40,40,240,150); setc(ctx,'#a8d8ff'); ctx.fill()

def bg_school_front(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#6aa8ff'),(1,'#ffd0e8')])); ctx.paint()
    R=random.Random(5); clouds(ctx,R,8,(1,1,1),0.8,350)
    clock_tower_building(ctx,960,800,night=False,lit=False)
    cherry_tree(ctx,250,820,1.3,R); cherry_tree(ctx,1680,820,1.3,R)
    ctx.rectangle(0,800,W,280); ctx.set_source(lingrad(0,800,0,H,[(0,'#a8a0b8'),(1,'#7a7088')])); ctx.fill()
    setc(ctx,'#ffffff',0.6); 
    for i in range(0,W,160): ctx.rectangle(i,960,90,10); ctx.fill()

def bg_flashback(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f2e6d0'),(1,'#d8c4a0')])); ctx.paint()
    # machine
    rrect(ctx,1150,250,520,520,30); fill_stroke(ctx,'#b8b0a0',6,'#5a4a3a')
    rrect(ctx,1210,310,400,240,16); fill_stroke(ctx,'#2a3a2a',5,'#5a4a3a')
    text(ctx,"IQ: ERROR",1410,450,64,'#7aff9a',font="DejaVu Sans Mono")
    for i in range(5): ctx.arc(1240+i*80,640,18,0,6.28); setc(ctx,['#e85a5a','#e8c85a','#5ae87a','#5a9ae8','#e85ac8'][i]); ctx.fill()
    ctx.rectangle(0,770,W,310); setc(ctx,'#c8b090'); ctx.fill()
    # chart on wall
    rrect(ctx,200,200,360,260,10); fill_stroke(ctx,'#fffaf0',5,'#5a4a3a')
    setc(ctx,'#5a4a3a'); ctx.set_line_width(4); ctx.move_to(230,420)
    for i in range(10): ctx.line_to(230+i*32,420-(i**1.8)*2.5)
    ctx.stroke()

def bg_parchment(ctx,tint='#f3e3c0'):
    ctx.set_source(lingrad(0,0,W,H,[(0,tint),(1,'#d9bf8a')])); ctx.paint()
    R=random.Random(2)
    for i in range(400):
        setc(ctx,'#8a6a3a',R.uniform(0.02,0.08)); ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(4,40),0,6.28); ctx.fill()
    ctx.set_source(radgrad(W/2,H/2,H*0.3,H,[(0,(0.4,0.25,0.1,0)),(1,(0.4,0.25,0.1,0.55))])); ctx.paint()

BGS={'courtyard':lambda c:bg_courtyard(c,False),'festival':lambda c:bg_courtyard(c,True),'classroom':bg_classroom,'library':bg_library,
     'rooftop':bg_rooftop,'hallway':bg_hallway,'school_front':bg_school_front,'flashback':bg_flashback,'parchment':bg_parchment}
def bg(ctx,name): paint_bg(ctx,name,BGS[name])
