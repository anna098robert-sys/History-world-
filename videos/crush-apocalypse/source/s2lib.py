import cairo, math, random
from lib import *
from chars import draw_char, CHARS, SKIN, draw_head
import bgs, bgs2
from bgs import bg, cherry_tree
import timeline as TL
TL.SPK['R']='reporter'
import base
from base import blink, cam, camlerp, fade, overlay_tint, speed_lines, caption_card, phone, hand_close, crowd, sparkles, PET, PET_FEW, PET_BIG, BANNER, vignette
def A(ctx,key,x,y,s,t,**kw):
    who=key.split('_')[0]
    kw.setdefault('mouth',TL.talk(who,t)); kw.setdefault('blink',blink(t,hash(who)%5)); kw.setdefault('t',t)
    draw_char(ctx,key,x,y,s,**kw)
S={}
def shot(name):
    def d(f): S[name]=f; return f
    return d
def tiled(ctx,name,off):
    s,sc=bgs.cached(name,bgs.BGS[name])
    off=off%W
    for k in (0,1):
        ctx.save(); ctx.translate(-off+k*W,0); ctx.scale(1/sc,1/sc); ctx.set_source_surface(s,0,0); ctx.paint(); ctx.restore()
def badge(ctx,kind,txt,lt,x=70,y=80):
    a=ease_out(clamp((lt-0.2)/0.5)); 
    if a<=0: return
    pro=kind=='PRO'; col='#2ac86a' if pro else '#ff3a5a'
    w=text_width(ctx,txt,40)+170
    ctx.save(); ctx.translate(x-(1-a)*300,y)
    rrect(ctx,0,0,w,84,42); setc(ctx,'#1a0e2a',0.85*a); ctx.fill_preserve(); setc(ctx,col,a); ctx.set_line_width(5); ctx.stroke()
    ctx.arc(46,42,28,0,6.28); setc(ctx,col,a); ctx.fill()
    setc(ctx,'#ffffff',a); ctx.set_line_width(8); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if pro: ctx.move_to(33,43); ctx.line_to(43,53); ctx.line_to(60,32); ctx.stroke()
    else: ctx.move_to(35,31); ctx.line_to(57,53); ctx.move_to(57,31); ctx.line_to(35,53); ctx.stroke()
    text(ctx,txt,92,57,40,(1,1,1,a),align='left')
    ctx.restore()
def flashes(ctx,t,n=12,area=(0,150,W,700),seed=0,alpha=1):
    R=random.Random(int(t*10)+seed)
    for i in range(n):
        if R.random()<0.5: continue
        x=R.uniform(area[0],area[2]); y=R.uniform(area[1],area[3])
        ctx.set_source(radgrad(x,y,0,40,[(0,(1,1,1,0.95*alpha)),(1,(1,1,1,0))])); ctx.arc(x,y,40,0,6.28); ctx.fill()
        setc(ctx,'#ffffff',alpha); star4(ctx,x,y,22); ctx.fill()
class Confetti:
    def __init__(s,n=120,seed=3):
        R=random.Random(seed); s.p=[(R.uniform(0,W),R.uniform(-H,0),R.uniform(150,320),R.uniform(0,6),R.choice(['#ff4fae','#ffd04a','#5ac8ff','#7aff9a','#ffffff','#c89aff'])) for i in range(n)]
    def draw(s,ctx,lt,alpha=1):
        for x,y,v,ph,c in s.p:
            yy=y+v*lt
            if yy>H+20 or yy<-20: continue
            ctx.save(); ctx.translate(x+math.sin(lt*2+ph)*30,yy); ctx.rotate(lt*3+ph); ctx.scale(1,abs(math.cos(lt*4+ph)))
            ctx.rectangle(-8,-5,16,10); setc(ctx,c,alpha); ctx.fill(); ctx.restore()
CONF=Confetti()
def rain(ctx,t,alpha=0.5,n=160):
    R=random.Random(1)
    setc(ctx,'#bcd8ff',alpha); ctx.set_line_width(2)
    for i in range(n):
        x=(R.uniform(0,W)+t*120)%W; y=(R.uniform(0,H)+t*1400)%(H+100)-50
        ctx.move_to(x,y); ctx.line_to(x-8,y+40); ctx.stroke()
