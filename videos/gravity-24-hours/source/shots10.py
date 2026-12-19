import cairo, math, random
from shots9 import *
import shots9, bgs, bgs4, bgs5
from bgs import draw_clock_face
S=shots9.S
def shot(name):
    def d(f): S[name]=f; return f
    return d

# ================= backgrounds =================
def bg_kitchen_day(ctx):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#fff2dc'),(1,'#f2dcc0')])); ctx.paint()
    for x in range(0,W,60): ctx.rectangle(x,0,3,560); setc(ctx,'#ecd8b8',0.6); ctx.fill()
    rrect(ctx,760,120,420,340,10); fill_stroke(ctx,'#ffffff',10,'#a88a6a')
    ctx.rectangle(780,140,380,300); ctx.set_source(lingrad(0,140,0,440,[(0,'#8ad0ff'),(1,'#ffe0b0')])); ctx.fill()
    ctx.arc(1080,230,40,0,6.28); setc(ctx,'#fff2a0'); ctx.fill()
    ctx.rectangle(966,140,8,300); ctx.rectangle(780,286,380,8); setc(ctx,'#ffffff'); ctx.fill()
    for x in (80,420,1300,1620):
        rrect(ctx,x,100,300,260,10); fill_stroke(ctx,'#8ac0b0',6,'#4a7a6a'); ctx.arc(x+150,330,8,0,6.28); setc(ctx,'#d8c070'); ctx.fill()
    ctx.rectangle(0,600,W,40); setc(ctx,'#c8a070'); ctx.fill(); ctx.rectangle(0,640,W,260); setc(ctx,'#8ac0b0'); ctx.fill()
    for x in range(40,W,320): rrect(ctx,x,670,280,200,8); setc(ctx,'#7ab0a0'); ctx.fill(); ctx.arc(x+140,700,8,0,6.28); setc(ctx,'#d8c070'); ctx.fill()
    ctx.rectangle(0,900,W,180); setc(ctx,'#d8b890'); ctx.fill()
    for x in range(0,W,120): ctx.rectangle(x,900,3,180); setc(ctx,'#b89870'); ctx.fill()
bgs.BGS['kitchen_day']=bg_kitchen_day

# ================= props =================
def floatA(ctx,key,x,y,s,t,rot=0.0,bob=14,seed=0,**kw):
    yy=y+math.sin(t*1.3+seed)*bob
    ctx.save(); ctx.translate(x,yy-200*s); ctx.rotate(rot+math.sin(t*0.9+seed)*0.06); ctx.translate(0,200*s)
    A(ctx,key,0,0,s,t,**kw); ctx.restore()
def cupf(ctx,x,y,s,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    rrect(ctx,-40,-50,80,100,12); fill_stroke(ctx,'#ffffff',5,'#7a6a8a'); ctx.arc(48,0,22,-1.5,1.5); setc(ctx,'#7a6a8a'); ctx.set_line_width(8); ctx.stroke()
    ctx.restore()
def chair(ctx,x,y,s,rot=0,col='#c87a4a'):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    ctx.rectangle(-60,-10,120,20); fill_stroke(ctx,col,4); ctx.rectangle(-60,-130,18,130); fill_stroke(ctx,col,4)
    for lx in (-55,45): ctx.rectangle(lx,10,12,90); fill_stroke(ctx,col,3)
    ctx.restore()
def book(ctx,x,y,s,rot=0,col='#3a6ad8'):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s); rrect(ctx,-50,-35,100,70,6); fill_stroke(ctx,col,4); ctx.rectangle(-44,-28,6,56); setc(ctx,'#ffffff',0.6); ctx.fill(); ctx.restore()
def leaf(ctx,x,y,s,rot=0,col='#5ab84a'):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s); ellipse(ctx,0,0,30,14); setc(ctx,col); ctx.fill(); ctx.restore()
def ballb(ctx,x,y,s,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s); ctx.arc(0,0,50,0,6.28); fill_stroke(ctx,'#ff8a2a',5,'#7a3a0a')
    ctx.move_to(-50,0); ctx.line_to(50,0); ctx.move_to(0,-50); ctx.line_to(0,50); setc(ctx,'#7a3a0a'); ctx.set_line_width(4); ctx.stroke(); ctx.restore()
def blob(ctx,x,y,r,t,col=(0.35,0.7,1.0),seed=0,a=0.85):
    ctx.save(); ctx.translate(x,y)
    pts=[]
    for i in range(14):
        an=i*6.283/14; rr=r*(1+0.06*math.sin(t*3+i*1.7+seed)+0.04*math.sin(t*5.3+i*0.6))
        pts.append((math.cos(an)*rr,math.sin(an)*rr))
    smooth_poly(ctx,pts); ctx.set_source(radgrad(-r*0.3,-r*0.3,r*0.1,r*1.1,[(0,(min(1,col[0]+0.4),min(1,col[1]+0.3),1,a)),(1,(*col,a))])); ctx.fill_preserve()
    setc(ctx,(1,1,1,0.5)); ctx.set_line_width(3); ctx.stroke()
    ellipse(ctx,-r*0.35,-r*0.4,r*0.22,r*0.12,-0.6); setc(ctx,(1,1,1,0.75)); ctx.fill()
    ctx.restore()
def candle(ctx,x,y,s,t,zero=0.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-40,-200,80,200,10); fill_stroke(ctx,'#fff2e0',5,'#c8a888'); ctx.move_to(0,-200); ctx.line_to(0,-225); setc(ctx,'#2a2a2a'); ctx.set_line_width(5); ctx.stroke()
    # normal flame -> blue sphere
    fl=math.sin(t*14)*4
    h=lerp(110,46,zero); w=lerp(34,46,zero); cy=-225-lerp(55,10,zero)
    ctx.set_source(radgrad(0,cy,4,h*1.4,[(0,(1,0.9,0.5,0.45*(1-zero)) if zero<1 else (0.4,0.6,1,0.4)),(1,(1,0.8,0.4,0))])); ctx.arc(0,cy,h*1.4,0,6.28); ctx.fill()
    if zero<0.99:
        ctx.move_to(0,cy-h*0.6*(1-zero)-23*zero+fl*(1-zero)); ctx.curve_to(w,cy-h*0.1,w,cy+h*0.4,0,cy+h*0.45); ctx.curve_to(-w,cy+h*0.4,-w,cy-h*0.1,0,cy-h*0.6*(1-zero)-23*zero+fl*(1-zero))
        ctx.set_source(lingrad(0,cy-h*0.6,0,cy+h*0.45,[(0,(1,0.75,0.2,1-zero*0.6)),(1,(lerp(1,0.3,zero),lerp(0.95,0.5,zero),lerp(0.6,1,zero),1))])); ctx.fill()
    else:
        ctx.set_source(radgrad(0,cy,3,30,[(0,(0.85,0.95,1,1)),(0.6,(0.3,0.5,1,0.95)),(1,(0.2,0.3,1,0))])); ctx.arc(0,cy,30,0,6.28); ctx.fill()
    ctx.restore()
