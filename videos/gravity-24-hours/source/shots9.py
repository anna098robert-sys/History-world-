import cairo, math, random
from shots8 import *
import shots8, bgs, bgs4, bgs5
from base import car
S=shots8.S
def shot(name):
    def d(f): S[name]=f; return f
    return d

def bg_park_day(ctx):
    ctx.set_source(lingrad(0,0,0,700,[(0,'#7ac8ff'),(1,'#d8f0ff')])); ctx.paint()
    R=random.Random(5)
    for i in range(5):
        x=R.uniform(0,W); y=R.uniform(60,260)
        for k in range(4): ctx.arc(x+k*55,y+R.uniform(-12,12),R.uniform(32,52),0,6.28); setc(ctx,'#ffffff',0.85); ctx.fill()
    bgs5.skyline(ctx,R,640,'#a8b8d8',lit='#ffffff',winp=0.0,hmin=80,hmax=240,n=16)
    ctx.rectangle(0,600,W,480); setc(ctx,'#6ab85a'); ctx.fill()
    ctx.move_to(0,900); ctx.curve_to(600,760,1300,820,W,700); ctx.line_to(W,780); ctx.curve_to(1300,900,600,840,0,1000); ctx.close_path(); setc(ctx,'#e8d8b0'); ctx.fill()
    for (x,y,s) in ((140,660,1.2),(420,640,0.9),(1500,640,1.0),(1780,670,1.3)): bgs4.tree(ctx,x,y,s,'#3a9a4a')
    for i in range(50): ctx.arc(R.uniform(0,W),R.uniform(620,H),4,0,6.28); setc(ctx,R.choice(['#ffffff','#ffe14a','#ff9ad0']),0.8); ctx.fill()
bgs.BGS['park_day']=bg_park_day

def sil(ctx,x,y,s,col,head_down=False,phone=False,arm=None):
    setc(ctx,col); hx=x+(14*s if head_down else 0); hy=y-200*s+(18*s if head_down else 0)
    ctx.arc(hx,hy,46*s,0,6.28); ctx.fill(); rrect(ctx,x-70*s,y-150*s,140*s,250*s,46*s); ctx.fill()
    if phone:
        ctx.set_line_width(24*s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(x+40*s,y-120*s); ctx.line_to(x+60*s,y-150*s); ctx.stroke()
        rrect(ctx,x+40*s,y-185*s,36*s,56*s,6*s); setc(ctx,'#9ad8ff'); ctx.fill()
        ctx.set_source(radgrad(x+58*s,y-170*s,4,90*s,[(0,(0.6,0.85,1,0.35)),(1,(0.6,0.85,1,0))])); ctx.arc(x+58*s,y-170*s,90*s,0,6.28); ctx.fill()
    if arm:
        setc(ctx,col); ctx.set_line_width(24*s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(x+arm[0]*0.3*s,y-120*s); ctx.line_to(x+arm[0]*s,y+arm[1]*s); ctx.stroke()
COLS=['#5a4a7a','#4a5a8a','#7a4a6a','#3a5a6a','#6a5a4a']
def phone_frame(ctx,x,y,s):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-270,-480,540,960,64); fill_stroke(ctx,'#16161e',10,'#3a3a48'); rrect(ctx,-240,-445,480,890,40)
@shot('hook_title')
def _(ctx,t,lt,D):
    ctx.set_source_rgb(0.01,0.01,0.04); ctx.paint(); R=random.Random(7)
    for i in range(300): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.5,2),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,1)); ctx.fill()
    z=lerp(1.25,1.0,ease_out(clamp(lt/D))); earth(ctx,t,960,620,520*z,links=1.0)
    overlay_tint(ctx,(0,0,0.05),0.35)
    k=ease_out(clamp((lt-0.3)/0.6))
    T(ctx,"WHAT IF THE INTERNET",960,330,lerp(70,96,k),(1,1,1,k),HF,outline=(0.05,0.03,0.15,k),olw=10)
    T(ctx,"DISAPPEARED FOR 30 DAYS?",960,450,lerp(70,96,k),(1,0.48,0.7,k),HF,outline=(0.05,0.03,0.15,k),olw=10)
    if lt<0.5: overlay_tint(ctx,(0,0,0),1-lt/0.5)
    vignette(ctx,0.5)
