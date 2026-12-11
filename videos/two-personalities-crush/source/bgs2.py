import cairo, math, random
from lib import *
import bgs
from bgs import cherry_tree, clock_tower_building, night_sky, clouds

def crowd_dots(ctx,x0,y0,x1,y1,R,density=1.0,dark=False):
    cols=['#ff5a7a','#ffd04a','#5ac8ff','#ffffff','#ff8ad0','#8aff9a','#c89aff','#ff9a4a']
    rows=int((y1-y0)/14)
    for r in range(rows):
        y=y0+r*14; 
        for i in range(int((x1-x0)/13*density)):
            x=x0+i*13/density+R.uniform(-3,3)
            setc(ctx,R.choice(cols),R.uniform(0.35,0.8) if not dark else 0.4); ctx.arc(x,y+R.uniform(-3,3),R.uniform(3.5,5.5),0,6.28); ctx.fill()

def bg_stadium(ctx):
    night_sky(ctx,'#060824','#141a5a','#3a2a7a')
    stars(ctx,0,120,seed=3,area=(0,0,W,300))
    R=random.Random(5)
    # stands bowl
    ctx.move_to(-100,640); ctx.curve_to(300,180,1620,180,2020,640); ctx.line_to(2020,700); ctx.line_to(-100,700); ctx.close_path()
    ctx.set_source(lingrad(0,200,0,700,[(0,'#2a1a4a'),(1,'#1a0e30')])); ctx.fill()
    ctx.save(); ctx.move_to(-100,640); ctx.curve_to(300,190,1620,190,2020,640); ctx.line_to(2020,690); ctx.line_to(-100,690); ctx.close_path(); ctx.clip()
    crowd_dots(ctx,-100,220,2020,690,R,1.0); ctx.restore()
    for k in range(4):
        setc(ctx,'#0a0618',0.6); ctx.set_line_width(5); y=320+k*90; ctx.move_to(-100,y+260); ctx.curve_to(400,y-60,1520,y-60,2020,y+260); ctx.stroke()
    # roof ring
    ctx.move_to(-100,420); ctx.curve_to(300,60,1620,60,2020,420); ctx.set_line_width(30); setc(ctx,'#3a3a5a'); ctx.stroke()
    # floodlights
    for x in (180,760,1160,1740):
        y=150 if x in (760,1160) else 260
        ctx.set_source(radgrad(x,y,5,260,[(0,(1,1,0.95,0.9)),(0.2,(1,1,0.9,0.35)),(1,(1,1,0.9,0))])); ctx.arc(x,y,260,0,6.28); ctx.fill()
        rrect(ctx,x-50,y-22,100,44,6); setc(ctx,'#fffbe8'); ctx.fill()
    # big screen
    rrect(ctx,800,300,320,150,10); setc(ctx,'#0a0a1a'); ctx.fill(); ctx.set_line_width(5); setc(ctx,'#6a6a8a'); ctx.stroke()
    # infield & track
    ctx.rectangle(0,690,W,390); setc(ctx,'#2a8a4a'); ctx.fill()
    for i in range(10): ctx.rectangle(0,690+i*40,W,20); setc(ctx,'#ffffff',0.04); ctx.fill()
    ctx.move_to(0,760); ctx.line_to(W,760); ctx.line_to(W,H); ctx.line_to(0,H); ctx.close_path(); setc(ctx,'#c8483a'); ctx.fill()
    setc(ctx,'#ffffff',0.85); ctx.set_line_width(3)
    for i in range(9): y=760+i*(i+6)*4.4; ctx.move_to(0,y); ctx.line_to(W,y); ctx.stroke()
    ctx.rectangle(0,690,W,70); setc(ctx,'#2a8a4a'); ctx.fill()
    ctx.rectangle(0,740,W,22); setc(ctx,'#4a5a8a'); ctx.fill()
    for i in range(0,W,400): text(ctx,"WORLD CHAMPIONSHIPS",i+200,758,18,"#ffffff",align="center")

def bg_trackside(ctx):
    # horizontal strip for side tracking (tileable horizontally at 1920)
    night_sky(ctx,'#060824','#141a5a','#2a1a5a')
    R=random.Random(9)
    ctx.rectangle(0,120,W,520); setc(ctx,'#1a0e30'); ctx.fill()
    crowd_dots(ctx,0,140,W,620,R,1.1)
    for i in range(0,W,480):
        rrect(ctx,i+40,610,400,60,4); setc(ctx,'#2a3a8a'); ctx.fill(); text(ctx,"WORLD CHAMPIONSHIPS",i+240,652,30,'#ffffff')
    ctx.rectangle(0,670,W,410); setc(ctx,'#c8483a'); ctx.fill()
    setc(ctx,'#ffffff',0.8)
    for k in range(5): ctx.rectangle(0,700+k*95,W,5); ctx.fill()

