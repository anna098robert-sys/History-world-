import cairo, math, random
from lib import *
import bgs, bgs2, bgs3, bgs4
def skyline(ctx,R,y0,col,lit='#ffd890',n=14,hmin=200,hmax=520,winp=0.35):
    x=-40
    while x<W+40:
        w=R.uniform(110,220); h=R.uniform(hmin,hmax)
        ctx.rectangle(x,y0-h,w,h); setc(ctx,col); ctx.fill()
        for wy in range(int(y0-h+24),int(y0-30),46):
            for wx in range(int(x+16),int(x+w-30),38):
                if R.random()<winp: ctx.rectangle(wx,wy,18,26); setc(ctx,lit,R.uniform(0.5,0.95)); ctx.fill()
        x+=w+R.uniform(4,20)
def lamp(ctx,x,y,h=520):
    ctx.rectangle(x-7,y-h,14,h); setc(ctx,'#2a2a3a'); ctx.fill()
    ctx.move_to(x,y-h); ctx.curve_to(x,y-h-40,x+70,y-h-40,x+80,y-h); ctx.set_line_width(10); setc(ctx,'#2a2a3a'); ctx.stroke()
    rrect(ctx,x+55,y-h-6,50,22,8); setc(ctx,'#fff2c0'); ctx.fill()
    ctx.set_source(radgrad(x+80,y-h+10,10,260,[(0,(1,0.92,0.7,0.45)),(1,(1,0.92,0.7,0))])); ctx.arc(x+80,y-h+10,260,0,6.28); ctx.fill()
    ctx.move_to(x+60,y-h+14); ctx.line_to(x-120,y); ctx.line_to(x+280,y); ctx.line_to(x+100,y-h+14); ctx.close_path()
    ctx.set_source(lingrad(0,y-h,0,y,[(0,(1,0.92,0.7,0.18)),(1,(1,0.92,0.7,0.05))])); ctx.fill()
def bg_street_night(ctx):
    ctx.set_source(lingrad(0,0,0,700,[(0,'#0a0c26'),(1,'#2a2050')])); ctx.paint()
    R=random.Random(11)
    for i in range(70): ctx.arc(R.uniform(0,W),R.uniform(0,300),R.uniform(0.8,2.4),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,0.9)); ctx.fill()
    ctx.arc(1650,150,60,0,6.28); setc(ctx,'#fff6d8'); ctx.fill()
    skyline(ctx,R,660,'#181a36',hmin=240,hmax=560,winp=0.25)
    # shopfronts
    for i,(x,col,name) in enumerate(((60,'#2a2448','BOOKS'),(560,'#26304a','PHARMACY'),(1100,'#3a2440','24/7'),(1500,'#22324a','PIZZA'))):
        ctx.rectangle(x,420,400,240); setc(ctx,col); ctx.fill(); rrect(ctx,x+30,500,340,150,6); setc(ctx,'#ffd890',0.55); ctx.fill()
        c=['#ff4fae','#4ad8ff','#9aff5a','#ffd04a'][i]
        text(ctx,name,x+200,475,40,c,font="Fredoka Light")
        ctx.set_source(radgrad(x+200,465,10,200,[(0,(*hexc(c)[:3],0.25)),(1,(*hexc(c)[:3],0))])); ctx.paint()
    ctx.rectangle(0,660,W,50); setc(ctx,'#4a4a62'); ctx.fill()
    ctx.rectangle(0,710,W,270); setc(ctx,'#24243a'); ctx.fill()
    setc(ctx,'#ffd04a',0.8); ctx.set_line_width(6)
    for i in range(0,W,200):
        if 700<i<1200: continue
        ctx.move_to(i,845); ctx.line_to(i+110,845); ctx.stroke()
    for k in range(7):
        y0=715+k*38; 
        ctx.move_to(760-k*14,y0); ctx.line_to(1160+k*14,y0); ctx.line_to(1160+k*16,y0+22); ctx.line_to(760-k*16,y0+22); ctx.close_path(); setc(ctx,'#e8e8f0',0.85); ctx.fill()
    ctx.rectangle(0,980,W,100); setc(ctx,'#565670'); ctx.fill(); ctx.rectangle(0,980,W,10); setc(ctx,'#6e6e88'); ctx.fill()
    # traffic light
    ctx.rectangle(1240,520,14,470); setc(ctx,'#1a1a28'); ctx.fill(); rrect(ctx,1210,430,74,170,14); setc(ctx,'#14141e'); ctx.fill()
    for j,c in enumerate(('#ff3a3a','#3a3020','#203a20')): ctx.arc(1247,465+j*50,18,0,6.28); setc(ctx,c); ctx.fill()
    ctx.set_source(radgrad(1247,465,5,90,[(0,(1,0.2,0.2,0.5)),(1,(1,0.2,0.2,0))])); ctx.arc(1247,465,90,0,6.28); ctx.fill()
    lamp(ctx,300,990); lamp(ctx,1700,990)