def bird(ctx,x,y,s,t,tumble=1.0,seed=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(t*2.5*tumble+seed); ctx.scale(s,s)
    ellipse(ctx,0,0,40,24); fill_stroke(ctx,'#5a6a8a',4,'#2a3040')
    f=math.sin(t*12+seed)*40
    for k in (-1,1): ctx.move_to(-5,-5); ctx.curve_to(10,-40-f,30*k,-60-f,50*k,-20-f*0.5); setc(ctx,'#5a6a8a'); ctx.set_line_width(10); ctx.stroke()
    ctx.arc(32,-10,14,0,6.28); fill_stroke(ctx,'#5a6a8a',3,'#2a3040'); ctx.move_to(44,-12); ctx.line_to(60,-6); ctx.line_to(44,-2); setc(ctx,'#ffb020'); ctx.fill()
    ctx.restore()
def floaty_stuff(ctx,t,n=18,seed=3,area=(0,0,W,900),rise=30,kinds=('cup','book','leaf','ball','chair'),s=1.0):
    R=random.Random(seed)
    for i in range(n):
        x=R.uniform(area[0],area[2]); y=R.uniform(area[1],area[3])-((t*rise*R.uniform(0.5,1.5))%(area[3]-area[1]+300))+300
        if y<area[1]-150: y+= area[3]-area[1]+300
        k=R.choice(kinds); r=t*R.uniform(-0.6,0.6)+i
        sc=R.uniform(0.4,0.8)*s
        if k=='cup': cupf(ctx,x,y,sc,r)
        elif k=='book': book(ctx,x,y,sc,r,R.choice(['#3a6ad8','#c8303a','#e8b030']))
        elif k=='leaf': leaf(ctx,x,y,sc*1.4,r)
        elif k=='ball': ballb(ctx,x,y,sc,r)
        elif k=='chair': chair(ctx,x,y,sc*0.8,r)
def hour_card(ctx,n,tm,lt,D):
    ctx.set_source(radgrad(960,540,80,1100,[(0,'#1a3a6a'),(1,'#060c20')])); ctx.paint()
    R=random.Random(n+3); floaty_stuff(ctx,lt+n,12,seed=n,area=(0,0,W,H),rise=40,s=0.7)
    overlay_tint(ctx,(0.02,0.04,0.12),0.45)
    k=ease_out(clamp(lt/0.5)); ctx.save(); ctx.translate(960,520+math.sin(lt*2)*10); ctx.rotate(math.sin(lt*1.5)*0.05); ctx.scale(lerp(1.2,1,k),lerp(1.2,1,k))
    ctx.arc(0,0,250,0,6.28); fill_stroke(ctx,'#fffaf2',10,'#1a2a4a')
    for i in range(12): a=i*0.5236; ctx.move_to(math.sin(a)*215,-math.cos(a)*215); ctx.line_to(math.sin(a)*235,-math.cos(a)*235); setc(ctx,'#1a2a4a'); ctx.set_line_width(8); ctx.stroke()
    T(ctx,"HOUR",0,-90,52,'#4a8ad8',HF); T(ctx,str(n),0,100,190,'#1a2a4a',HF)
    ctx.restore()
    rrect(ctx,960-150,820,300,80,40); setc(ctx,'#4a8ad8'); ctx.fill(); T(ctx,tm,960,878,48,'#ffffff',HF)
    vignette(ctx,0.5)
for _n,_tm in ((0,"7:00 AM"),(1,"8:00 AM"),(3,"10:00 AM"),(6,"1:00 PM"),(10,"5:00 PM"),(14,"9:00 PM"),(18,"1:00 AM"),(23,"6:00 AM"),(24,"7:00 AM")):
    S['h%d'%_n]=(lambda n,tm: (lambda ctx,t,lt,D: hour_card(ctx,n,tm,lt,D)))(_n,_tm)
def space_bg(ctx,seed=7,n=300):
    ctx.set_source_rgb(0.01,0.01,0.04); ctx.paint(); R=random.Random(seed)
    for i in range(n): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.5,2),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,1)); ctx.fill()

# ================= HOOK =================
@shot('hook_title')
def _(ctx,t,lt,D):
    space_bg(ctx)
    z=lerp(1.25,1.0,ease_out(clamp(lt/D))); r=520*z; cx,cy=960,700
    earth(ctx,t,cx,cy,r,links=0.0)
    R=random.Random(5)
    for i in range(26):
        a=R.uniform(-2.9,-0.25); d=r+20+((lt*R.uniform(20,60)+R.uniform(0,300))%400)
        x=cx+math.cos(a)*d; y=cy+math.sin(a)*d; k=R.choice(['cup','book','ball','chair','leaf'])
        {'cup':cupf,'book':book,'ball':ballb,'chair':chair,'leaf':leaf}[k](ctx,x,y,R.uniform(0.25,0.5),t*R.uniform(-1,1))
    overlay_tint(ctx,(0,0,0.05),0.3)
    k=ease_out(clamp((lt-0.3)/0.6))
    for j,(s_,col,yy) in enumerate((("WHAT IF GRAVITY",(1,1,1,k),300),("DISAPPEARED FOR 24 HOURS?",(0.48,0.8,1,k),420))):
        ctx.save(); ctx.translate(0,math.sin(t*1.6+j)*8); T(ctx,s_,960,yy,lerp(70,96,k),col,HF,outline=(0.03,0.05,0.15,k),olw=10); ctx.restore()
    if lt<0.5: overlay_tint(ctx,(0,0,0),1-lt/0.5)
    vignette(ctx,0.5)