def icon(ctx,kind,x,y,s,cross):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    rrect(ctx,-110,-110,220,220,50); setc(ctx,{'msg':'#2ac86a','map':'#4a8ad8','video':'#e8303a','pay':'#e8a020','wifi':'#7a5ad8','social':'#ff4f8a'}[kind]); ctx.fill()
    setc(ctx,'#ffffff')
    if kind=='msg': ellipse(ctx,0,-8,70,52); ctx.fill(); ctx.move_to(-40,30); ctx.line_to(-60,70); ctx.line_to(-5,40); ctx.fill()
    elif kind=='map': ctx.arc(0,-20,46,math.pi,0); ctx.line_to(0,70); ctx.close_path(); ctx.fill(); ctx.arc(0,-20,18,0,6.28); setc(ctx,'#4a8ad8'); ctx.fill()
    elif kind=='video': ctx.move_to(-35,-50); ctx.line_to(55,0); ctx.line_to(-35,50); ctx.close_path(); ctx.fill()
    elif kind=='pay': rrect(ctx,-75,-48,150,96,12); ctx.fill(); ctx.rectangle(-75,-24,150,20); setc(ctx,'#e8a020'); ctx.fill()
    elif kind=='wifi': ctx.restore(); wifi(ctx,x,y+30*s,0.85*s,on=1); ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    elif kind=='social': heart(ctx,0,-6,58); ctx.fill()
    if cross>0:
        ctx.move_to(-120,-120); ctx.line_to(-120+240*cross,-120+240*cross); setc(ctx,'#1a1a24',0.9); ctx.set_line_width(26); ctx.stroke()
        ctx.move_to(-120,-120); ctx.line_to(-120+240*cross,-120+240*cross); setc(ctx,'#ff3a4a'); ctx.set_line_width(14); ctx.stroke()
    ctx.restore()
@shot('icons_off')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#2a2050'),(1,'#06040e')])); ctx.paint()
    kinds=['msg','map','video','pay','social','wifi']
    for i,k in enumerate(kinds):
        x=360+(i%3)*600; y=330+(i//3)*420; a0=i*D*0.12
        if lt<a0: continue
        pop_=ease_out(clamp((lt-a0)/0.3)); cr=ease(clamp((lt-a0-0.35)/0.3))
        icon(ctx,k,x,y,max(0.01,pop_*(1-0.15*cr)),cr)
        if cr>=1: overlay_tint(ctx,(0,0,0),0) 
    if lt>D*0.85: overlay_tint(ctx,(0,0,0),(lt-D*0.85)/(D*0.15)*0.8)
    vignette(ctx,0.5)
@shot('hook_phone')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#1a1a3a'),(1,'#04040c')])); ctx.paint()
    z=lerp(0.95,1.1,ease(lt/D)); phone_frame(ctx,960,560,z); setc(ctx,'#f4f2f8'); ctx.fill()
    T(ctx,"21:47",-170,-405,28,'#2a2a3a',BF)
    wifi(ctx,0,-60,1.0,on=0.15,cross=1.0,col=(0.3,0.3,0.4))
    T(ctx,"No Internet",0,110,50,'#2a2a3a',HF); T(ctx,"Check your connection",0,170,30,'#6a6a7a',BF)
    for i in range(8):
        a=i*0.785+lt*6; ctx.arc(math.cos(a)*22,280+math.sin(a)*22,5,0,6.28); setc(ctx,(0.4,0.4,0.5,(i+1)/8)); ctx.fill()
    ctx.restore()
    # many phones behind (same message, the whole world)
    if lt>D*0.45:
        k=clamp((lt-D*0.45)/(D*0.4)); R=random.Random(3)
        for i in range(int(26*k)):
            x=R.uniform(80,W-80); y=R.uniform(80,H-80)
            if abs(x-960)<330: continue
            ctx.save(); ctx.translate(x,y); ctx.scale(0.16,0.16); rrect(ctx,-270,-480,540,960,64); fill_stroke(ctx,'#16161e',14,'#3a3a48'); rrect(ctx,-240,-445,480,890,40); setc(ctx,'#e8e8f0'); ctx.fill(); ctx.restore()
            wifi(ctx,x,y,0.16,on=0.2,cross=1.0,col=(0.3,0.3,0.4))
    vignette(ctx,0.55)
S['title']=S['title']
@shot('noah_window')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1630,470,2.2)); windows_scene(ctx,t,lt,noah_look=0.0)
    ctx.restore()
    if u>0.6:
        ctx.save(); cam(ctx,1630,470,2.2); closed_notebook(ctx,1575,700,0.12,col='#3a6a4a'); ctx.restore()
    vignette(ctx,0.5)