def snow(ctx,t,alpha=0.8,n=120):
    R=random.Random(2)
    for i in range(n):
        x=(R.uniform(0,W)+math.sin(t+i)*30)%W; y=(R.uniform(0,H)+t*R.uniform(60,140))%H
        setc(ctx,'#ffffff',alpha); ctx.arc(x,y,R.uniform(3,7),0,6.28); ctx.fill()
def stopwatch(ctx,x,y,s,val=None):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.rectangle(-8,-62,16,14); setc(ctx,'#888'); ctx.fill()
    ctx.arc(0,0,50,0,6.28); fill_stroke(ctx,'#ff4fae',4); ctx.arc(0,0,38,0,6.28); fill_stroke(ctx,'#ffffff',3)
    if val: text(ctx,val,0,10,24,'#1a1a2a',font="DejaVu Sans Mono")
    else: setc(ctx,OL); ctx.set_line_width(4); ctx.move_to(0,0); ctx.line_to(0,-30); ctx.stroke()
    ctx.restore()
def milk(ctx,x,y,s=1):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-18,-60,36,80,10); fill_stroke(ctx,'#ffc0dc',3); ctx.rectangle(-10,-75,20,16); fill_stroke(ctx,'#ff4fae',3)
    text(ctx,"♥",0,-10,22,'#ff4fae',font="DejaVu Sans"); ctx.restore()
def medal(ctx,x,y,s,rot=0,back=False,spin=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    if spin is not None and abs(spin)<1:
        ctx.scale(max(abs(spin),0.03),1)
    ctx.arc(0,0,90,0,6.28)
    if back: ctx.set_source(radgrad(-20,-30,5,110,[(0,'#6a6a7a'),(1,'#2a2a3a')]))
    else: ctx.set_source(radgrad(-25,-30,5,110,[(0,'#fff6b0'),(0.6,'#f2c02a'),(1,'#b8860b')]))
    ctx.fill_preserve(); setc(ctx,'#5a3a00' if not back else '#111'); ctx.set_line_width(6); ctx.stroke()
    ctx.arc(0,0,66,0,6.28); setc(ctx,'#ffffff' if not back else '#000',0.3); ctx.set_line_width(4); ctx.stroke()
    if back:
        text(ctx,"PRESSURE",0,12,30,'#ff5a7a',font="Fredoka Light")
        setc(ctx,'#000'); ctx.set_line_width(3); ctx.move_to(-40,-60); ctx.line_to(-10,-20); ctx.line_to(-30,10); ctx.line_to(5,50); ctx.stroke()
    else: text(ctx,"1",0,30,90,'#8a5a00',font="Fredoka Light")
    ctx.restore()
def medal_on(ctx,hx,hy,s=0.35):
    # ribbon + medal hanging at chest point (hx,hy is neck)
    setc(ctx,'#2141c4'); ctx.set_line_width(10); ctx.move_to(hx-30,hy); ctx.line_to(hx,hy+90); ctx.line_to(hx+30,hy); ctx.stroke()
    medal(ctx,hx,hy+120,s)
def sign(text1,text2='♥'):
    def f(c,hl,hr):
        if not hl or not hr: return
        x=(hl[0]+hr[0])/2; y=min(hl[1],hr[1])-110
        c.save(); c.translate(x,y); c.rotate(math.sin(c.get_matrix()[4]*0.0+0)*0)
        rrect(c,-190,-90,380,180,12); fill_stroke(c,'#ffffff',5)
        text(c,text1,0,-8,44,'#ff3a9a',font="Fredoka Light"); text(c,text2,0,58,46,'#2141c4',font="Fredoka Light")
        c.restore()
    return f
def section_card(ctx,t,lt,D,part,title,icon):
    ctx.set_source(lingrad(0,0,W,H,[(0,'#2a1060'),(1,'#a0307a')])); ctx.paint()
    PET_BIG.draw(ctx,t,0.6)
    a=ease_out(clamp(lt/0.6)); b=ease_out(clamp((lt-0.3)/0.6))
    text(ctx,part,W/2,430,50,(1,0.8,0.95,a),font="Fredoka Light")
    ctx.save(); ctx.translate(W/2,580); sc=lerp(1.5,1,b); ctx.scale(sc,sc)
    text(ctx,title,0,0,150,(1,1,1,b),font="Fredoka Light",outline=(0.3,0.05,0.35,b),olw=18); ctx.restore()
    icon(ctx,W/2,780,b)
    sparkles(ctx,t,W/2,560,600,14,alpha=b)
    fade(ctx,lt,D,0.25,0.35)