@shot('float_objects')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,420,1.1)); bg(ctx,'street')
    rise=ease(u)*420
    car(ctx,600,1000-rise*0.8,1.0,color='#4a8ad8',t=t); car(ctx,1500,1010-rise*0.6,0.9,color='#e8a020',facing=-1,t=t)
    ctx.save(); ctx.translate(1100,1000-rise*0.5); ctx.rotate(u*0.5); bgs4.trash(ctx,0,0); ctx.restore()
    cupf(ctx,900,800-rise*1.2,0.6,u*2); book(ctx,300,820-rise,0.7,-u*2); ballb(ctx,1300,850-rise*1.1,0.6,u*3); chair(ctx,1700,820-rise*0.9,0.6,u)
    for i in range(14): leaf(ctx,(i*137)%W,950-rise*(0.6+(i%5)*0.2)-(i*41)%200,0.9,t+i)
    ctx.restore(); vignette(ctx,0.4)
def earth_chunks(ctx,t,cx,cy,r,k,seed=2):
    # k=0 intact, k=1 broken apart
    R=random.Random(seed)
    if k<=0.01: earth(ctx,t,cx,cy,r,links=0.0); return
    n=10
    for i in range(n):
        a0=i*6.283/n; a1=(i+1)*6.283/n; am=(a0+a1)/2
        off=k*R.uniform(120,320)
        ctx.save(); ctx.translate(math.cos(am)*off,math.sin(am)*off); 
        ctx.move_to(cx,cy); ctx.arc(cx,cy,r,a0,a1); ctx.close_path(); ctx.clip()
        earth(ctx,t,cx,cy,r,links=0.0); ctx.restore()
    # atmosphere/oceans drifting
    for i in range(40):
        a=R.uniform(0,6.28); d=r+k*R.uniform(80,600)
        ctx.arc(cx+math.cos(a)*d,cy+math.sin(a)*d,R.uniform(6,20)*k,0,6.28); setc(ctx,(0.4,0.7,1,0.5*(1-k*0.3))); ctx.fill()
@shot('g_science')
def _(ctx,t,lt,D):
    space_bg(ctx,9); u=lt/D
    earth_chunks(ctx,t,960,560,380,ease(clamp((u-0.3)/0.6)))
    overlay_tint(ctx,(0.4,0,0),0.15*clamp((u-0.3)*2)); vignette(ctx,0.55)
@shot('g_rewind')
def _(ctx,t,lt,D):
    space_bg(ctx,9); u=lt/D
    k=1-ease(clamp(u/0.3))
    earth_chunks(ctx,t,960,620,380,k)
    if u<0.3:
        Rr=random.Random(int(t*20))
        for i in range(12): y=Rr.uniform(0,H); ctx.rectangle(0,y,W,Rr.uniform(2,8)); setc(ctx,'#ffffff',0.25); ctx.fill()
    if u>0.35:
        R=random.Random(4)
        for i in range(18):
            a=R.uniform(-2.9,-0.25); d=400+((lt*R.uniform(15,40)+R.uniform(0,200))%260)
            {0:cupf,1:book,2:ballb,3:chair}[i%4](ctx,960+math.cos(a)*d,620+math.sin(a)*d,0.3,t*R.uniform(-1,1))
        ctx.set_source(radgrad(960,620,380,470,[(0,(0.5,0.8,1,0.35)),(1,(0.5,0.8,1,0))])); ctx.arc(960,620,470,0,6.28); ctx.fill()
    vignette(ctx,0.5)
@shot('title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#1a3a7a'),(1,'#060a20')])); ctx.paint()
    floaty_stuff(ctx,t,16,seed=11,area=(0,0,W,H),rise=30,s=0.8); overlay_tint(ctx,(0.02,0.04,0.12),0.4)
    k=ease_out(clamp(lt/0.6))
    words="WHAT IF GRAVITY".split()+["DISAPPEARED","FOR 24 HOURS?"]
    lines=[("WHAT IF GRAVITY",440,'#ffffff'),("DISAPPEARED FOR 24 HOURS?",570,'#7ac8ff')]
    for j,(s_,yy,col) in enumerate(lines):
        ctx.save(); ctx.translate(960,yy+math.sin(t*1.5+j)*12); ctx.rotate(math.sin(t*1.1+j)*0.03); ctx.scale(lerp(1.3,1,k),lerp(1.3,1,k))
        T(ctx,s_,0,0,96,col,HF,outline=(0.03,0.05,0.15),olw=10); ctx.restore()
    if lt<0.3: overlay_tint(ctx,(1,1,1),1-lt/0.3)
    vignette(ctx,0.5)

# ================= HOUR 0 =================
def kitchen_scene(ctx,t,lt,ekw,juice=0.0):
    bg(ctx,'kitchen_day')
    A(ctx,'emma',800,1060,1.0,t,**ekw)
    # glass on counter
    rrect(ctx,1020,520,70,90,8); fill_stroke(ctx,'#e8f6ff',4,'#8ab0c8')
    if juice>0:
        for i in range(5):
            k=clamp(juice*1.4-i*0.12)
            if k<=0: continue
            blob(ctx,1055+math.sin(i*2.1+t)*60*k,500-k*(150+i*60),lerp(10,30-i*3,k),t,col=(1,0.6,0.1),seed=i)
    floaty_stuff(ctx,t,int(6*juice),seed=21,area=(200,150,1800,620),rise=12,kinds=('cup','book','ball'),s=0.6)