@shot('street_phones')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,520,1.12)); bg(ctx,'street')
    # car with people on top
    car(ctx,1350,1000,1.2,color='#c84a4a',facing=1)
    for (x,y) in ((1270,780),(1440,770)): phone_person(ctx,x,y,0.8,t,x,'#3a3a5a')
    phone_person(ctx,560,470,0.7,t,2,'#4a3a5a')  # on roof
    R=random.Random(3)
    for i in range(7):
        x=100+i*170+R.uniform(-30,30); s=R.uniform(0.85,1.15)
        if 1100<x<1600: continue
        phone_person(ctx,x,1080-R.uniform(0,30),s,t,R.uniform(0,6),R.choice(COLS))
    ctx.restore(); vignette(ctx,0.4)
@shot('stats')
def _(ctx,t,lt,D):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#20184a'),(1,'#0a0820')])); ctx.paint()
    k=ease(clamp(lt/(D*0.7)))
    T(ctx,"A DAY IN TOWN",960,140,64,'#ffffff',HF)
    rows=[("SCREEN TIME",0.9,0.12,'#4ad8ff'),("OUTSIDE",0.15,0.7,'#8aff7a'),("TALKING",0.25,0.8,'#ff7ab4'),("READING",0.1,0.55,'#ffd04a')]
    for i,(lab,a,b,col) in enumerate(rows):
        y=300+i*170; T(ctx,lab,420,y+48,40,'#ffffff',HF,align='right') if False else T(ctx,lab,330,y+52,42,'#ffffff',HF)
        rrect(ctx,600,y,1100,70,35); setc(ctx,'#ffffff',0.1); ctx.fill()
        v=lerp(a,b,k); rrect(ctx,600,y,1100*v,70,35); setc(ctx,col); ctx.fill()
        ctx.move_to(600+1100*a,y-12); ctx.line_to(600+1100*a,y+82); setc(ctx,'#ffffff',0.5); ctx.set_line_width(4); ctx.stroke()
    T(ctx,"DAY 1",760,1000,40,(1,1,1,0.5),HF); T(ctx,"DAY 10",1500,1000,40,'#ffffff',HF)
    ctx.move_to(860,985); ctx.line_to(1380,985); setc(ctx,'#ffffff',0.5); ctx.set_line_width(4); ctx.stroke()
    ctx.move_to(1380,970); ctx.line_to(1400,985); ctx.line_to(1380,1000); ctx.stroke()
    vignette(ctx,0.4)
