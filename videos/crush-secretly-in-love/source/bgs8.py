import cairo, math, random
from lib import *
import bgs, bgs4, bgs5, bgs7
from bgs5 import skyline

def starfield(ctx,R,n=220,ymax=700):
    for i in range(n):
        ctx.arc(R.uniform(0,W),R.uniform(0,ymax),R.uniform(0.8,2.4),0,6.28); setc(ctx,'#ffffff',R.uniform(0.35,0.95)); ctx.fill()
def dome(ctx,x,y,s=1.0,lit=True):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-260,-260,520,260,8); fill_stroke(ctx,'#8a8aa8',6,'#2a2440')
    for i in range(4): ctx.rectangle(-230+i*120,-200,60,90); setc(ctx,'#ffe6a0' if lit and i in (1,2) else '#3a3a5a'); ctx.fill()
    ctx.arc(0,-260,250,math.pi,0); ctx.close_path(); fill_stroke(ctx,'#c8c8dc',6,'#2a2440')
    for k in range(-3,4): ctx.move_to(k*62,-260); ctx.curve_to(k*55,-380,k*30,-480,0,-510); setc(ctx,'#9a9ab8'); ctx.set_line_width(3); ctx.stroke()
    ctx.move_to(-28,-505); ctx.line_to(28,-505); ctx.line_to(36,-300); ctx.line_to(-36,-300); ctx.close_path(); setc(ctx,'#3a3458'); ctx.fill()
    ctx.save(); ctx.translate(40,-420); ctx.rotate(-0.6); rrect(ctx,-24,-130,48,170,10); fill_stroke(ctx,'#6a6a8a',5,'#2a2440'); ctx.restore()
    # steps + door
    rrect(ctx,-70,-150,140,150,6); fill_stroke(ctx,'#5a4a6a',5,'#2a2440')
    for i in range(3): ctx.rectangle(-150+i*15,i*22,300-i*30,22); fill_stroke(ctx,'#9a96b0',4,'#2a2440')
    ctx.restore()
def bg_observatory(ctx,evening=False):
    if evening: ctx.set_source(lingrad(0,0,0,800,[(0,'#2a2a6a'),(0.55,'#8a4a9a'),(1,'#ff9a7a')]))
    else: ctx.set_source(lingrad(0,0,0,800,[(0,'#070a2a'),(0.6,'#1a1e5a'),(1,'#3a2a7a')]))
    ctx.paint(); R=random.Random(11); starfield(ctx,R,240 if not evening else 60)
    if not evening:
        ctx.arc(1640,170,60,0,6.28); setc(ctx,'#fff6d8'); ctx.fill()
        ctx.set_source(radgrad(1640,170,50,240,[(0,(1,1,0.9,0.25)),(1,(1,1,0.9,0))])); ctx.arc(1640,170,240,0,6.28); ctx.fill()
    # city far below
    skyline(ctx,R,880,'#1a1640' if not evening else '#4a2a5a',lit='#ffd890',winp=0.0,hmin=40,hmax=160,n=22)
    ctx.move_to(0,700); ctx.curve_to(600,560,1300,560,W,720); ctx.line_to(W,H); ctx.line_to(0,H); ctx.close_path(); setc(ctx,'#1e3a2e' if not evening else '#3a5a3a'); ctx.fill()
    dome(ctx,960,790,1.0,lit=True)
    ctx.move_to(0,900); ctx.curve_to(700,820,1300,830,W,900); ctx.line_to(W,H); ctx.line_to(0,H); ctx.close_path(); setc(ctx,'#16302a' if not evening else '#2e4a30'); ctx.fill()
    for x in (180,1720):
        ctx.rectangle(x-14,620,28,300); setc(ctx,'#1a1410'); ctx.fill()
        for (dx,dy,r) in ((0,560,110),(-80,620,80),(80,620,80)): ctx.arc(x+dx,dy,r,0,6.28); setc(ctx,'#0e2418' if not evening else '#24402a'); ctx.fill()
def bg_obs_night(ctx): bg_observatory(ctx,False)
def bg_obs_eve(ctx): bg_observatory(ctx,True)