@shot('juice_float')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1000,520,1.6)); kitchen_scene(ctx,t,lt,dict(face=0.5,look=(1,-0.2) if u>0.5 else (1,0.2),pose='reach',expr='surprised' if u>0.5 else 'normal',mouth=0),juice=ease(clamp((u-0.4)/0.6))); ctx.restore(); vignette(ctx,0.35)
@shot('juice_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,880,560,2.0); kitchen_scene(ctx,t,lt,dict(face=0.2,look=(0.5,-0.5),pose='shrug',expr='wide'),juice=1.0); ctx.restore(); vignette(ctx,0.45)
def noah_float_room(ctx,t,nkw):
    bg(ctx,'genius_room'); warm(ctx,0.05)
    # bed below
    rrect(ctx,200,820,700,140,20); fill_stroke(ctx,'#4a6ab8',5,'#1a2a5a')
    floatA(ctx,'noah',620,420,0.9,t,rot=-1.45,bob=16,**nkw)
    ctx.save(); ctx.translate(560,560+math.sin(t*1.1)*20); ctx.rotate(0.2+math.sin(t*0.7)*0.1); rrect(ctx,-260,-40,520,80,30); setc(ctx,'#8aa8e8',0.95); ctx.fill(); ctx.restore()
    floaty_stuff(ctx,t,7,seed=31,area=(100,100,1800,700),rise=10,kinds=('book','ball','cup'),s=0.6)
@shot('noah_ceiling')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,620,1.0),(640,440,1.6)); noah_float_room(ctx,t,dict(face=0.3,expr='half' if lt<D*0.6 else 'wide',mouth=0)); ctx.restore(); vignette(ctx,0.4)
@shot('noah_ceiling2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,450,410,2.4); noah_float_room(ctx,t,dict(face=0.3,expr='worried',pose='shrug')); ctx.restore(); vignette(ctx,0.45)

# ================= HOUR 1 =================
def rising_street(ctx,t,u,people=True):
    bg(ctx,'street')
    rise=u*500
    car(ctx,500,1000-rise*0.7,1.0,color='#4a8ad8',t=t); car(ctx,1550,1010-rise*0.5,0.9,color='#e8a020',facing=-1,t=t)
    ctx.save(); ctx.translate(1150,990-rise*0.4); ctx.rotate(u*0.6); bgs4.trash(ctx,0,0); ctx.restore()
    floaty_stuff(ctx,t,16,seed=41,area=(0,100,W,1000),rise=25,s=0.8)
    if people:
        R=random.Random(9)
        for i in range(5):
            x=200+i*380+R.uniform(-40,40); y=1080-rise*R.uniform(0.2,0.6)
            ctx.save(); ctx.translate(x,y-200*0.8); ctx.rotate(math.sin(t*0.8+i)*0.4); ctx.translate(-x,-(y-200*0.8)); sil(ctx,x,y,0.8,COLS[i%5],arm=(60,-200)); ctx.restore()
@shot('street_rise')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.15),(960,420,1.0)); rising_street(ctx,t,ease(u)*0.6); ctx.restore(); vignette(ctx,0.4)
@shot('earth_tangent')
def _(ctx,t,lt,D):
    space_bg(ctx,5,200); u=lt/D
    cx,cy,r=760,600,330
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(t*0.4); ctx.translate(-cx,-cy); earth(ctx,t,cx,cy,r,links=0.0); ctx.restore()
    # rotation arrow
    ctx.arc(cx,cy,r+40,-2.6,-1.2); setc(ctx,'#ffd04a'); ctx.set_line_width(8); ctx.stroke()
    ex,ey=cx+math.cos(-1.2)*(r+40),cy+math.sin(-1.2)*(r+40); ctx.move_to(ex+18,ey-6); ctx.line_to(ex,ey+20); ctx.line_to(ex-22,ey-4); setc(ctx,'#ffd04a'); ctx.fill()
    # tangent line from top point
    px,py=cx,cy-r; k=ease(clamp((u-0.25)/0.6))
    ctx.move_to(px,py); ctx.line_to(px+900,py); setc(ctx,(1,1,1,0.5)); ctx.set_dash([18,14]); ctx.set_line_width(4); ctx.stroke(); ctx.set_dash([])
    ox=px+k*780
    gap=math.sqrt(max(0,(ox-cx)**2+(py-cy)**2))-r
    cupf(ctx,ox,py-40,0.5,k*3); 
    if k>0.1:
        ang=math.atan2(py-cy,ox-cx); gx,gy=cx+math.cos(ang)*r,cy+math.sin(ang)*r
        ctx.move_to(gx,gy); ctx.line_to(ox,py); setc(ctx,'#ff7ab4'); ctx.set_line_width(5); ctx.stroke()
    T(ctx,"1,670 km/h",cx,cy+r+110,54,'#ffd04a',HF)
    vignette(ctx,0.45)
@shot('street_rise2')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,500,1.0),(960,440,1.08)); rising_street(ctx,t,0.6+0.3*ease(u)); ctx.restore(); vignette(ctx,0.4)

# ================= HOUR 3 =================
@shot('hold_on')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(900,520,1.25)); bg(ctx,'street')
    bgs5.lamp(ctx,700,1020,600)
    for i,(x,y,rot) in enumerate(((720,620,-1.3),(740,760,-1.1),(720,880,-1.4))):
        ctx.save(); ctx.translate(x,y); ctx.rotate(rot+math.sin(t*1.5+i)*0.15); sil(ctx,0,200*0.7,0.7,COLS[i]); ctx.restore()
    # Noah holding fence, floating horizontal
    ctx.rectangle(1100,900,700,16); setc(ctx,'#8a6a4a'); ctx.fill()
    for x in range(1120,1800,80): ctx.rectangle(x,860,14,160); setc(ctx,'#8a6a4a'); ctx.fill()
    floatA(ctx,'noah',1300,880,0.75,t,rot=-1.2,bob=8,face=0.3,pose='reach',expr='worried',mouth=0)
    floatA(ctx,'emma',1560,860,0.72,t,rot=-1.3,bob=10,seed=2,face=-0.3,pose='reach',expr='wide',mouth=0)
    floaty_stuff(ctx,t,10,seed=51,area=(0,0,W,700),rise=30,s=0.7)
    ctx.restore(); vignette(ctx,0.4)