@shot('parks')
def _(ctx,t,lt,D):
    off=lt*60
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.05),(1000,580,1.15)); bg(ctx,'park_day')
    # bikes, kids, board game blanket
    R=random.Random(8)
    for i in range(3):
        x=(300+i*500+lt*160)%2200-150; bike(ctx,x,880+i*40,0.45,col=['#ff7ab4','#2a8ad8','#ffb020'][i],wheel=lt*8)
        sil(ctx,x-10,830+i*40,0.45,COLS[i])
    rrect(ctx,700,930,420,120,10); setc(ctx,'#e85a6a'); ctx.fill()
    for r in range(3):
        for c in range(5): ctx.rectangle(720+c*80,945+r*35,40,30); setc(ctx,'#ffffff',0.7); ctx.fill()
    for (x,col) in ((660,COLS[0]),(1160,COLS[2])): sil(ctx,x,1080,0.8,col)
    # kite
    kx=1500+math.sin(t)*40; ky=250+math.cos(t*1.3)*30
    ctx.move_to(kx,ky-60); ctx.line_to(kx+45,ky); ctx.line_to(kx,ky+70); ctx.line_to(kx-45,ky); ctx.close_path(); setc(ctx,'#ff4f8a'); ctx.fill()
    ctx.move_to(kx,ky+70); ctx.curve_to(kx+60,ky+300,kx-80,ky+500,1650,900); setc(ctx,'#ffffff',0.7); ctx.set_line_width(2); ctx.stroke()
    sil(ctx,1650,1000,0.75,COLS[3],arm=(40,-180))
    ctx.restore(); vignette(ctx,0.35)
@shot('sleep')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,500,1.12))
    ctx.set_source(lingrad(0,0,0,H,[(0,'#060a24'),(1,'#1a1648')])); ctx.paint(); stars(ctx,t,220,seed=4)
    ctx.arc(1600,180,70,0,6.28); setc(ctx,'#fff6d8'); ctx.fill()
    R=random.Random(4)
    for i in range(8):
        x=i*250-40; h=R.uniform(380,640); w=220
        ctx.rectangle(x,H-h,w,h); setc(ctx,'#1e1a3e'); ctx.fill()
        for wx in range(int(x+25),int(x+w-40),62):
            for wy in range(int(H-h+40),H-40,80):
                on=R.random()<0.6; off_at=R.uniform(0.05,0.7)
                if on and u<off_at: rrect(ctx,wx,wy,36,46,3); setc(ctx,'#7ac8ff'); ctx.fill()
                else: rrect(ctx,wx,wy,36,46,3); setc(ctx,'#2a2650'); ctx.fill()
    ctx.restore()
    for i in range(3):
        a=clamp((u-0.5-i*0.1)*3)
        T(ctx,"z",1200+i*60,700-i*70-lt*10,50+i*20,(1,1,1,0.7*a),HF)
    vignette(ctx,0.45)
@shot('dark_city')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.15),(960,540,1.0)); bg(ctx,'street_night'); overlay_tint(ctx,(0.05,0.05,0.15),0.45); ctx.restore()
    vignette(ctx,0.6)
@shot('dark_side')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.36:
        ctx.save(); camlerp(ctx,lt,D*0.36,(960,560,1.0),(960,580,1.1)); bg(ctx,'hospital')
        R=random.Random(3)
        for i in range(5):
            x=500+i*230
            for j in range(int(4+R.random()*6)): rrect(ctx,x-90+R.uniform(-6,6),900-j*22,180,22,3); fill_stroke(ctx,'#fffaf0',3,'#a8a090')
        sil(ctx,1500,1080,0.9,'#6a8aa8')
        ctx.restore()
    elif u<0.66:
        ctx.set_source(lingrad(0,0,0,H,[(0,'#3a4a7a'),(1,'#8a9ac8')])); ctx.paint()
        rrect(ctx,360,200,1200,520,20); fill_stroke(ctx,'#141826',8,'#3a3a48')
        R=random.Random(2)
        for i in range(8):
            y=250+i*56; T(ctx,["LONDON","TOKYO","PARIS","NEW YORK","DUBAI","ROME","SEOUL","SYDNEY"][i],520,y+38,34,'#ffd04a',BF,align='left')
            T(ctx,"DELAYED" if (i+int(t*2))%3 else "CANCELLED",1180,y+38,34,'#ff4a5a',BF,align='left')
        sil(ctx,700,1080,1.0,COLS[0]); sil(ctx,1250,1080,1.0,COLS[2])
    else:
        ctx.save(); cam(ctx,960,540,1.0); bg(ctx,'cafe'); overlay_tint(ctx,(0.1,0.1,0.2),0.5); ctx.restore()
        rrect(ctx,760,380,400,160,16); fill_stroke(ctx,'#ffffff',6,'#3a3a4a'); T(ctx,"CLOSED",960,490,72,'#c8303a',HF)
    vignette(ctx,0.5)