def bg_emma_room2(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f6c6dc'),(1,'#e8a0c4')])); ctx.paint()
    ctx.rectangle(0,820,W,260); setc(ctx,'#c47a9a'); ctx.fill()
    for i in range(0,W,160): ctx.rectangle(i,820,4,260); setc(ctx,'#a45a7a'); ctx.fill()
    # window with night
    rrect(ctx,1240,140,460,420,10); fill_stroke(ctx,'#ffffff',10,'#a45a7a')
    ctx.rectangle(1260,160,420,380); ctx.set_source(lingrad(0,160,0,540,[(0,'#141a5a'),(1,'#4a3a9a')])); ctx.fill()
    R=random.Random(4)
    for i in range(30): ctx.arc(R.uniform(1265,1675),R.uniform(165,420),R.uniform(1,2.4),0,6.28); setc(ctx,'#ffffff',0.8); ctx.fill()
    ctx.rectangle(1260,430,420,110); setc(ctx,'#2a2450'); ctx.fill()
    ctx.rectangle(1520,380,110,160); setc(ctx,'#3a3460'); ctx.fill(); ctx.rectangle(1545,410,60,50); setc(ctx,'#9ad0ff'); ctx.fill()
    ctx.rectangle(1466,160,8,380); ctx.rectangle(1260,346,420,8); setc(ctx,'#ffffff'); ctx.fill()
    # garland
    ctx.move_to(80,90)
    for i in range(1,21): ctx.line_to(80+i*90,90+math.sin(i*0.9)*25+30)
    setc(ctx,'#6a3a5a'); ctx.set_line_width(3); ctx.stroke()
    for i in range(1,21):
        x=80+i*90; y=90+math.sin(i*0.9)*25+40
        ctx.set_source(radgrad(x,y,2,26,[(0,(1,0.95,0.6,0.9)),(1,(1,0.9,0.5,0))])); ctx.arc(x,y,26,0,6.28); ctx.fill()
        ctx.arc(x,y,7,0,6.28); setc(ctx,['#fff2a0','#ffb0d8','#a0e8ff'][i%3]); ctx.fill()
    # posters (no text): hearts, star
    rrect(ctx,160,230,230,300,8); fill_stroke(ctx,'#ffffff',5,'#a45a7a'); heart(ctx,275,380,70); setc(ctx,'#ff4f8a'); ctx.fill()
    rrect(ctx,450,280,190,240,8); fill_stroke(ctx,'#b0e0ff',5,'#a45a7a'); star4(ctx,545,400,60); setc(ctx,'#ffffff'); ctx.fill()
    # bed
    rrect(ctx,80,640,980,240,30); fill_stroke(ctx,'#ff7ab4',6,'#a43a6a')
    rrect(ctx,80,560,90,320,20); fill_stroke(ctx,'#d85a94',6,'#a43a6a')
    rrect(ctx,190,600,220,90,40); fill_stroke(ctx,'#ffffff',5,'#d8a0b8')
    # lamp
    ctx.rectangle(1150,620,24,200); setc(ctx,'#a45a7a'); ctx.fill()
    ctx.move_to(1100,620); ctx.line_to(1224,620); ctx.line_to(1196,540); ctx.line_to(1128,540); ctx.close_path(); fill_stroke(ctx,'#fff0b0',5,'#a45a7a')

def house_face(ctx,x0,x1,col,trim):
    ctx.rectangle(x0,0,x1-x0,H); setc(ctx,col); ctx.fill()
    for y in range(40,H,46): ctx.rectangle(x0,y,x1-x0,3); setc(ctx,trim,0.35); ctx.fill()
def bg_windows(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0c2a'),(1,'#2a1e5a')])); ctx.paint()
    R=random.Random(9); starfield(ctx,R,80,500)
    skyline(ctx,R,760,'#14123a',lit='#ffd890',winp=0.2,hmin=80,hmax=260,n=10)
    ctx.rectangle(0,900,W,180); setc(ctx,'#2a2a3a'); ctx.fill()
    for x in range(40,W,220): ctx.rectangle(x,980,110,10); setc(ctx,'#c8c8a0',0.6); ctx.fill()
    house_face(ctx,0,560,'#c87aa0','#6a2a4a'); house_face(ctx,1360,W,'#5a7ab8','#1a2a5a')
    bgs5.lamp(ctx,960,920,460)

def bg_square(ctx):
    ctx.set_source(lingrad(0,0,0,700,[(0,'#8ad0ff'),(1,'#d8f0ff')])); ctx.paint()
    R=random.Random(3)
    for i in range(5):
        x=R.uniform(0,W); y=R.uniform(60,260)
        for k in range(4): ctx.arc(x+k*55,y+R.uniform(-12,12),R.uniform(32,52),0,6.28); setc(ctx,'#ffffff',0.85); ctx.fill()
    cols=['#f2c08a','#e89a8a','#a8c8e8','#c8e0a0','#e8d0f0']
    x=-40
    while x<W:
        w=R.uniform(220,340); h=R.uniform(300,460); c=R.choice(cols)
        ctx.rectangle(x,700-h,w,h); fill_stroke(ctx,c,5,'#5a4a5a')
        for wx in range(int(x+30),int(x+w-50),80):
            for wy in range(int(700-h+40),660,100): rrect(ctx,wx,wy,46,62,4); fill_stroke(ctx,'#bfe6ff',3,'#5a4a5a')
        x+=w
    ctx.rectangle(0,700,W,380); setc(ctx,'#d8c8b0'); ctx.fill()
    for y in range(720,H,50):
        for xx in range(-(y//50%2)*50,W,100): ctx.rectangle(xx,y,100,50); setc(ctx,'#bca88e',0.5); ctx.set_line_width(2); ctx.stroke()
    # fountain-ish center
    ellipse(ctx,1560,760,170,40); fill_stroke(ctx,'#a8b8c8',5,'#5a6a7a'); ctx.rectangle(1545,620,30,140); setc(ctx,'#a8b8c8'); ctx.fill()
    ellipse(ctx,1560,620,70,18); fill_stroke(ctx,'#a8b8c8',4,'#5a6a7a')
    for (x,y,s) in ((160,700,1.1),(1820,700,1.0)): bgs4.tree(ctx,x,y,s)

def bg_doorstep(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f6e0c0'),(1,'#e8c8a0')])); ctx.paint()
    for y in range(0,820,60): ctx.rectangle(0,y,W,4); setc(ctx,'#c8a080',0.5); ctx.fill()
    rrect(ctx,700,60,520,780,10); fill_stroke(ctx,'#ff8ab8',8,'#8a3a5a')
    for (x,y) in ((760,120),(980,120),(760,460),(980,460)): rrect(ctx,x,y,180,300,8); setc(ctx,'#e86aa0'); ctx.fill()
    ctx.arc(1160,470,18,0,6.28); setc(ctx,'#ffd870'); ctx.fill()
    ctx.rectangle(0,820,W,260); setc(ctx,'#a88a70'); ctx.fill()
    rrect(ctx,720,860,480,120,14); fill_stroke(ctx,'#c85a5a',5,'#7a2a2a')
    for i in range(10): ctx.rectangle(740+i*46,875,24,90); setc(ctx,'#a84040'); ctx.fill()
    for x in (340,1580):
        rrect(ctx,x-90,620,180,200,20); fill_stroke(ctx,'#c86a3a',5,'#6a3a1a')
        for (dx,dy,r) in ((0,560,80),(-60,600,60),(60,600,60)): ctx.arc(x+dx,dy,r,0,6.28); setc(ctx,'#4a9a5a'); ctx.fill()

def bg_post_hq(ctx):
    bgs.BGS['classroom'](ctx)
    for (x,y) in ((260,900),(1650,900)):
        rrect(ctx,x-130,y-180,260,200,40); fill_stroke(ctx,'#c8a070',6,'#6a4a2a')
        for i in range(6): ctx.save(); ctx.translate(x-90+i*36,y-190); ctx.rotate(-0.2+i*0.08); ctx.rectangle(-30,-20,60,40); fill_stroke(ctx,'#ffffff',3,'#a8a8b8'); ctx.restore()

BG8={'obs_night':bg_obs_night,'obs_eve':bg_obs_eve,'emma_room2':bg_emma_room2,'windows':bg_windows,'square':bg_square,'doorstep':bg_doorstep,'post_hq':bg_post_hq}
bgs.BGS.update(BG8)
