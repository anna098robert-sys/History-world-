import cairo, math, random
from lib import *
import bgs, bgs2
def flask(ctx,x,y,s,col,kind=0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    if kind==0:
        ctx.move_to(-12,-80); ctx.line_to(-12,-40); ctx.line_to(-45,0); ctx.line_to(45,0); ctx.line_to(12,-40); ctx.line_to(12,-80); ctx.close_path()
        setc(ctx,'#e8f4ff',0.6); ctx.fill_preserve(); setc(ctx,OL); ctx.set_line_width(3); ctx.stroke()
        ctx.move_to(-30,-15); ctx.line_to(30,-15); ctx.line_to(45,0); ctx.line_to(-45,0); ctx.close_path(); setc(ctx,col); ctx.fill()
    else:
        rrect(ctx,-18,-80,36,80,6); setc(ctx,'#e8f4ff',0.6); ctx.fill_preserve(); setc(ctx,OL); ctx.set_line_width(3); ctx.stroke()
        ctx.rectangle(-16,-40,32,38); setc(ctx,col); ctx.fill()
    ctx.restore()
def bg_lab(ctx,night=False):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#d8eee8'),(1,'#b8d4d0')])); ctx.paint()
    # shelves with flasks
    R=random.Random(3)
    for sh in range(3):
        y=200+sh*150; ctx.rectangle(60,y,700,16); setc(ctx,'#8a6a4a'); ctx.fill()
        for i in range(9): flask(ctx,110+i*75,y,0.8,R.choice(['#5ad85a','#ff5aa8','#5ac8ff','#ffd04a','#c85aff']),i%2)
    # window
    ctx.rectangle(1300,140,480,380); setc(ctx,'#ffffff'); ctx.fill(); ctx.rectangle(1316,156,448,348); ctx.set_source(lingrad(0,156,0,504,[(0,'#7ab8ff'),(1,'#d6ecff')])); ctx.fill()
    setc(ctx,'#ffffff'); ctx.rectangle(1536,156,8,348); ctx.fill()
    # hazard poster
    ctx.move_to(1000,180); ctx.line_to(1100,350); ctx.line_to(900,350); ctx.close_path(); fill_stroke(ctx,'#ffd04a',5)
    text(ctx,"!",1000,335,110,'#1a1a1a',font="Fredoka Light")
    text(ctx,"CAUTION: CHEMICALS",1000,410,30,'#c82020')
    ctx.rectangle(0,700,W,380); ctx.set_source(lingrad(0,700,0,H,[(0,'#9ab0b8'),(1,'#6a8088')])); ctx.fill()
    for i in range(0,W,120): ctx.move_to(i,700); ctx.line_to(i-200,H); setc(ctx,'#ffffff',0.15); ctx.set_line_width(3); ctx.stroke()
    if night:
        setc(ctx,'#050818',0.82); ctx.paint()
        ctx.rectangle(1316,156,448,348); setc(ctx,'#1a2a5a',0.8); ctx.fill()
def bg_gym(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#120a2a'),(1,'#2a1440')])); ctx.paint()
    # bleachers / walls
    for k in range(6): ctx.rectangle(0,250+k*45,W,30); setc(ctx,'#2a2050'); ctx.fill()
    # banner
    rrect(ctx,560,90,800,120,14); setc(ctx,'#ff4fae'); ctx.fill(); text(ctx,"SPRING DANCE",960,175,72,'#ffffff',font="Fredoka Light")
    # basketball hoops
    for x in (180,1740):
        rrect(ctx,x-90,130,180,120,6); fill_stroke(ctx,'#ffffff',5); ctx.move_to(x-40,250); ctx.line_to(x+40,250); setc(ctx,'#ff6a2a'); ctx.set_line_width(8); ctx.stroke()
    # streamers
    R=random.Random(4)
    for i in range(14):
        x0=i*150; c=R.choice(['#ff4fae','#5ac8ff','#ffd04a','#9a5aff'])
        ctx.move_to(x0,0); ctx.curve_to(x0+40,80,x0+110,80,x0+150,0); setc(ctx,c,0.8); ctx.set_line_width(6); ctx.stroke()
    # floor
    ctx.rectangle(0,640,W,440); ctx.set_source(lingrad(0,640,0,H,[(0,'#c8925a'),(1,'#8a5a30')])); ctx.fill()
    setc(ctx,'#ffffff',0.6); ctx.set_line_width(5); ellipse(ctx,960,860,420,120); ctx.stroke(); ctx.move_to(0,860); ctx.line_to(W,860); ctx.stroke()
    for i in range(0,W,90): ctx.move_to(i,640); ctx.line_to(i*1.3-280,H); setc(ctx,'#000000',0.08); ctx.set_line_width(3); ctx.stroke()
def bg_noah_room(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#1a2a4a'),(1,'#0e1830')])); ctx.paint()
    # mirror (glass drawn live)
    rrect(ctx,700,120,520,700,20); fill_stroke(ctx,'#8a6a4a',8)
    rrect(ctx,730,150,460,640,12); ctx.set_source(lingrad(730,150,1190,790,[(0,'#9ab8d8'),(0.5,'#c8dcf0'),(1,'#7a98b8')])); ctx.fill()
    ctx.move_to(800,200); ctx.line_to(880,200); ctx.line_to(760,420); ctx.line_to(740,420); ctx.close_path(); setc(ctx,'#ffffff',0.3); ctx.fill()
    # posters
    rrect(ctx,150,200,300,380,6); setc(ctx,'#e83a3a'); ctx.fill(); text(ctx,"TRACK",300,320,60,'#ffffff',font="Fredoka Light"); text(ctx,"CLUB",300,400,60,'#ffd04a',font="Fredoka Light")
    ctx.rectangle(0,820,W,260); setc(ctx,'#2a2a3a'); ctx.fill()
    ctx.set_source(radgrad(1600,300,20,500,[(0,(0.8,0.85,1,0.2)),(1,(0.8,0.85,1,0))])); ctx.paint()
def bg_kitchen(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#2a3048'),(1,'#1a1e30')])); ctx.paint()
    for i in range(12): ctx.rectangle(i*170,560,160,20); setc(ctx,'#3a4060'); ctx.fill()
    rrect(ctx,1250,150,420,750,20); fill_stroke(ctx,'#e8eef4',6)
    ctx.move_to(1250,420); ctx.line_to(1670,420); setc(ctx,OL); ctx.set_line_width(5); ctx.stroke()
    ctx.rectangle(0,880,W,200); setc(ctx,'#4a4a5a'); ctx.fill()
    ctx.rectangle(0,600,1150,40); setc(ctx,'#8a7a6a'); ctx.fill(); ctx.rectangle(0,640,1150,240); setc(ctx,'#5a4a5a'); ctx.fill()
def bg_cafeteria(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#fff0d8'),(1,'#f0d8b8')])); ctx.paint()
    rrect(ctx,200,120,1520,300,10); setc(ctx,'#d8c0a0'); ctx.fill()
    for i,s_ in enumerate(("PIZZA","PUDDING","SALAD","TACOS")):
        rrect(ctx,260+i*370,170,320,110,10); setc(ctx,['#ff8a5a','#c85aff','#5ac85a','#ffc83a'][i]); ctx.fill(); text(ctx,s_,420+i*370,245,52,'#ffffff',font="Fredoka Light")
    ctx.rectangle(0,700,W,380); setc(ctx,'#c8d0e0'); ctx.fill()
    for i in range(0,W,80):
        for j in range(700,H,80):
            if (i//80+j//80)%2: ctx.rectangle(i,j,80,80); setc(ctx,'#b0b8cc'); ctx.fill()
BG3={'lab':lambda c:bg_lab(c,False),'lab_night':lambda c:bg_lab(c,True),'gym':bg_gym,'noah_room':bg_noah_room,'kitchen':bg_kitchen,'cafeteria':bg_cafeteria}
bgs.BGS.update(BG3)