@shot('rope_city')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,500,1.15)); bg(ctx,'square')
    R=random.Random(6)
    for i in range(14):
        x0=R.uniform(0,W); y0=R.uniform(250,650); x1=R.uniform(0,W); y1=R.uniform(250,700)
        ctx.move_to(x0,y0); ctx.curve_to((x0+x1)/2,(y0+y1)/2+60,(x0+x1)/2,(y0+y1)/2+60,x1,y1); setc(ctx,'#6a4a2a'); ctx.set_line_width(5); ctx.stroke()
    # family clipped together
    for j in range(4):
        x=600+j*150; y=760-j*70+math.sin(t*1.2+j)*10
        ctx.save(); ctx.translate(x,y); ctx.rotate(-0.4+math.sin(t+j)*0.1); sil(ctx,0,200*0.6,0.6,COLS[j]); ctx.restore()
        if j: ctx.move_to(x-150,y+70); ctx.line_to(x,y-10); setc(ctx,'#ffb020'); ctx.set_line_width(4); ctx.stroke()
    ctx.move_to(450,900); ctx.line_to(600,750); setc(ctx,'#ffb020'); ctx.set_line_width(4); ctx.stroke()
    floaty_stuff(ctx,t,8,seed=61,area=(0,0,W,600),rise=20,s=0.6)
    ctx.restore(); vignette(ctx,0.4)
@shot('car_spin')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,640,lerp(1.4,1.7,lt/D)); bg(ctx,'street')
    y=880+math.sin(t*1.2)*12
    ctx.save(); ctx.translate(960,y); ctx.rotate(math.sin(t*0.7)*0.05); car(ctx,0,0,1.2,color='#c84a4a',t=t,wheel=t*25); ctx.restore()
    for k in (-1,1):
        for i in range(3): ctx.arc(960+k*230,y+40,40+i*18,0,6.28); setc(ctx,(1,1,1,0.25-0.07*i)); ctx.set_line_width(3); ctx.stroke()
    sil(ctx,1500,1080,0.9,COLS[1],arm=(80,-100))
    ctx.restore(); vignette(ctx,0.4)
@shot('push_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,500,2.0); bg(ctx,'street')
    floatA(ctx,'emma',960,820,1.0,t,rot=0.25,bob=14,face=0.1,look=(0.3,0),pose='shrug',expr='worried'); floaty_stuff(ctx,t,5,seed=71,area=(400,200,1500,700),rise=10,s=0.6)
    ctx.restore(); vignette(ctx,0.45)
@shot('push_noah')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,540,1.2); bg(ctx,'street')
    ctx.rectangle(0,300,140,700); setc(ctx,'#c87aa0'); ctx.fill()
    k=ease_out(clamp((u-0.35)/0.5))
    floatA(ctx,'noah',lerp(260,1300,k),760,0.9,t,rot=lerp(-0.2,-1.3,clamp((u-0.3)*4)),bob=8,face=0.6,look=(1,0),pose='reachup' if u>0.35 else 'reach',expr='smirk')
    floatA(ctx,'emma',1500,760,0.86,t,rot=0.3,bob=12,seed=2,face=-0.4,look=(-1,0),pose='shrug',expr='wide',mouth=0)
    if 0.35<u<0.9: speed_lines(ctx,lerp(260,1300,k),560,t,14,alpha=0.3,rin=200)
    ctx.restore()

# ================= HOUR 6 =================
@shot('water_spheres')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,620,1.1),(960,440,1.0)); bg(ctx,'park_day')
    ellipse(ctx,960,900,420,70); setc(ctx,'#5a9ad8'); ctx.fill()
    R=random.Random(3)
    for i in range(12):
        k=clamp(u*1.3-i*0.05); r=R.uniform(30,110)
        blob(ctx,960+R.uniform(-420,420)+math.sin(t*0.5+i)*20,900-k*R.uniform(200,750),r*lerp(0.3,1,k),t,seed=i)
    ctx.restore(); vignette(ctx,0.35)
@shot('flame_ball')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.4:
        ctx.save(); camlerp(ctx,lt,D*0.4,(960,500,1.0),(960,480,1.1)); bg(ctx,'park_day')
        for i in range(6): cx_=200+i*300; ctx.save(); ctx.translate(cx_,180+math.sin(t+i)*6); 
        [ctx.restore() for i in range(6)]
        for i in range(6):
            x=150+i*330; y=200+math.sin(t*0.3+i)*8
            for k in range(4): ctx.arc(x+k*55,y,40+(k%2)*12,0,6.28); setc(ctx,'#ffffff',0.95); ctx.fill()
        for i in range(30): ctx.arc((i*97)%W,330+(i*53)%250,4,0,6.28); setc(ctx,'#8ad0ff',0.8); ctx.fill()
        ctx.restore()
    else:
        ctx.set_source(radgrad(960,540,60,1100,[(0,'#2a2238'),(1,'#06040c')])); ctx.paint()
        k=ease(clamp((u-0.55)/0.35)); candle(ctx,960,900,1.6,t,zero=k)
    vignette(ctx,0.5)

# ================= HOUR 10 =================
@shot('body_puffy')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(1000,470,2.0)); bg(ctx,'street'); warm(ctx,0.06)
    floatA(ctx,'noah',820,860,0.95,t,rot=-0.15,face=0.4,look=(1,0),pose='shrug',expr='surprised',blush=0.9,mouth=0)
    floatA(ctx,'emma',1150,850,0.92,t,rot=0.15,seed=2,face=-0.4,look=(-1,0),pose='cover',expr='wide',blush=0.9,mouth=0)
    ctx.restore()
    for i in range(6):
        y=(900-((lt*160+i*150)%700)); ctx.move_to(200+i*40,y); ctx.line_to(220+i*40,y-50); ctx.line_to(240+i*40,y); setc(ctx,(1,0.4,0.5,0.5)); ctx.set_line_width(6); ctx.stroke()
    vignette(ctx,0.45)
def height_scene(ctx,t,lt,D,talk=True):
    u=lt/D
    bg(ctx,'genius_room'); warm(ctx,0.05)
    rrect(ctx,1050,180,340,880,6); setc(ctx,'#5a3a1a'); ctx.fill(); rrect(ctx,1080,210,280,850,4); setc(ctx,'#2a1a10'); ctx.fill()
    for i,(y,col) in enumerate(((330,'#4a8ad8'),(300,'#ff4f8a'))):
        yy=y if i==0 else lerp(330,300,ease(clamp(u*2)))
        ctx.rectangle(1040,yy,120,6); setc(ctx,col); ctx.fill()
    kw={} if talk else dict(mouth=0)
    A(ctx,'noah',1220,1060,1.0,t,face=0.2,look=(0.3,-0.6),pose='hips',expr='happy',**kw)
