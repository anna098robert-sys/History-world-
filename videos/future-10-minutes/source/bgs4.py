import cairo, math, random
from lib import *
import bgs, bgs2, bgs3
def house(ctx,x,y,w,h,col,roof,win_lit=False,win_col='#bfe6ff'):
    ctx.rectangle(x,y-h,w,h); fill_stroke(ctx,col,5)
    ctx.move_to(x-30,y-h); ctx.line_to(x+w/2,y-h-h*0.55); ctx.line_to(x+w+30,y-h); ctx.close_path(); fill_stroke(ctx,roof,5)
    for i in range(2):
        wx=x+w*0.18+i*w*0.44; rrect(ctx,wx,y-h*0.75,w*0.2,h*0.28,6); fill_stroke(ctx,'#ffe9a8' if win_lit else win_col,4)
        setc(ctx,OL); ctx.set_line_width(3); ctx.move_to(wx+w*0.1,y-h*0.75); ctx.line_to(wx+w*0.1,y-h*0.47); ctx.stroke()
    rrect(ctx,x+w*0.42,y-h*0.38,w*0.16,h*0.38,6); fill_stroke(ctx,'#8a4a2a',4)
def tree(ctx,x,y,s=1,col='#4aa85a'):
    ctx.rectangle(x-14*s,y-140*s,28*s,140*s); fill_stroke(ctx,'#7a4a2a',4)
    for dx,dy,r in ((0,-220,90),(-60,-170,70),(60,-170,70)):
        ctx.arc(x+dx*s,y+dy*s,r*s,0,6.28); fill_stroke(ctx,col,4)
def trash(ctx,x,y):
    rrect(ctx,x-40,y-110,80,110,8); fill_stroke(ctx,'#6a7a8a',4); rrect(ctx,x-48,y-124,96,18,6); fill_stroke(ctx,'#8a9aaa',4)
def bg_street(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ffb88a'),(0.6,'#ffd8b0'),(1,'#ffe8c8')])); ctx.paint()
    ctx.arc(1600,260,90,0,6.28); setc(ctx,'#fff0c0'); ctx.fill()
    house(ctx,80,820,420,300,'#f4d8c8','#c8504a'); house(ctx,760,820,460,320,'#c8dcf0','#4a5a8a'); house(ctx,1460,820,400,290,'#e8f0c8','#6a8a4a')
    tree(ctx,620,840,1.0); tree(ctx,1340,840,0.9,'#5ab86a')
    ctx.rectangle(0,820,W,60); setc(ctx,'#bfc4cc'); ctx.fill(); ctx.rectangle(0,880,W,200); setc(ctx,'#7a8090'); ctx.fill()
    setc(ctx,'#ffffff',0.7); ctx.set_line_width(8)
    for i in range(0,W,240): ctx.move_to(i,990); ctx.line_to(i+120,990); ctx.stroke()
    trash(ctx,1180,880)
def bg_house_night(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a1a4a'),(1,'#3a2a5a')])); ctx.paint()
    R=random.Random(5)
    for i in range(60): ctx.arc(R.uniform(0,W),R.uniform(0,400),R.uniform(1,3),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,0.9)); ctx.fill()
    ctx.rectangle(260,280,1400,700); fill_stroke(ctx,'#5a6a9a',6)
    ctx.move_to(200,280); ctx.line_to(960,40); ctx.line_to(1720,280); ctx.close_path(); fill_stroke(ctx,'#3a2a4a',6)
    rrect(ctx,560,380,800,440,12); fill_stroke(ctx,'#ffe39a',8,'#3a2a2a')
    ctx.rectangle(0,980,W,100); setc(ctx,'#2a3a2a'); ctx.fill()
    for x in (120,1800): tree(ctx,x,1000,1.1,'#2a5a3a')
def bg_stairwell(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a2a3e'),(1,'#16161f')])); ctx.paint()
    for i in range(9):
        y=1080-i*90; x=i*110
        ctx.rectangle(x,y-90,W,90); fill_stroke(ctx,'#3c3c52',3,'#22222e')
    rrect(ctx,1240,80,360,560,10); fill_stroke(ctx,'#5a5a6e',6)
    rrect(ctx,1300,140,240,160,8); setc(ctx,'#9ab0d8',0.5); ctx.fill()
    ctx.arc(1560,400,14,0,6.28); setc(ctx,'#d8c070'); ctx.fill()
    rrect(ctx,1330,20,180,46,6); setc(ctx,'#28c850'); ctx.fill(); text(ctx,"ROOF",1420,56,32,'#ffffff')
    ctx.set_source(radgrad(1420,40,10,500,[(0,(0.3,1,0.5,0.2)),(1,(0.3,1,0.5,0))])); ctx.paint()
def bg_music(ctx):
    bgs.BGS['classroom'](ctx)
    setc(ctx,'#1a1a2a',0.12); ctx.paint()
    ctx.rectangle(800,175,975,410); setc(ctx,'#2e5a46'); ctx.fill()
    setc(ctx,'#ffffff',0.8); ctx.set_line_width(3)
    for st in (260,420):
        for k in range(5): ctx.move_to(840,st+k*18); ctx.line_to(1740,st+k*18); ctx.stroke()
    R=random.Random(8)
    for st in (260,420):
        for i in range(10):
            x=900+i*82; y=st+R.randint(0,4)*18; ellipse(ctx,x,y,12,9); ctx.fill(); ctx.rectangle(x+9,y-50,3,50); ctx.fill()
    text(ctx,"MUSIC",1680,560,34,'#ffd04a')
    for i,(x,y) in enumerate(((300,200),(500,150),(1500,180),(1700,240))):
        ctx.save(); ctx.translate(x,y); ellipse(ctx,0,0,24,18); setc(ctx,'#3a2a6a'); ctx.fill(); ctx.rectangle(18,-90,6,90); ctx.fill(); ctx.restore()
BG4={'street':bg_street,'house_night':bg_house_night,'stairwell':bg_stairwell,'music':bg_music}
bgs.BGS.update(BG4)
