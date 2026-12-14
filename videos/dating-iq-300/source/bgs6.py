import cairo, math, random
from lib import *
import bgs, bgs5
from bgs5 import skyline, lamp

def ruin_building(ctx,R,x,w,h,y0,col,lit):
    # jagged broken top
    ctx.move_to(x,y0); ctx.line_to(x,y0-h)
    n=int(w/28)
    for i in range(1,n+1):
        ctx.line_to(x+i*w/n, y0-h+R.uniform(0,h*0.35)*(1 if i%2 else 0.3))
    ctx.line_to(x+w,y0); ctx.close_path(); setc(ctx,col); ctx.fill()
    for wy in range(int(y0-h*0.6),int(y0-30),50):
        for wx in range(int(x+14),int(x+w-26),40):
            r=R.random()
            if r<0.12: ctx.rectangle(wx,wy,18,28); setc(ctx,lit,R.uniform(0.5,0.9)); ctx.fill()
            elif r<0.6: ctx.rectangle(wx,wy,18,28); setc(ctx,'#0a0408',0.8); ctx.fill()

def bg_ruins(ctx):
    ctx.set_source(lingrad(0,0,0,760,[(0,'#2a0614'),(0.45,'#8a1a1a'),(0.8,'#e0602a'),(1,'#ffb050')])); ctx.paint()
    R=random.Random(4)
    # far smoke columns
    for i in range(7):
        x=R.uniform(0,W)
        for k in range(10):
            ctx.arc(x+k*14+R.uniform(-30,30),620-k*70,60+k*14,0,6.28); setc(ctx,'#1a0a10',0.10); ctx.fill()
    for (col,y0,hmin,hmax,lit) in (('#4a1820',700,260,520,'#ff9a40'),('#2a0c14',760,200,460,'#ffb050'),('#160610',820,160,380,'#ff7a30')):
        x=-60
        while x<W+60:
            w=R.uniform(120,240); ruin_building(ctx,R,x,w,R.uniform(hmin,hmax),y0,col,lit); x+=w+R.uniform(10,60)
    # fire glows
    for i in range(6):
        x=R.uniform(100,W-100); y=R.uniform(700,820)
        ctx.set_source(radgrad(x,y,10,220,[(0,(1,0.6,0.2,0.55)),(1,(1,0.4,0.1,0))])); ctx.arc(x,y,220,0,6.28); ctx.fill()
    # street with crack
    ctx.rectangle(0,820,W,260); setc(ctx,'#2a1c22'); ctx.fill()
    ctx.set_source(lingrad(0,820,0,H,[(0,(1,0.5,0.2,0.25)),(1,(0,0,0,0.3))])); ctx.rectangle(0,820,W,260); ctx.fill()
    for i in range(0,W,240): ctx.rectangle(i+40,940,120,14); setc(ctx,'#c8a040',0.5); ctx.fill()
    ctx.move_to(200,1080); x,y=200,1080
    for k in range(14):
        x+=R.uniform(40,110); y-=R.uniform(-6,22); ctx.line_to(x,max(830,y))
    ctx.set_line_width(10); setc(ctx,'#0a0406'); ctx.stroke()
    # rubble
    for i in range(40):
        x=R.uniform(0,W); y=R.uniform(830,1080); s=R.uniform(10,40)
        ctx.save(); ctx.translate(x,y); ctx.rotate(R.uniform(0,3)); ctx.rectangle(-s/2,-s/2,s,s*0.6); setc(ctx,R.choice(['#3a2a30','#4a3438','#22161a'])); ctx.fill(); ctx.restore()
    # broken car
    ctx.save(); ctx.translate(1500,900); ctx.rotate(0.12)
    rrect(ctx,-180,-70,360,90,30); setc(ctx,'#3a2a3a'); ctx.fill(); rrect(ctx,-110,-130,200,70,20); setc(ctx,'#2a1c2a'); ctx.fill()
    for wx in (-110,110): ctx.arc(wx,24,38,0,6.28); setc(ctx,'#0a0a0a'); ctx.fill()
    ctx.restore()