@shot('letters_world')
def _(ctx,t,lt,D):
    ctx.set_source_rgb(0.01,0.01,0.04); ctx.paint(); R=random.Random(7)
    for i in range(260): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.5,2),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,1)); ctx.fill()
    earth(ctx,t,960,560,420,links=0.0)
    for i in range(5):
        a=-2.5+i*0.9; k=((lt*0.12+i*0.2)%1)
        x0,y0=960+math.cos(a)*420,560+math.sin(a)*420; x1,y1=960+math.cos(a+2.2)*420,560+math.sin(a+2.2)*420
        mx,my=960+math.cos(a+1.1)*700,560+math.sin(a+1.1)*700
        x=(1-k)**2*x0+2*(1-k)*k*mx+k*k*x1; y=(1-k)**2*y0+2*(1-k)*k*my+k*k*y1
        ctx.move_to(x0,y0); ctx.curve_to(mx,my,mx,my,x1,y1); setc(ctx,(1,1,1,0.15)); ctx.set_line_width(2); ctx.set_dash([10,14]); ctx.stroke(); ctx.set_dash([])
        envelope(ctx,x,y,0.13,rot=0.2,foxmark=False)
    vignette(ctx,0.45)
@shot('earth_dark')
def _(ctx,t,lt,D):
    ctx.set_source_rgb(0.01,0.01,0.04); ctx.paint(); R=random.Random(7)
    for i in range(300): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.5,2),0,6.28); setc(ctx,'#ffffff',R.uniform(0.3,1)); ctx.fill()
    earth(ctx,t,960,560,lerp(420,480,lt/D),links=0.08*(1+math.sin(t*3)))
    vignette(ctx,0.5)
def bye(ctx,t,ekw,nkw):
    bg(ctx,'square'); overlay_tint(ctx,(0.8,0.4,0.3),0.25); board(ctx,760,880,1.0,t)
    A(ctx,'noah',1150,1060,1.0,t,**nkw); A(ctx,'emma',1450,1060,0.96,t,**ekw)
S['bye_emma']=lambda ctx,t,lt,D: (ctx.save(),cam(ctx,1450,620,lerp(2.2,2.5,lt/D)),bye(ctx,t,dict(face=-0.4,look=(-1,0),pose='clasp',expr='happy',blush=0.2),dict(face=0.4,pose='down',mouth=0)),ctx.restore(),warm(ctx,0.1),vignette(ctx,0.5))
S['bye_noah']=lambda ctx,t,lt,D: (ctx.save(),cam(ctx,1150,620,lerp(2.3,2.5,lt/D)),bye(ctx,t,dict(face=-0.4,pose='clasp',expr='happy',mouth=0),dict(face=0.4,look=(1,0),pose='down',expr='smirk')),ctx.restore(),warm(ctx,0.1),vignette(ctx,0.5))
@shot('lights_on')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,700,1.1),(960,620,1.0)); obs30(ctx,t,dict(face=-0.2,look=(0,1),pose='hold',expr='wide',mouth=0,hand_obj=phone_in if u>0.45 else phone_dark),dict(face=0.2,look=(0,1),pose='hold',expr='wide',mouth=0,hand_obj=phone_in if u>0.45 else phone_dark),lights=ease(clamp((u-0.35)/0.5)))
    ctx.restore()
    rrect(ctx,1560,60,300,100,20); setc(ctx,(0,0,0,0.45)); ctx.fill(); T(ctx,"21:47",1710,132,64,'#ffe8a0',HF)
    if 0.35<u<0.42: overlay_tint(ctx,(0.8,0.95,1),0.35)
    vignette(ctx,0.45)