def bg_park_night(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#0a0c22'),(1,'#1a2a3a')])); ctx.paint()
    R=random.Random(4)
    for i in range(60): ctx.arc(R.uniform(0,W),R.uniform(0,350),R.uniform(0.8,2.2),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,0.9)); ctx.fill()
    skyline(ctx,R,560,'#141830',hmin=120,hmax=300,winp=0.2)
    ctx.rectangle(0,560,W,520); setc(ctx,'#173024'); ctx.fill()
    for x in (150,520,1400,1780): bgs4.tree(ctx,x,700,1.5,'#1e4a32')
    ctx.move_to(0,1080); ctx.curve_to(600,820,1300,820,W,900); ctx.line_to(W,1000); ctx.curve_to(1300,920,600,920,0,1080); setc(ctx,'#4a4a5a'); ctx.fill()
    ctx.move_to(-50,1080); ctx.curve_to(600,860,1300,860,W+50,950); ctx.line_to(W+50,1080); ctx.close_path(); setc(ctx,'#5a5a6e'); ctx.fill()
    for i in range(0,W,60): ctx.rectangle(i,640,8,90); setc(ctx,'#2a2a3a'); ctx.fill()
    ctx.rectangle(0,650,W,8); ctx.fill(); ctx.rectangle(0,690,W,8); ctx.fill()
    lamp(ctx,900,900,560)
    rrect(ctx,1150,820,300,26,6); fill_stroke(ctx,'#6a4a2a',4); ctx.rectangle(1170,846,14,60); ctx.rectangle(1416,846,14,60); setc(ctx,'#3a2a1a'); ctx.fill()
def bg_cafe(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#5a2e2a'),(1,'#3a1a1a')])); ctx.paint()
    R=random.Random(9)
    for y in range(0,700,60):
        for x in range(0 if (y//60)%2 else 60,W,120): rrect(ctx,x+4,y+4,112,52,4); setc(ctx,'#6a3a30'); ctx.fill()
    rrect(ctx,300,90,1320,560,18); fill_stroke(ctx,'#2a1a14',12)
    ctx.save(); rrect(ctx,312,102,1296,536,10); ctx.clip()
    ctx.set_source(lingrad(0,102,0,638,[(0,'#ffb07a'),(1,'#ffd8a8')])); ctx.paint()
    R2=random.Random(3); x=300
    while x<1620:
        w=R2.uniform(90,170); h=R2.uniform(150,330); ctx.rectangle(x,640-h,w,h); setc(ctx,'#e88a6a',0.75); ctx.fill(); x+=w+8
    ctx.rectangle(312,560,1296,80); setc(ctx,'#b06a5a'); ctx.fill()
    for k in range(1,4): ctx.rectangle(312+k*324-6,102,12,536); setc(ctx,'#2a1a14'); ctx.fill()
    ctx.restore()
    text(ctx,"Moonbean",960,200,92,'#ff7ac0',font="Pacifico",bold=False,outline=(0.3,0.05,0.2,1),olw=6)
    ctx.set_source(radgrad(960,180,10,420,[(0,(1,0.5,0.8,0.25)),(1,(1,0.5,0.8,0))])); ctx.paint()
    ctx.arc(700,170,34,0.6,5.7); ctx.arc_negative(712,162,28,5.4,0.9); setc(ctx,'#ffe27a'); ctx.fill()
    for x in (480,960,1440):
        ctx.move_to(x,0); ctx.line_to(x,250); ctx.set_line_width(3); setc(ctx,'#1a1010'); ctx.stroke()
        ctx.move_to(x-60,300); ctx.curve_to(x-60,240,x+60,240,x+60,300); ctx.close_path(); setc(ctx,'#2a5a4a'); ctx.fill()
        ctx.set_source(radgrad(x,310,10,300,[(0,(1,0.85,0.55,0.5)),(1,(1,0.85,0.55,0))])); ctx.arc(x,310,300,0,6.28); ctx.fill()
    ctx.rectangle(0,700,W,380); setc(ctx,'#7a4a34'); ctx.fill()
    for i in range(0,W,90): ctx.move_to(i,700); ctx.line_to(i-140,H); setc(ctx,'#5a321e',0.6); ctx.set_line_width(3); ctx.stroke()
    for x in (300,1620):
        rrect(ctx,x-260,560,520,320,40); fill_stroke(ctx,'#c8303a',6,'#5a1018')
        for k in range(1,4): ctx.move_to(x-260+k*130,580); ctx.line_to(x-260+k*130,860); setc(ctx,'#9a1a28'); ctx.set_line_width(4); ctx.stroke()
BG5={'street_night':bg_street_night,'park_night':bg_park_night,'cafe':bg_cafe}
bgs.BGS.update(BG5)