@shot('height')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.2),(1150,420,1.8)); height_scene(ctx,t,lt,D,False); ctx.restore(); vignette(ctx,0.4)
@shot('noah_taller')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1200,520,2.3); height_scene(ctx,t,lt+D,D); ctx.restore(); vignette(ctx,0.45)
@shot('space_sick')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,540,1.15),); cam_rot=math.sin(t*1.4)*0.04
    ctx.translate(960,540); ctx.rotate(cam_rot); ctx.translate(-960,-540)
    bg(ctx,'hallway')
    for i in range(6):
        x=200+i*300; y=820+math.sin(t+i)*30
        ctx.save(); ctx.translate(x,y-150); ctx.rotate(math.sin(t*0.7+i)*0.8+i); sil(ctx,0,150,0.75,COLS[i%5]); ctx.restore()
        for j in range(3):
            a=t*4+j*2.1; ctx.arc(x+math.cos(a)*50,y-330+math.sin(a)*16,6,0,6.28); setc(ctx,'#8aff7a',0.9); ctx.fill()
    ctx.restore(); overlay_tint(ctx,(0.3,0.6,0.2),0.12); vignette(ctx,0.5)

# ================= HOUR 14 =================
@shot('fun_gym')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1100,520,1.2)); bg(ctx,'gym'); overlay_tint(ctx,(0.1,0.05,0.2),0.25)
    # hoop
    ctx.rectangle(1650,250,16,500); setc(ctx,'#8a8a9a'); ctx.fill(); rrect(ctx,1560,230,200,140,6); fill_stroke(ctx,'#ffffff',5,'#c8303a')
    ellipse(ctx,1560,380,70,14); setc(ctx,'#ff5a1a'); ctx.set_line_width(6); ctx.stroke()
    k=(lt*0.35)%1; px=lerp(500,1500,k); py=lerp(700,350,k)-math.sin(k*math.pi)*120
    ctx.save(); ctx.translate(px,py); ctx.rotate(-1.2); sil(ctx,0,150,0.9,COLS[1],arm=(60,-220)); ctx.restore()
    ballb(ctx,px+90,py-180,0.7,t*3)
    for i in range(4):
        x=300+i*330; y=500+math.sin(t*1.3+i)*80
        ctx.save(); ctx.translate(x,y); ctx.rotate(t*0.8*(1 if i%2 else -1)); sil(ctx,0,150,0.6,COLS[(i+2)%5],arm=(80,-120)); ctx.restore()
    ctx.restore(); vignette(ctx,0.4)
@shot('birds')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#ff9a6a'),(1,'#ffd8a0')])); ctx.paint()
    R=random.Random(4)
    for i in range(5):
        x=R.uniform(0,W); y=R.uniform(60,400)
        for k in range(4): ctx.arc(x+k*55,y,40,0,6.28); setc(ctx,'#ffffff',0.6); ctx.fill()
    for i in range(9):
        x=(R.uniform(0,W)+lt*R.uniform(-40,40))%W; y=R.uniform(200,900)+math.sin(t+i)*40
        bird(ctx,x,y,R.uniform(0.7,1.3),t,tumble=R.choice([-1,1])*R.uniform(0.5,1.2),seed=i)
        for j in range(2): ctx.arc(x+R.uniform(-60,60),y+R.uniform(-60,60),5,0,6.28); setc(ctx,'#ffffff',0.8); ctx.fill()
    vignette(ctx,0.4)
@shot('fly_town')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.3),(960,520,1.6)); bg(ctx,'hill_sunset')
    floaty_stuff(ctx,t,10,seed=81,area=(0,100,W,800),rise=15,s=0.5)
    floatA(ctx,'noah',820,640,0.75,t,rot=-0.5,face=0.4,look=(0.6,0.3),pose='reachup',expr='happy',mouth=0)
    floatA(ctx,'emma',1100,600,0.72,t,rot=0.5,seed=2,face=-0.3,look=(-0.2,0.4),pose='reachup',expr='happy',blush=0.4)
    ctx.restore(); warm(ctx,0.1); vignette(ctx,0.4)

# ================= HOUR 18 =================
@shot('sleep_bags')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(700,460,1.5)); bg(ctx,'emma_room2'); night(ctx,0.45)
    # sleeping bag strapped to wall
    x,y=700,520+math.sin(t*0.8)*6
    rrect(ctx,x-130,y-120,260,560,110); fill_stroke(ctx,'#ff7ab4',6,'#a43a6a')
    for yy in (y+40,y+260): ctx.rectangle(x-160,yy,320,26); fill_stroke(ctx,'#3a3a4a',3)
    ctx.save(); ctx.rectangle(x-150,y-260,300,250); ctx.clip(); A(ctx,'emma',x,y+300,0.9,t,face=0,expr='half',blink=0.0,mouth=0); ctx.restore()
    for i in range(3): T(ctx,"z",x+130+i*40,y-200-i*50-((lt*20)%40),40+i*12,(1,1,1,0.7),HF)
    floaty_stuff(ctx,t,6,seed=91,area=(900,150,1800,700),rise=8,kinds=('book','cup','ball'),s=0.5)
    ctx.restore(); vignette(ctx,0.5)
