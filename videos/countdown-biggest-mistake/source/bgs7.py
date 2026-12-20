import cairo, math, random
from lib import *
import bgs, bgs5, bgs6
from bgs5 import skyline

def diagrams(ctx,x,y,w,h,R,col='#2a3a8a'):
    setc(ctx,col,0.8); ctx.set_line_width(4)
    for i in range(7):
        cx=x+R.uniform(60,w-60); cy=y+R.uniform(50,h-50); k=R.randint(0,4)
        if k==0:
            ctx.arc(cx,cy,R.uniform(20,45),0,6.28); ctx.stroke()
            for a in range(3): ctx.save(); ctx.translate(cx,cy); ctx.rotate(a*1.05); ctx.scale(1,0.35); ctx.arc(0,0,60,0,6.28); ctx.restore(); ctx.stroke()
        elif k==1:
            ctx.move_to(cx-70,cy+40); ctx.line_to(cx-70,cy-40); ctx.move_to(cx-70,cy+40); ctx.line_to(cx+70,cy+40); ctx.stroke()
            ctx.move_to(cx-70,cy+30)
            for j in range(15): ctx.line_to(cx-70+j*10,cy+30-(j/14)**2*70)
            ctx.stroke()
        elif k==2:
            ctx.move_to(cx-80,cy)
            for j in range(41): ctx.line_to(cx-80+j*4,cy+math.sin(j*0.5)*20)
            ctx.stroke()
        elif k==3:
            for j in range(4):
                a=j*math.pi/2; ctx.move_to(cx,cy); ctx.line_to(cx+math.cos(a)*50,cy+math.sin(a)*50)
            ctx.stroke(); ctx.arc(cx,cy,10,0,6.28); ctx.fill()
        else:
            ctx.move_to(cx-60,cy-30); ctx.line_to(cx+60,cy-30); ctx.line_to(cx,cy+40); ctx.close_path(); ctx.stroke()
            ctx.move_to(cx+70,cy); ctx.line_to(cx+120,cy); ctx.line_to(cx+108,cy-10); ctx.stroke()

def bg_genius_room(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1c2244'),(1,'#141a34')])); ctx.paint()
    R=random.Random(21)
    # whiteboards covering wall
    for i,(x,y,w,h) in enumerate(((60,120,560,380),(660,90,620,300),(1320,140,520,360))):
        rrect(ctx,x,y,w,h,8); fill_stroke(ctx,'#eef2f8',8,'#9aa4b8'); diagrams(ctx,x,y,w,h,R,col=['#2a3a8a','#8a2a4a','#2a6a4a'][i])
    # sticky notes
    for i in range(18):
        x=R.uniform(40,W-80); y=R.uniform(80,560); ctx.save(); ctx.translate(x,y); ctx.rotate(R.uniform(-0.2,0.2))
        ctx.rectangle(-22,-22,44,44); setc(ctx,R.choice(['#ffe14a','#ff9ad0','#9ae8ff','#b8ff8a'])); ctx.fill(); ctx.restore()
    # window
    rrect(ctx,700,420,300,220,6); fill_stroke(ctx,'#0a1030',8,'#3a4470'); ctx.arc(900,480,24,0,6.28); setc(ctx,'#fff6d8'); ctx.fill()
    # desk
    ctx.rectangle(0,700,W,380); setc(ctx,'#2a2238'); ctx.fill()
    ctx.rectangle(200,660,1520,40); fill_stroke(ctx,'#6a4a3a',5,'#3a2418')
    for x in (240,1660): ctx.rectangle(x,700,30,300); setc(ctx,'#4a3428'); ctx.fill()
    # monitors
    for i,x in enumerate((1180,1400)):
        rrect(ctx,x,470,200,140,10); fill_stroke(ctx,'#0a0e1a',6,'#2a3040'); ctx.rectangle(x+90,610,20,50); setc(ctx,'#2a3040'); ctx.fill()
    # books / gadgets on desk
    for i in range(6): ctx.rectangle(320+i*34,560,30,100); setc(ctx,R.choice(['#c8303a','#3a6ad8','#e8b030','#4a9a5a'])); ctx.fill()
    ctx.arc(1000,640,26,0,6.28); setc(ctx,'#c8c8d8'); ctx.fill()   # globe-ish gadget
    ctx.move_to(1000,614); ctx.line_to(1000,560); setc(ctx,'#888'); ctx.set_line_width(4); ctx.stroke()

def bg_hill_sunset(ctx):
    ctx.set_source(lingrad(0,0,0,760,[(0,'#3a2a6a'),(0.45,'#c85a8a'),(0.75,'#ff9a5a'),(1,'#ffd08a')])); ctx.paint()
    ctx.set_source(radgrad(1300,600,20,500,[(0,(1,0.95,0.7,0.9)),(0.3,(1,0.8,0.5,0.4)),(1,(1,0.7,0.4,0))])); ctx.arc(1300,600,500,0,6.28); ctx.fill()
    ctx.arc(1300,610,90,0,6.28); setc(ctx,'#fff2c8'); ctx.fill()
    R=random.Random(5)
    for i in range(6):
        x=R.uniform(0,W); y=R.uniform(100,350)
        for k in range(4): ctx.arc(x+k*50,y+R.uniform(-10,10),R.uniform(30,50),0,6.28); setc(ctx,'#ffd0e0',0.35); ctx.fill()
    skyline(ctx,R,760,'#6a3a6a',lit='#ffd890',winp=0.15,hmin=60,hmax=200)
    ctx.move_to(0,760); ctx.curve_to(500,640,1300,660,W,780); ctx.line_to(W,H); ctx.line_to(0,H); ctx.close_path(); setc(ctx,'#4a7a3a'); ctx.fill()
    ctx.move_to(0,860); ctx.curve_to(600,760,1400,800,W,880); ctx.line_to(W,H); ctx.line_to(0,H); ctx.close_path(); setc(ctx,'#3a6a2e'); ctx.fill()
    # tree
    ctx.rectangle(260,500,40,320); setc(ctx,'#4a2e1e'); ctx.fill()
    for (x,y,r) in ((280,460,120),(200,520,90),(360,520,90),(280,380,90)): ctx.arc(x,y,r,0,6.28); setc(ctx,'#2e5a2a'); ctx.fill()
    for i in range(40):
        x=R.uniform(0,W); y=R.uniform(880,H); ctx.arc(x,y,5,0,6.28); setc(ctx,R.choice(['#ff9ad0','#ffffff','#ffe14a']),0.8); ctx.fill()

BG7={'genius_room':bg_genius_room,'hill_sunset':bg_hill_sunset}
bgs.BGS.update(BG7)