@shot('notif')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a2a5a'),(1,'#06061a')])); ctx.paint()
    v=1.0 if lt<D*0.8 else 0
    ctx.save(); ctx.translate(math.sin(t*90)*8*v,0)
    phone_frame(ctx,960,560,1.0); ctx.set_source(lingrad(0,-445,0,445,[(0,'#3a4a9a'),(1,'#a05aa0')])); ctx.fill()
    T(ctx,"21:47",0,-300,110,'#ffffff',HF)
    n=min(99999,int(99999*ease(clamp(lt/(D*0.7))))); 
    rrect(ctx,-200,-230,400,70,35); setc(ctx,'#ff3a4a'); ctx.fill(); T(ctx,f"{n:,} new messages",0,-182,30,'#ffffff',HF)
    k=clamp(lt/(D*0.75))
    for i in range(int(9*k)):
        yy=-120+i*62; rrect(ctx,-225,yy,450,52,16); setc(ctx,(1,1,1,0.88)); ctx.fill()
        ctx.arc(-195,yy+26,14,0,6.28); setc(ctx,['#ff4f8a','#4ad8ff','#ffd04a','#8aff7a'][i%4]); ctx.fill()
        rrect(ctx,-168,yy+14,R_w(i),11,5); setc(ctx,'#2a2a3a',0.7); ctx.fill(); rrect(ctx,-168,yy+32,R_w(i+3)*0.7,9,4); setc(ctx,'#2a2a3a',0.35); ctx.fill()
    ctx.restore(); ctx.restore()
    vignette(ctx,0.5)
@shot('phones_off')
def _(ctx,t,lt,D):
    u=lt/D
    e_on=u<0.4; n_on=u<0.62
    ctx.save(); camlerp(ctx,lt,D,(1010,700,1.7),(960,560,1.0))
    obs30(ctx,t,dict(face=-0.3,look=(-0.5,0.3) if u>0.45 else (0,1),pose='hold',expr='happy' if u>0.4 else 'normal',mouth=0,hand_obj=phone_in if e_on else phone_dark),
          dict(face=0.3,look=(0.6,0) if u>0.65 else (0,1),pose='hold',expr='happy' if u>0.62 else 'half',mouth=0,hand_obj=phone_in if n_on else phone_dark),ex=1100,nx=920,lights=1.0-0.4*u)
    ctx.restore(); vignette(ctx,0.45)
@shot('recap_title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a2a6a'),(1,'#0a0620')])); ctx.paint()
    k=ease_out(clamp(lt/0.5))
    T(ctx,"DAY 1",560,560,lerp(60,120,k),(1,1,1,k),HF); T(ctx,"DAY 30",1360,560,lerp(60,120,k),(1,0.48,0.7,k),HF)
    ctx.move_to(800,520); ctx.line_to(1090,520); setc(ctx,(1,1,1,k)); ctx.set_line_width(8); ctx.stroke()
    ctx.move_to(1060,490); ctx.line_to(1100,520); ctx.line_to(1060,550); ctx.stroke()
    vignette(ctx,0.5)
def split(ctx,t,lt,D,left,right):
    k=ease_out(clamp(lt/0.6))
    for side,fn in ((0,left),(1,right)):
        ctx.save(); ctx.rectangle(side*960,0,960,H); ctx.clip()
        ctx.translate(side*960+480,540); z=1.0+0.05*lt/D; ctx.scale(z,z); ctx.translate(-960,-540)
        fn(ctx,t); ctx.restore()
    ctx.rectangle(952,0,16,H*k); setc(ctx,'#ffffff'); ctx.fill()
    for side,lab,col in ((0,"DAY 1",'#3a3a5a'),(1,"DAY 30",'#ff4f8a')):
        x=side*960+480; rrect(ctx,x-130,40,260,84,42); setc(ctx,col); ctx.fill(); T(ctx,lab,x,100,48,'#ffffff',HF)
    vignette(ctx,0.35)
def st_before(ctx,t):
    bg(ctx,'street'); overlay_tint(ctx,(0.2,0.2,0.3),0.3)
    R=random.Random(4)
    for i in range(7): sil(ctx,150+i*260+R.uniform(-30,30),1080,1.0,R.choice(COLS),head_down=True,phone=True)