@shot('night_float')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(960,500,1.1)); ctx.set_source(lingrad(0,0,0,H,[(0,'#060a24'),(1,'#1a1648')])); ctx.paint(); stars(ctx,t,260,seed=4)
    ctx.arc(1600,200,70,0,6.28); setc(ctx,'#fff6d8'); ctx.fill()
    R=random.Random(4)
    for i in range(8):
        x=i*250-40; h=R.uniform(260,460); ctx.rectangle(x,H-h,220,h); setc(ctx,'#14102e'); ctx.fill()
    for i in range(14):
        x=(R.uniform(0,W)+lt*R.uniform(-15,15)); y=R.uniform(100,700)+math.sin(t*0.6+i)*20
        k=i%4; ctx.save(); ctx.translate(x,y); ctx.rotate(t*R.uniform(-0.3,0.3))
        if k==0: bike(ctx,0,0,0.35,col='#14102e')
        elif k==1: chair(ctx,0,0,0.5,col='#14102e')
        else: cupf(ctx,0,0,0.4)
        ctx.restore()
    ctx.save(); ctx.translate(1200+lt*20,420+math.sin(t)*20); ctx.rotate(math.sin(t*0.5)*0.6); cat(ctx,0,0,0.6,leap=0.6); ctx.restore()
    ctx.restore(); vignette(ctx,0.45)

# ================= HOUR 23 =================
@shot('alert')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a0a14'),(1,'#0a0206')])); ctx.paint()
    phone_frame(ctx,960,560,1.0); setc(ctx,'#1a1a24'); ctx.fill()
    a=0.6+0.4*abs(math.sin(t*5)); rrect(ctx,-210,-380,420,300,30); setc(ctx,(0.85,0.12,0.2,a)); ctx.fill()
    T(ctx,"⚠",0,-250,90,'#ffffff',"DejaVu Sans"); T(ctx,"EMERGENCY ALERT",0,-150,40,'#ffffff',HF)
    T(ctx,"GRAVITY RETURNS IN",0,-10,36,'#ffffff',HF)
    s=max(0,3600-int(lt*137)); T(ctx,f"{s//60:02d}:{s%60:02d}",0,110,110,'#ff5a6a',HF)
    T(ctx,"GET LOW. HOLD ON.",0,230,40,'#ffd04a',HF)
    ctx.restore()
    if int(t*5)%2: overlay_tint(ctx,(1,0,0),0.06)
    vignette(ctx,0.55)
@shot('climb_down')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,420,1.0),(960,600,1.1)); bg(ctx,'park_day'); overlay_tint(ctx,(0.3,0.4,0.8),0.2)
    for i in range(6):
        x=150+i*330; top=lerp(150,500,ease(u))+((i*67)%120)
        ctx.move_to(x,1000); ctx.line_to(x+20,top); setc(ctx,'#8a6a4a'); ctx.set_line_width(5); ctx.stroke()
        ctx.save(); ctx.translate(x+20,top+120); ctx.rotate(math.pi+math.sin(t+i)*0.2); sil(ctx,0,0,0.6,COLS[i%5],arm=(10,-260)); ctx.restore()
        sil(ctx,x-40,1080,0.7,COLS[(i+2)%5],arm=(50,-250))
    ctx.restore(); vignette(ctx,0.4)
@shot('grab_hand')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,960,500,1.5); bg(ctx,'park_day'); overlay_tint(ctx,(0.3,0.4,0.8),0.2)
    A(ctx,'noah',780,1060,1.0,t,face=0.3,look=(0.6,-0.8),pose='reachup',expr='determined')
    floatA(ctx,'emma',1040,760-ease(clamp(u*1.2))*120,0.95,t,rot=math.pi*0.85,bob=10,face=-0.3,look=(-0.5,0.5),pose='reachup',expr='wide',mouth=0)
    ctx.restore(); vignette(ctx,0.45)

# ================= HOUR 24 =================
def dust(ctx,x,y,k,seed):
    R=random.Random(seed)
    for i in range(14):
        a=R.uniform(3.3,6.1); d=k*R.uniform(80,260)
        ctx.arc(x+math.cos(a)*d,y+math.sin(a)*d*0.4,R.uniform(20,50)*(0.5+k),0,6.28); setc(ctx,(0.8,0.75,0.65,0.5*(1-k))); ctx.fill()
@shot('fall_back')
def _(ctx,t,lt,D):
    u=lt/D; k=ease(clamp(u/0.4))**2
    ctx.save(); cam(ctx,960,540,1.0,shake=14*(1-clamp((u-0.4)*3)) if u>0.38 else 0,t=t); bg(ctx,'street')
    car(ctx,500,lerp(500,1000,k),1.0,color='#4a8ad8',t=t); car(ctx,1550,lerp(420,1010,k),0.9,color='#e8a020',facing=-1,t=t)
    R=random.Random(5)
    for i in range(14):
        x=R.uniform(100,W-100); y=lerp(R.uniform(50,500),R.uniform(940,1040),k)
        {0:cupf,1:book,2:ballb,3:chair}[i%4](ctx,x,y,0.6,R.uniform(-3,3)*(1-k)+(0 if i%4!=1 else 1.5))
    if u>0.4: dust(ctx,500,1000,clamp((u-0.4)*3),1); dust(ctx,1550,1010,clamp((u-0.4)*3),2)
    ctx.restore()
    if 0.38<u<0.45: overlay_tint(ctx,(1,1,1),0.4)
@shot('aftermath')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.15)); bg(ctx,'street')
    car(ctx,500,1000,1.0,color='#4a8ad8',t=t); ctx.save(); ctx.translate(1550,1000); ctx.rotate(0.08); car(ctx,0,0,0.9,color='#e8a020',facing=-1,t=t); ctx.restore()
    R=random.Random(5)
    for i in range(10):
        x=R.uniform(100,W-100); {0:cupf,1:book,2:ballb,3:chair}[i%4](ctx,x,1020,0.5,R.choice([0,1.57,-1.57]))
    for i in range(5): sil(ctx,200+i*380,1080,0.85,COLS[i],arm=(40,-60) if i%2 else None)
    ctx.restore(); vignette(ctx,0.4)
def grass(ctx,t,ekw,nkw):
    bg(ctx,'park_day')
    ctx.save(); ctx.translate(1280,680); ctx.rotate(-1.57); A(ctx,'noah',0,0,0.9,t,**nkw); ctx.restore()
    ctx.save(); ctx.translate(620,840); ctx.rotate(1.57); A(ctx,'emma',0,0,0.88,t,**ekw); ctx.restore()
@shot('grass')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(940,700,1.5)); grass(ctx,t,dict(face=0,look=(0,-1),pose='reachup',expr='happy',mouth=0.4*abs(math.sin(t*9))),dict(face=0,look=(0,-1),pose='down',expr='happy',mouth=0)); ctx.restore(); vignette(ctx,0.4)
    