def bg_dawn_track(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#3a3a9a'),(0.35,'#c86aa8'),(0.6,'#ffb07a'),(1,'#ffd9a0')])); ctx.paint()
    ctx.set_source(radgrad(1450,600,30,520,[(0,(1,0.95,0.7,0.9)),(0.3,(1,0.8,0.5,0.35)),(1,(1,0.7,0.5,0))])); ctx.paint()
    ctx.arc(1450,600,80,0,6.28); setc(ctx,'#fff3c0'); ctx.fill()
    R=random.Random(4); clouds(ctx,R,6,(1,0.85,0.9),0.4,380)
    ctx.save(); ctx.translate(500,0); ctx.scale(0.6,0.6); ctx.translate(-960/0.6+960, 330/0.6); clock_tower_building(ctx,960,620,night=False,lit=False); ctx.restore()
    cherry_tree(ctx,150,720,0.9,R); cherry_tree(ctx,1800,720,1.0,R)
    # bleachers
    for k in range(5):
        ctx.rectangle(1000,560+k*30,560,14); setc(ctx,'#8a9ab8'); ctx.fill()
    ctx.rectangle(0,640,W,440); setc(ctx,'#5aa85a'); ctx.fill()
    # oval track curve
    ctx.move_to(-200,1080); ctx.curve_to(-100,760,400,690,1000,690); ctx.curve_to(1600,690,2100,760,2100,1080); ctx.line_to(2100,1080)
    ctx.set_line_width(260); setc(ctx,'#d0604a'); ctx.stroke()
    setc(ctx,'#ffffff',0.75); ctx.set_line_width(3)
    for k in range(-2,3):
        o=k*48; ctx.move_to(-200,1080+o); ctx.curve_to(-100,760+o,400,690+o,1000,690+o); ctx.curve_to(1600,690+o,2100,760+o,2100,1080+o); ctx.stroke()
    ctx.rectangle(940,560,8,170); setc(ctx,'#ffffff'); ctx.fill()
    ctx.set_source(lingrad(0,0,0,H,[(0,(1,0.8,0.6,0)),(1,(1,0.7,0.5,0.15))])); ctx.paint()

def bg_emma_room(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#4a3a7a'),(1,'#2a1e4a')])); ctx.paint()
    # window
    rrect(ctx,1250,140,460,420,10); setc(ctx,'#e8d8ff'); ctx.fill()
    ctx.rectangle(1270,160,420,380); ctx.set_source(lingrad(0,160,0,540,[(0,'#0a0e4a'),(1,'#5a2a8a')])); ctx.fill()
    ctx.save(); ctx.rectangle(1270,160,420,380); ctx.clip(); stars(ctx,0,60,seed=7,area=(1270,160,1690,450)); ctx.arc(1600,240,40,0,6.28); setc(ctx,'#fff6dd'); ctx.fill(); ctx.restore()
    setc(ctx,'#e8d8ff'); ctx.rectangle(1476,160,8,380); ctx.fill()
    # fairy lights
    for i in range(22):
        x=60+i*85; y=80+math.sin(i*0.9)*18
        ctx.set_source(radgrad(x,y,2,26,[(0,(1,0.9,0.6,0.9)),(1,(1,0.8,0.5,0))])); ctx.arc(x,y,26,0,6.28); ctx.fill()
    setc(ctx,'#2a1a3a'); ctx.set_line_width(2); ctx.move_to(60,80)
    for i in range(22): ctx.line_to(60+i*85,80+math.sin(i*0.9)*18)
    ctx.stroke()
    # poster
    rrect(ctx,180,180,260,360,6); setc(ctx,'#2141c4'); ctx.fill(); text(ctx,"RUN",310,300,90,'#ffffff',font="Fredoka Light"); text(ctx,"NOAH",310,400,70,'#ff8ad0',font="Fredoka Light")
    # bed
    rrect(ctx,0,720,900,200,30); setc(ctx,'#ff7ac0'); ctx.fill()
    rrect(ctx,40,680,260,90,40); setc(ctx,'#ffffff'); ctx.fill()
    ctx.rectangle(0,880,W,200); setc(ctx,'#6a4a5a'); ctx.fill()
    # desk + lamp
    ctx.rectangle(1150,700,700,30); setc(ctx,'#c89a7a'); ctx.fill(); ctx.rectangle(1180,730,20,200); ctx.rectangle(1800,730,20,200); ctx.fill()
    ctx.set_source(radgrad(1700,640,10,300,[(0,(1,0.9,0.6,0.4)),(1,(1,0.9,0.6,0))])); ctx.arc(1700,640,300,0,6.28); ctx.fill()

def bg_hotel(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0a2a'),(1,'#1a1440')])); ctx.paint()
    ctx.rectangle(200,80,1520,700); ctx.set_source(lingrad(0,80,0,780,[(0,'#0a0830'),(1,'#3a1a5a')])); ctx.fill()
    R=random.Random(12)
    for i in range(60):
        bx=200+i*26; bh=R.uniform(150,560); ctx.rectangle(bx,780-bh,24,bh); setc(ctx,'#140c30'); ctx.fill()
        for k in range(int(bh/22)):
            if R.random()<0.35: ctx.rectangle(bx+4+R.randint(0,1)*9,780-bh+8+k*22,6,8); setc(ctx,R.choice(['#ffd98a','#ff7ad0','#7ae8ff']),0.85); ctx.fill()
    # tokyo tower
    ctx.move_to(1300,780); ctx.line_to(1360,300); ctx.line_to(1420,780); ctx.close_path(); setc(ctx,'#ff5a3a'); ctx.fill()
    ctx.rectangle(1330,520,60,14); setc(ctx,'#ffffff'); ctx.fill()
    setc(ctx,'#3a2a5a'); ctx.set_line_width(20); ctx.rectangle(200,80,1520,700); ctx.stroke(); ctx.move_to(960,80); ctx.line_to(960,780); ctx.stroke()
    ctx.rectangle(0,780,W,300); setc(ctx,'#2a2040'); ctx.fill()
    rrect(ctx,300,820,1300,260,30); setc(ctx,'#e8e8f4'); ctx.fill()

def bg_train(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a3a'),(1,'#0a0a1a')])); ctx.paint()
    ctx.rectangle(0,700,W,380); setc(ctx,'#2a2a4a'); ctx.fill()
    for i in range(3): rrect(ctx,100+i*620,150,520,420,40); setc(ctx,'#05051a'); ctx.fill()

BG2={'stadium':bg_stadium,'trackside':bg_trackside,'dawn':bg_dawn_track,'room':bg_emma_room,'hotel':bg_hotel,'train':bg_train}
bgs.BGS.update(BG2)