def st_after(ctx,t):
    bg(ctx,'street'); warm(ctx,0.08)
    R=random.Random(5)
    for i in range(3):
        x=250+i*600; sil(ctx,x,1080,1.0,COLS[i],arm=(90,-90)); sil(ctx,x+180,1080,1.0,COLS[i+1],arm=(-90,-90))
        hearts(ctx,t,x+90,700,60,2,col='#ffd0e0')
    bike(ctx,(lt_g[0]*200)%2200-100,920,0.5,col='#ff7ab4',wheel=t*6)
lt_g=[0]
def lib_before(ctx,t):
    bg(ctx,'library'); overlay_tint(ctx,(0.2,0.2,0.3),0.35); sil(ctx,1500,1080,0.9,COLS[1])
def lib_after(ctx,t): S['library_full'](ctx,t,1.0,10.0)
def nb_before(ctx,t):
    bg(ctx,'street'); overlay_tint(ctx,(0.2,0.2,0.3),0.3)
    sil(ctx,500,1080,1.0,COLS[0],head_down=True,phone=True); sil(ctx,1400,1080,1.0,COLS[2],head_down=True,phone=True)
def nb_after(ctx,t):
    bg(ctx,'street'); warm(ctx,0.08)
    A(ctx,'mom',760,1060,0.95,t,face=0.5,look=(1,0),pose='wave',expr='happy',mouth=0.3*abs(math.sin(t*8)))
    A(ctx,'reporter',1160,1060,0.95,t,face=-0.5,look=(-1,0),pose='reach',expr='happy',mouth=0.3*abs(math.sin(t*7+1)))
    A(ctx,'granny',1500,1060,0.9,t,face=-0.5,look=(-1,0),pose='wave',expr='happy',mouth=0)
def nt_before(ctx,t):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#10142a'),(1,'#1a1a3a')])); ctx.paint()
    R=random.Random(4)
    for i in range(8):
        x=i*250-40; h=R.uniform(380,640)
        ctx.rectangle(x,H-h,220,h); setc(ctx,'#1e1a3e'); ctx.fill()
        for wx in range(int(x+25),int(x+180),62):
            for wy in range(int(H-h+40),H-40,80):
                rrect(ctx,wx,wy,36,46,3); setc(ctx,'#7ac8ff' if R.random()<0.85 else '#2a2650'); ctx.fill()
                ctx.set_source(radgrad(wx+18,wy+23,2,40,[(0,(0.5,0.8,1,0.3)),(1,(0.5,0.8,1,0))])); ctx.arc(wx+18,wy+23,40,0,6.28); ctx.fill()
def nt_after(ctx,t):
    bg(ctx,'rooftop'); overlay_tint(ctx,(0.02,0.02,0.15),0.2); stars(ctx,t,260,seed=7)
    A(ctx,'noah',820,1000,0.9,t,sit=True,face=-0.2,look=(-0.2,-1),pose='down',expr='happy',mouth=0)
    A(ctx,'emma',1080,1000,0.88,t,sit=True,face=0.2,look=(0.2,-1),pose='clasp',expr='happy',mouth=0)
def mk(l,r):
    def f(ctx,t,lt,D): lt_g[0]=lt; split(ctx,t,lt,D,l,r)
    return f
S['split_street']=mk(st_before,st_after); S['split_library']=mk(lib_before,lib_after)
S['split_neighbors']=mk(nb_before,nb_after); S['split_night']=mk(nt_before,nt_after)
@shot('final_sky')
def _(ctx,t,lt,D):
    ctx.set_source_rgb(0.01,0.01,0.04); ctx.paint(); R=random.Random(7)
    for i in range(300): ctx.arc(R.uniform(0,W),R.uniform(0,H),R.uniform(0.5,2),0,6.28); setc(ctx,'#ffffff',0.4+0.4*math.sin(t*2+i)); ctx.fill()
    z=lerp(0.85,1.0,ease(lt/D)); earth(ctx,t,960,1250,900*z,links=ease(clamp(lt/(D*0.8)))*0.6)
    vignette(ctx,0.45)