@shot('grass_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,900,830,2.2); grass(ctx,t,dict(face=0,look=(0,-1),pose='down',expr='happy',blush=0.3),dict(face=0,pose='down',expr='happy',mouth=0)); ctx.restore(); vignette(ctx,0.45)
@shot('grass_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,690,2.2); grass(ctx,t,dict(face=0,pose='down',expr='happy',mouth=0),dict(face=0,look=(0,-1),pose='down',expr='smirk')); ctx.restore(); vignette(ctx,0.45)

# ================= RECAP =================
@shot('recap_title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#1a3a6a'),(1,'#060c20')])); ctx.paint()
    k=ease_out(clamp(lt/0.5))
    T(ctx,"GRAVITY",560,560,lerp(60,110,k),(1,1,1,k),HF)
    ctx.save(); ctx.translate(1360,560+math.sin(t*2)*14); ctx.rotate(math.sin(t*1.3)*0.06); T(ctx,"ZERO-G",0,0,lerp(60,110,k),(0.48,0.8,1,k),HF); ctx.restore()
    T(ctx,"VS",960,540,60,(1,0.8,0.3,k),HF)
    vignette(ctx,0.5)
def split2(ctx,t,lt,D,left,right):
    k=ease_out(clamp(lt/0.6))
    for side,fn in ((0,left),(1,right)):
        ctx.save(); ctx.rectangle(side*960,0,960,H); ctx.clip()
        ctx.translate(side*960+480,540); z=1.0+0.05*lt/D; ctx.scale(z,z); ctx.translate(-960,-540)
        fn(ctx,t); ctx.restore()
    ctx.rectangle(952,0,16,H*k); setc(ctx,'#ffffff'); ctx.fill()
    for side,lab,col in ((0,"GRAVITY",'#3a3a5a'),(1,"ZERO-G",'#4a8ad8')):
        x=side*960+480; rrect(ctx,x-150,40,300,84,42); setc(ctx,col); ctx.fill(); T(ctx,lab,x,100,48,'#ffffff',HF)
    vignette(ctx,0.35)
def w_l(ctx,t):
    bg(ctx,'kitchen_day'); rrect(ctx,900,640,120,170,12); fill_stroke(ctx,'#e8f6ff',5,'#8ab0c8'); ctx.rectangle(906,700,108,104); setc(ctx,'#ffa020'); ctx.fill()
    ctx.move_to(1000,300); ctx.curve_to(990,450,970,560,960,700); setc(ctx,'#ffa020'); ctx.set_line_width(22); ctx.stroke()
    ctx.save(); ctx.translate(1020,280); ctx.rotate(2.3); cupf(ctx,0,0,1.0); ctx.restore()
def w_r(ctx,t):
    bg(ctx,'kitchen_day')
    for i in range(6): blob(ctx,760+i*90+math.sin(t+i)*20,300+(i%3)*140+math.cos(t*0.8+i)*20,30+(i%3)*14,t,col=(1,0.6,0.1),seed=i)
    cupf(ctx,1100,500+math.sin(t)*20,1.0,0.5+math.sin(t*0.5)*0.2)
def walk_l(ctx,t):
    bg(ctx,'street'); A(ctx,'noah',960,1060,1.0,t,walk=t*1.2,face=0.6,look=(1,0),expr='normal',mouth=0)
def walk_r(ctx,t):
    bg(ctx,'street'); ctx.rectangle(560,300,120,700); setc(ctx,'#c87aa0'); ctx.fill()
    x=700+((t*120)%700); floatA(ctx,'noah',x,760,1.0,t,rot=-1.3,face=0.6,pose='reachup',expr='smirk',mouth=0)
def f_l(ctx,t):
    ctx.set_source(radgrad(960,540,60,900,[(0,'#2a2238'),(1,'#06040c')])); ctx.paint(); candle(ctx,960,960,2.0,t,0.0)
def f_r(ctx,t):
    ctx.set_source(radgrad(960,540,60,900,[(0,'#1a2238'),(1,'#04060c')])); ctx.paint(); candle(ctx,960,960,2.0,t,1.0)
def b_l(ctx,t):
    bg(ctx,'genius_room'); warm(ctx,0.05); A(ctx,'emma',960,1060,1.0,t,face=0.1,pose='down',expr='normal',mouth=0)
def b_r(ctx,t):
    bg(ctx,'genius_room'); warm(ctx,0.05); floatA(ctx,'emma',960,980,1.04,t,rot=0.1,face=0.1,pose='shrug',expr='surprised',blush=0.9,mouth=0)
    ctx.move_to(1180,240); ctx.line_to(1180,980); setc(ctx,'#ffd04a'); ctx.set_line_width(5); ctx.stroke()
    T(ctx,"+3 cm",1290,300,46,'#ffd04a',HF)
def mk2(l,r):
    def f(ctx,t,lt,D): split2(ctx,t,lt,D,l,r)
    return f
S['split_water']=mk2(w_l,w_r); S['split_walk']=mk2(walk_l,walk_r); S['split_fire']=mk2(f_l,f_r); S['split_body']=mk2(b_l,b_r)
@shot('final_sky')
def _(ctx,t,lt,D):
    space_bg(ctx,7)
    z=lerp(0.85,1.0,ease(lt/D)); earth(ctx,t,960,1250,900*z,links=0.0)
    R=random.Random(3)
    for i in range(10):
        a=R.uniform(-2.6,-0.5); d=900*z+40+math.sin(t+i)*10
        ctx.set_source(radgrad(960+math.cos(a)*d,1250+math.sin(a)*d,1,14,[(0,(1,1,1,0.8)),(1,(1,1,1,0))])); ctx.arc(960+math.cos(a)*d,1250+math.sin(a)*d,14,0,6.28); ctx.fill()
    ctx.set_source(radgrad(960,1250,900*z,900*z+120,[(0,(0.5,0.8,1,0.4)),(1,(0.5,0.8,1,0))])); ctx.arc(960,1250,900*z+120,0,6.28); ctx.fill()
    vignette(ctx,0.45)