def bg_station(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#14181e'),(1,'#0a0c10')])); ctx.paint()
    # tiled wall
    for y in range(80,720,40):
        for x in range(0,W,80):
            ctx.rectangle(x+(20 if (y//40)%2 else 0),y,76,36); setc(ctx,'#3a4a48' if (x+y)%3 else '#34423f',0.9); ctx.fill()
    ctx.rectangle(0,330,W,60); setc(ctx,'#7a2a2a'); ctx.fill()
    text(ctx,"MAPLE RIDGE STATION",560,372,44,'#e8e0c8',font="Fredoka Light")
    text(ctx,"CLOSED",1500,372,40,'#ffcc40',font="Fredoka Light")
    # graffiti boards
    for x in (120,1660):
        rrect(ctx,x,440,220,160,8); fill_stroke(ctx,'#1e2420',4,'#555')
    # platform + track
    ctx.rectangle(0,720,W,200); setc(ctx,'#3a3a40'); ctx.fill(); ctx.rectangle(0,720,W,14); setc(ctx,'#d8c040'); ctx.fill()
    ctx.rectangle(0,920,W,160); setc(ctx,'#0e0e12'); ctx.fill()
    for y in (960,1040): ctx.rectangle(0,y,W,10); setc(ctx,'#5a5a66'); ctx.fill()
    # the hidden door
    ctx.rectangle(1240,430,170,290); fill_stroke(ctx,'#2a2e34',6,'#0a0a0a'); ctx.arc(1385,580,8,0,6.28); setc(ctx,'#c8c8c8'); ctx.fill()
    # hanging lamps
    for x in (400,960,1500):
        ctx.move_to(x,0); ctx.line_to(x,90); setc(ctx,'#222'); ctx.set_line_width(4); ctx.stroke()
        ctx.set_source(radgrad(x,100,10,380,[(0,(1,0.95,0.7,0.35)),(1,(1,0.95,0.7,0))])); ctx.arc(x,100,380,0,6.28); ctx.fill()
        rrect(ctx,x-40,88,80,20,6); setc(ctx,'#fff0c0'); ctx.fill()

def bg_tunnel(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0c1014'),(1,'#050607')])); ctx.paint()
    ctx.rectangle(560,120,800,880); setc(ctx,'#161c22'); ctx.fill()
    # steps in perspective
    for i in range(12):
        y=1080-i*70; w=900-i*55
        ctx.rectangle(960-w/2,y-30,w,30); setc(ctx,'#2a3038' if i%2 else '#242a30'); ctx.fill()
    # steel door at bottom/back
    rrect(ctx,800,160,320,300,10); fill_stroke(ctx,'#4a5058',8,'#1a1c20')
    for k in range(4): ctx.move_to(820,200+k*70); ctx.line_to(1100,200+k*70); setc(ctx,'#3a4048'); ctx.set_line_width(4); ctx.stroke()
    rrect(ctx,840,240,240,70,6); setc(ctx,'#c8b030'); ctx.fill()
    text(ctx,"SUBLEVEL 9",960,286,42,'#1a1a1a',font="Fredoka Light")
    text(ctx,"AUTHORIZED PERSONNEL ONLY",960,370,22,'#e8e8e8',font="Fredoka Light")
    ctx.set_source(radgrad(960,120,10,500,[(0,(1,0.2,0.2,0.35)),(1,(1,0.2,0.2,0))])); ctx.arc(960,120,500,0,6.28); ctx.fill()
    ctx.arc(960,120,16,0,6.28); setc(ctx,'#ff3a3a'); ctx.fill()
    for x in (560,1360): ctx.rectangle(x-14,0,28,H); setc(ctx,'#0a0c10'); ctx.fill()

def bg_lab_deep(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#050a18'),(1,'#0a1428')])); ctx.paint()
    # back wall panels
    for x in range(0,W,160):
        ctx.rectangle(x+4,60,152,640); setc(ctx,'#0c162c'); ctx.fill()
        ctx.rectangle(x+4,60,152,6); setc(ctx,'#2a5a9a',0.5); ctx.fill()
    # monitor wall frames (content drawn in shot)
    for r in range(3):
        for c in range(9):
            x=60+c*205; y=110+r*150
            rrect(ctx,x-6,y-6,192,124,8); setc(ctx,'#1a2236'); ctx.fill()
            ctx.rectangle(x,y,180,112); setc(ctx,'#0a1a30'); ctx.fill()
    # catwalk/floor
    ctx.rectangle(0,700,W,380); setc(ctx,'#0e1626'); ctx.fill()
    for i in range(-10,30): ctx.move_to(960+(i-10)*60,700); ctx.line_to(960+(i-10)*200,H); setc(ctx,'#2a5a9a',0.25); ctx.set_line_width(2); ctx.stroke()
    for y in (760,840,950): ctx.move_to(0,y); ctx.line_to(W,y); setc(ctx,'#2a5a9a',0.25); ctx.stroke()
    ctx.rectangle(0,700,W,6); setc(ctx,'#4ad8ff',0.6); ctx.fill()
    # consoles
    for x in (180,1740):
        ctx.move_to(x-140,1080); ctx.line_to(x-110,860); ctx.line_to(x+110,860); ctx.line_to(x+140,1080); ctx.close_path(); setc(ctx,'#1a2438'); ctx.fill()
        rrect(ctx,x-100,870,200,40,6); setc(ctx,'#4ad8ff',0.5); ctx.fill()

def bg_hospital(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#eaf4f4'),(1,'#d4e6e8')])); ctx.paint()
    ctx.rectangle(0,0,W,90); setc(ctx,'#f8fcfc'); ctx.fill()
    # window with sunlight
    rrect(ctx,1180,140,560,420,10); fill_stroke(ctx,'#bfe6ff',10,'#ffffff')
    ctx.set_source(lingrad(0,140,0,560,[(0,'#9ad8ff'),(1,'#e0f6ff')])); ctx.rectangle(1190,150,540,400); ctx.fill()
    ctx.arc(1600,260,50,0,6.28); setc(ctx,'#fff8d0'); ctx.fill()
    for x,y,s in ((1300,420,1.0),(1500,450,0.8),(1650,430,1.1)):
        ctx.arc(x,y,60*s,0,6.28); setc(ctx,'#8ac87a'); ctx.fill()
    ctx.move_to(1460,140); ctx.line_to(1460,560); ctx.move_to(1180,350); ctx.line_to(1740,350); setc(ctx,'#ffffff'); ctx.set_line_width(10); ctx.stroke()
    ctx.move_to(1180,560); ctx.line_to(900,1080); ctx.line_to(1700,1080); ctx.line_to(1740,560); ctx.close_path(); setc(ctx,'#fff8d0',0.25); ctx.fill()
    # heart monitor stand
    rrect(ctx,180,240,240,170,14); fill_stroke(ctx,'#2a3a44',6,'#1a2228'); ctx.rectangle(290,410,20,360); setc(ctx,'#8a9aa4'); ctx.fill()
    # floor
    ctx.rectangle(0,770,W,310); setc(ctx,'#c8d8da'); ctx.fill()
    for i in range(0,W,120): ctx.move_to(i,770); ctx.line_to(i-200,H); setc(ctx,'#b0c4c8'); ctx.set_line_width(2); ctx.stroke()
    # curtain rail
    ctx.rectangle(0,100,W,10); setc(ctx,'#a0b0b8'); ctx.fill()

BG6={'ruins':bg_ruins,'station':bg_station,'tunnel':bg_tunnel,'lab_deep':bg_lab_deep,'hospital':bg_hospital}
bgs.BGS.update(BG6)
