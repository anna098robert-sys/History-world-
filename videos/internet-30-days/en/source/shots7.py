import cairo, math, random
from shots6 import *
import shots6, bgs7
S=shots6.S
def shot(name):
    def d(f): S[name]=f; return f
    return d

# ================= props =================
def scribble_lines(ctx,x,y,w,n,R,col=(0.2,0.2,0.4),a=0.8,gap=34,k=1.0):
    setc(ctx,(*col,a)); ctx.set_line_width(3)
    for i in range(int(n*k)):
        yy=y+i*gap; ww=w*R.uniform(0.55,1.0); ctx.move_to(x,yy)
        for j in range(int(ww/8)): ctx.line_to(x+j*8,yy+math.sin(j*1.7+i)*4+R.uniform(-2,2))
        ctx.stroke()
def mini_head(ctx,key,x,y,s,t,expr='happy',sketch=False,face=0):
    if sketch: ctx.push_group()
    head(ctx,key,x,y,s,t,face=face,expr=expr,mouth=0)
    if sketch: ctx.pop_group_to_source(); ctx.paint_with_alpha(0.72)
def graph(ctx,x,y,w,h,R,col='#c8203a'):
    setc(ctx,'#3a3a5a'); ctx.set_line_width(3); ctx.move_to(x,y); ctx.line_to(x,y+h); ctx.line_to(x+w,y+h); ctx.stroke()
    pts=[(x+i*w/8,y+h-h*R.uniform(0.2,0.9)) for i in range(9)]
    ctx.move_to(*pts[0])
    for p in pts[1:]: ctx.line_to(*p)
    setc(ctx,col); ctx.set_line_width(4); ctx.stroke()
    for p in pts: heart(ctx,p[0],p[1],10); setc(ctx,col); ctx.fill()
def notebook(ctx,x,y,s,t,mode='photo',k=1.0,glow=0.0,page_seed=1):
    """open notebook; modes: photo, graphs, equation, sketch"""
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    if glow>0: ctx.set_source(radgrad(0,0,50,700,[(0,(1,0.95,0.7,0.5*glow)),(1,(1,0.95,0.7,0))])); ctx.arc(0,0,700,0,6.28); ctx.fill()
    rrect(ctx,-520,-340,1040,680,18); setc(ctx,'#2a2a4a' if mode!='sketch' else '#c85a8a'); ctx.fill()
    for side in (-1,1):
        ctx.save(); ctx.scale(side,1); rrect(ctx,8,-320,490,640,10); setc(ctx,'#fffaf0'); ctx.fill()
        for yy in range(-260,300,40): ctx.move_to(30,yy); ctx.line_to(480,yy); setc(ctx,'#bcd0e8',0.6); ctx.set_line_width(2); ctx.stroke()
        ctx.restore()
    ctx.rectangle(-6,-330,12,660); setc(ctx,'#1a1a2a',0.4); ctx.fill()
    R=random.Random(page_seed)
    if mode=='photo':
        ctx.save(); ctx.translate(-255,-60); ctx.rotate(-0.05); rrect(ctx,-150,-180,300,330,6); fill_stroke(ctx,'#ffffff',4,'#c8c8d0')
        ctx.rectangle(-130,-160,260,240); setc(ctx,'#ffd0e4'); ctx.fill(); ctx.rectangle(-130,-160,260,240); ctx.clip()
        mini_head(ctx,'emma',0,10,0.55,t,expr='happy'); ctx.restore()
        ctx.rectangle(-330,-280,160,30); setc(ctx,'#e8d070',0.7); ctx.fill()
        scribble_lines(ctx,-420,190,330,2,R,k=k)
        scribble_lines(ctx,40,-240,420,6,R,k=k); graph(ctx,60,40,380,200,R)
    elif mode=='graphs':
        graph(ctx,-460,-260,400,200,R); graph(ctx,-460,40,400,200,R,col='#3a6ad8')
        ctx.save(); ctx.translate(250,-150); mini_head(ctx,'emma',0,0,0.32,t,expr='happy'); ctx.restore()
        scribble_lines(ctx,60,-20,420,7,R,k=k)
    elif mode=='equation':
        for i in range(int(9*k)):
            yy=-270+i*52; scribble_lines(ctx,-470,yy,620,1,R,col=(0.25,0.25,0.45))
            ctx.move_to(-480,yy-6); ctx.line_to(-40,yy+2); setc(ctx,'#c8203a',0.8); ctx.set_line_width(4); ctx.stroke()
        for i in range(int(6*k)):
            yy=-270+i*52; scribble_lines(ctx,50,yy,420,1,R,col=(0.25,0.25,0.45))
            ctx.move_to(40,yy-6); ctx.line_to(480,yy+2); setc(ctx,'#c8203a',0.8); ctx.set_line_width(4); ctx.stroke()
        if k>=1:
            ctx.arc(260,180,95,0,6.28); setc(ctx,'#ff4f8a'); ctx.set_line_width(6); ctx.stroke()
            heart(ctx,260,180,46); setc(ctx,'#ff4f8a'); ctx.fill()
    elif mode=='sketch':
        spots=[(-380,-200),(-150,-200),(-380,60),(-150,60),(130,-200),(360,-200),(130,60),(360,60)]
        exprs=['normal','happy','half','happy','smirk','normal','happy','half']
        for i,(sx,sy) in enumerate(spots[:int(8*k)]):
            ctx.save(); ctx.translate(sx,sy); ctx.rotate(R.uniform(-0.08,0.08)); mini_head(ctx,'noah',0,0,0.55,t,expr=exprs[i],sketch=True); ctx.restore()
            if i==7: ctx.arc(sx+20,sy+30,8,0,6.28); setc(ctx,'#1a1a3a',0.8); ctx.fill()  # ink smudge
        for i in range(10): heart(ctx,R.uniform(-480,480),R.uniform(-300,300),14); setc(ctx,'#ff6aa8',0.7); ctx.fill()
    ctx.restore()
def closed_notebook(ctx,x,y,s,rot=0,glow=0,col='#2a2a4a'):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    if glow>0: ctx.set_source(radgrad(0,0,20,400,[(0,(1,0.95,0.7,0.5*glow)),(1,(1,0.95,0.7,0))])); ctx.arc(0,0,400,0,6.28); ctx.fill()
    rrect(ctx,-150,-200,300,400,14); fill_stroke(ctx,col,6,'#0a0a1a'); ctx.rectangle(-130,-200,14,400); setc(ctx,'#c8a050'); ctx.fill()
    ctx.restore()
def rain(ctx,t,n=160,a=0.5,seed=3):
    R=random.Random(seed); setc(ctx,(0.75,0.85,1,a)); ctx.set_line_width(2)
    for i in range(n):
        x=R.uniform(0,W+200); sp=R.uniform(900,1400); y=(t*sp+R.uniform(0,H))%(H+100)-50
        ctx.move_to(x-y*0.15,y); ctx.line_to(x-y*0.15-8,y+40);
    ctx.stroke()
def umbrella(open_k):
    def f(c,hl,hr):
        if not hr: return
        x,y=hr; c.move_to(x,y); c.line_to(x,y-200); setc(c,'#2a2a3a'); c.set_line_width(6); c.stroke()
        w=lerp(30,260,open_k); c.move_to(x-w,y-200+40*(1-open_k)); c.curve_to(x-w*0.6,y-200-110*open_k,x+w*0.6,y-200-110*open_k,x+w,y-200+40*(1-open_k)); c.close_path()
        setc(c,'#2141c4'); c.fill_preserve(); setc(c,'#14287f'); c.set_line_width(4); c.stroke()
    return f
def cup(c,hl,hr):
    if hr: rrect(c,hr[0]-26,hr[1]-60,52,64,8); fill_stroke(c,'#ffffff',4,'#8a6a5a'); ellipse(c,hr[0],hr[1]-58,22,6); setc(c,'#8a4a2a'); c.fill()
def slide(ctx,x,y,w,h,idx,lt):
    rrect(ctx,x,y,w,h,8); fill_stroke(ctx,'#ffffff',6,'#3a3a5a')
    R=random.Random(idx)
    if idx%3==0:
        cx,cy,r=x+w*0.35,y+h*0.52,h*0.32; a0=-1.57
        for j,(fr,col) in enumerate(((0.947,'#ff4f8a'),(0.053,'#c8c8d8'))):
            a1=a0+fr*6.283*min(1,lt*1.5+0.01); ctx.move_to(cx,cy); ctx.arc(cx,cy,r,a0,a1); ctx.close_path(); setc(ctx,col); ctx.fill(); a0=a1
        heart(ctx,x+w*0.75,y+h*0.5,h*0.16); setc(ctx,'#ff4f8a'); ctx.fill()
    elif idx%3==1:
        for j in range(5):
            bh=h*0.6*R.uniform(0.3,1)*min(1,lt*2); ctx.rectangle(x+w*0.12+j*w*0.15,y+h*0.85-bh,w*0.1,bh); setc(ctx,['#ff4f8a','#4ad8ff','#ffd04a','#8aff7a','#b06aff'][j]); ctx.fill()
    else:
        graph(ctx,x+w*0.1,y+h*0.15,w*0.8,h*0.65,R)
def stars(ctx,t,n=120,seed=2):
    R=random.Random(seed)
    for i in range(n): ctx.arc(R.uniform(0,W),R.uniform(0,700),R.uniform(0.8,2.6),0,6.28); setc(ctx,'#ffffff',0.4+0.4*math.sin(t*2+i)); ctx.fill()
HEART_PTS=[(960+300*16*math.sin(a)**3/16, 380-300*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/16) for a in [i*6.283/14 for i in range(14)]]
def constellation(ctx,k,col=(0.7,0.9,1)):
    n=int(len(HEART_PTS)*k)
    if n<1: return
    ctx.move_to(*HEART_PTS[0])
    for p in HEART_PTS[1:n+1 if n<len(HEART_PTS) else n]: ctx.line_to(*p)
    if k>=1: ctx.close_path()
    setc(ctx,(*col,0.6)); ctx.set_line_width(3); ctx.stroke()
    for p in HEART_PTS[:max(1,n)]:
        ctx.set_source(radgrad(p[0],p[1],1,22,[(0,(*col,0.9)),(1,(*col,0))])); ctx.arc(p[0],p[1],22,0,6.28); ctx.fill()
        ctx.arc(p[0],p[1],4,0,6.28); setc(ctx,'#ffffff'); ctx.fill()
def warm(ctx,k=0.12): overlay_tint(ctx,(1,0.6,0.3),k)

# ================= COLD OPEN =================
@shot('open_room')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,600,1.15)); bg(ctx,'genius_room'); night(ctx,0.35)
    A(ctx,'noah',820,1030,0.9,t,sit=True,face=0.2,pose='down',expr='half',blink=0,mouth=0)
    ctx.restore()
    ctx.set_source(radgrad(1300,540,20,600,[(0,(0.5,0.7,1,0.25)),(1,(0.5,0.7,1,0))])); ctx.paint(); vignette(ctx,0.6)
    if lt<0.6: overlay_tint(ctx,(0,0,0),1-lt/0.6)
@shot('open_notebook')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.4),(1100,520,1.9)); bg(ctx,'genius_room'); night(ctx,0.35)
    A(ctx,'emma',1100,1060,1.0,t,face=0,look=(0,0.7),pose='hold',expr='worried',mouth=0,hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+40,0.26,glow=0.6) if hl and hr else None)
    ctx.restore(); vignette(ctx,0.6)
@shot('open_page')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a2238'),(1,'#06040c')])); ctx.paint()
    z=lerp(0.9,1.05,ease(lt/D)); notebook(ctx,960,560,z,t,'photo',k=1,glow=0.6)
    if lt>D*0.7:
        k=ease_out(clamp((lt-D*0.7)/0.4)); ctx.save(); ctx.translate(705,410); ctx.scale(lerp(1,1.6,k),lerp(1,1.6,k)); ctx.restore()
    vignette(ctx,0.6)
@shot('open_emma')
def _(ctx,t,lt,D):
    z=lerp(2.0,2.6,ease_out(clamp(lt/0.5)))
    ctx.save(); cam(ctx,960,620,z); bg(ctx,'genius_room'); night(ctx,0.4)
    A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0.2,0.3),pose='clasp',expr='sad',sweat=False)
    ctx.restore(); vignette(ctx,0.7)
    # tear
    k=clamp((lt-D*0.4)/(D*0.5)); ctx.arc(1010,520+k*90,8,0,6.28); setc(ctx,(0.6,0.85,1,0.9*(k>0))); ctx.fill()
@shot('title')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.05),(960,500,1.15)); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.05,0.05,0.25),0.55)
    stars(ctx,t); constellation(ctx,ease(clamp(lt/(D*0.7))))
    A(ctx,'noah',900,900,0.5,t,sit=True,face=0.3,look=(0.3,-1),pose='down',expr='happy',mouth=0)
    A(ctx,'emma',1020,900,0.48,t,sit=True,face=-0.3,look=(-0.3,-1),pose='clasp',expr='happy',mouth=0)
    ctx.restore(); vignette(ctx,0.5)
    if lt<0.5: overlay_tint(ctx,(1,1,1),0.8*(1-lt/0.5))

# ================= HOW IT STARTED =================
def lib_scene(ctx,t,idx,lt,nkw,ekw):
    bg(ctx,'library'); warm(ctx,0.08)
    slide(ctx,620,140,680,400,idx,lt)
    A(ctx,'noah',480,1060,1.0,t,**nkw)
    A(ctx,'emma',1440,1060,0.96,t,**ekw)
@shot('ask_wide')
def _(ctx,t,lt,D):
    idx=int(lt/1.2)
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(960,580,1.1)); lib_scene(ctx,t,idx,lt%1.2,dict(face=0.6,look=(1,0),pose='point',expr='determined',mouth=0),dict(face=-0.5,look=(-1,0),pose='cover',expr='wide',blush=0.6,mouth=0))
    ctx.restore()
    if lt%1.2<0.08: overlay_tint(ctx,(1,1,1),0.3)
@shot('ask_noah')
def _(ctx,t,lt,D):
    u=lt/D
    if 0.35<u<0.62:
        ctx.save(); cam(ctx,960,340,2.1); lib_scene(ctx,t,0,(u-0.35)*3,dict(face=0.4,pose='point',expr='normal'),dict(face=-0.5,pose='clasp',expr='wide',mouth=0)); ctx.restore(); return
    ctx.save(); camlerp(ctx,lt,D,(700,500,1.5),(560,480,2.2)); lib_scene(ctx,t,0,lt,dict(face=0.4,look=(1,0),pose='point',expr='normal'),dict(face=-0.5,look=(-1,0),pose='clasp',expr='wide',blush=0.6,mouth=0))
    ctx.restore()
@shot('ask_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1440,620,2.4); lib_scene(ctx,t,0,1,dict(face=0.4,pose='down',expr='normal'),dict(face=-0.4,look=(-1,0),pose='chin',expr='smirk',blush=0.7))
    ctx.restore()
@shot('ask_noah2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,480,620,lerp(2.4,2.7,lt/D)); lib_scene(ctx,t,0,1,dict(face=0.3,look=(1,0.2),pose='clasp',expr='worried',blush=0.8,sweat=True),dict(face=-0.4,pose='chin',expr='happy',mouth=0))
    ctx.restore()
@shot('ask_yes')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.3),(960,560,1.45)); lib_scene(ctx,t,0,1,dict(face=0.5,look=(1,0),pose='reachup' if u>0.7 else 'clasp',expr='wide' if u<0.7 else 'happy',blush=1.0,mouth=0),dict(face=-0.5,look=(-1,0),pose='clasp',expr='happy',blush=0.8))
    ctx.restore()
    if u>0.7: hearts(ctx,t,480,500,160,7); sparkles(ctx,t,480,520,260,12,color='#ffe8a0')

# ================= DATING A GENIUS =================
@shot('date_hill')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(1000,600,1.25)); bg(ctx,'hill_sunset')
    A(ctx,'noah',900,960,0.72,t,sit=True,face=0.4,look=(1,-0.3),pose='down',expr='normal',mouth=0)
    A(ctx,'emma',1080,960,0.7,t,sit=True,face=-0.3,look=(-0.5,0),pose='chin',expr='happy',blush=0.4,mouth=0)
    ctx.restore(); warm(ctx,0.1)
@shot('date_sun')
def _(ctx,t,lt,D):
    u=lt/D; now=u>0.72
    ctx.save(); cam(ctx,*((760,500,2.2) if not now else (1100,600,1.4))); bg(ctx,'hill_sunset')
    A(ctx,'noah',900,960,0.72*1.4,t,sit=True,face=0.4,look=(1,-0.3),pose='point' if now else 'down',expr='happy' if now else 'determined')
    A(ctx,'emma',1150,960,0.7*1.4,t,sit=True,face=0.3,look=(1,-0.4),pose='cover' if now else 'chin',expr='wide' if now else 'happy',blush=0.6,mouth=0)
    ctx.restore()
    if now:
        k=clamp((u-0.72)/0.1); ctx.set_source(radgrad(1300,560,20,900,[(0,(1,0.85,0.5,0.6*k)),(1,(1,0.6,0.3,0))])); ctx.paint(); sparkles(ctx,t,1300,560,500,20,color='#fff2c8')
    warm(ctx,0.12)
@shot('date_cafe')
def _(ctx,t,lt,D):
    u=lt/D; fixed=u>0.55
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.15),(1000,560,1.3)); bg(ctx,'cafe')
    # espresso machine
    rrect(ctx,1450,560,240,200,14); fill_stroke(ctx,'#c8ccd8',6,'#5a5a6a'); ctx.rectangle(1520,760,100,20); setc(ctx,'#5a5a6a'); ctx.fill()
    if fixed:
        for i in range(3): ctx.arc(1570+i*18,520-((t*60+i*30)%80),14,0,6.28); setc(ctx,'#ffffff',0.5); ctx.fill()
    else:
        if int(t*3)%2: ctx.move_to(1560,540); ctx.line_to(1580,500); ctx.line_to(1570,520); ctx.line_to(1595,480); setc(ctx,'#ffd04a'); ctx.set_line_width(5); ctx.stroke()
    A(ctx,'noah',1300,1060,1.0,t,face=0.6,look=(1,0),pose='reach' if not fixed else 'hips',expr='determined' if not fixed else 'smirk',mouth=0)
    A(ctx,'emma',720,1060,0.96,t,face=0.5,look=(1,0),pose='hold',expr='happy' if fixed else 'wide',blush=0.4,mouth=0,hand_obj=cup)
    ctx.restore(); warm(ctx,0.08)
    if 0.55<u<0.6: flash(ctx,lt,D*0.55,0.15,(1,1,0.8))
@shot('date_homework')
def _(ctx,t,lt,D):
    sp_e=SP('emma',t); sp_n=SP('noah',t)
    c=(1180,600,2.2) if sp_e else ((740,600,2.2) if sp_n else (960,600,1.3))
    ctx.save(); cam(ctx,*c); bg(ctx,'library'); warm(ctx,0.08)
    A(ctx,'noah',740,1080,1.0,t,sit=True,face=0.4,look=(1,0.3),pose='write' if not (sp_e or sp_n) else 'shrug',expr='normal' if not sp_n else 'smirk')
    A(ctx,'emma',1180,1080,0.96,t,sit=True,face=-0.4,look=(-1,0.3),pose='hips' if sp_e else 'hold',expr='angry' if sp_e else 'wide',blush=0.5 if sp_e else 0)
    ctx.rectangle(400,880,1120,34); fill_stroke(ctx,'#a87040',4)
    R=random.Random(4); rrect(ctx,640,800,220,80,6); setc(ctx,'#fffaf0'); ctx.fill(); scribble_lines(ctx,655,820,190,2,R,gap=24,k=min(1,lt*3))
    rrect(ctx,1100,820,180,60,6); setc(ctx,'#3a6ad8'); ctx.fill()
    ctx.restore()
    if not (sp_e or sp_n): speed_lines(ctx,740,700,t,30,'#ffffff',0.25,rin=200)
@shot('date_rain')
def _(ctx,t,lt,D):
    u=lt/D; ok=clamp((u-0.35)/0.15)
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.2),(960,520,1.45)); bg(ctx,'street'); overlay_tint(ctx,(0.2,0.25,0.4),0.4)
    A(ctx,'emma',1080,1060,0.96,t,face=-0.4,look=(-1,-0.5),pose='clasp',expr='surprised' if ok>0 else 'normal',blush=0.4,mouth=0)
    A(ctx,'noah',840,1060,1.0,t,face=0.4,look=(1,0),pose='reachup',expr='smirk',mouth=0,hand_obj=umbrella(ok))
    ctx.restore()
    if u>0.3: rain(ctx,t,int(200*clamp((u-0.3)/0.1)),0.55)

# ================= DOUBT =================
@shot('doubt_wide')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,*((900,540,1.2) if u<0.5 else (1180,500,2.0))); bg(ctx,'rooftop')
    A(ctx,'noah',780,1060,0.9,t,face=0.3,look=(0,-1),pose='point',expr='happy',mouth=0)
    A(ctx,'emma',1180,1060,0.86,t,face=-0.3,look=(-0.5,0.4),pose='clasp',expr='sad' if u>0.5 else 'normal',mouth=0)
    ctx.restore()
    if u<0.5:   # galaxy diagram floating over Noah
        hologram(ctx,t,700,300,0.5,k=0.7)
    else:
        for i in range(4): ctx.save(); ctx.translate(1200+i*40,340-((t*40+i*30)%120)); text(ctx,"",0,0,10); ctx.arc(0,0,10,0,6.28); setc(ctx,'#ff9ad0',0.6); ctx.fill(); ctx.restore()
@shot('doubt_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1180,620,2.5); bg(ctx,'rooftop')
    A(ctx,'emma',1180,1060,1.0,t,face=-0.3,look=(-1,0.2),pose='clasp',expr='sad'); ctx.restore()
@shot('doubt_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,780,620,lerp(2.4,2.7,lt/D)); bg(ctx,'rooftop')
    A(ctx,'noah',780,1060,1.0,t,face=0.3,look=(1,0),pose='clasp',expr='happy' if lt>D*0.4 else 'surprised',blush=0.6); ctx.restore()
    if lt>D*0.5: sparkles(ctx,t,800,400,260,8,color='#ffe8a0',alpha=0.8)

# ================= THE CHANGE =================
@shot('change_night')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(700,420,1.5)); bg(ctx,'genius_room'); night(ctx,0.3)
    A(ctx,'noah',820,1030,0.9,t,sit=True,face=0.4,look=(1,-0.4),pose='write',expr='determined',mouth=0)
    ctx.restore()
    ctx.set_source(radgrad(1300,540,20,600,[(0,(0.5,0.7,1,0.25)),(1,(0.5,0.7,1,0))])); ctx.paint()
    if u>0.5: sparkles(ctx,t,700,300,400,10,color='#9ae8ff',alpha=0.6)
    vignette(ctx,0.6)
@shot('change_hall')
def _(ctx,t,lt,D):
    sp=SP('emma',t)
    ctx.save(); cam(ctx,*((1160,520,2.0) if sp else (960,580,1.3))); bg(ctx,'hallway'); overlay_tint(ctx,(0.2,0.2,0.4),0.15)
    A(ctx,'noah',760,1060,1.0,t,face=0.5,look=(1,0),pose='down',expr='half',mouth=0)
    A(ctx,'emma',1160,1060,0.96,t,face=-0.5,look=(-1,0),pose='clasp',expr='worried')
    ctx.restore()
@shot('change_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,2.5); bg(ctx,'hallway'); overlay_tint(ctx,(0.2,0.2,0.4),0.2)
    A(ctx,'noah',760,1060,1.0,t,face=0.2,look=(0.6,0.3),pose='down',expr='half'); ctx.restore(); vignette(ctx,0.4)
@shot('change_emma')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,560,1.3),(1160,500,2.0)); bg(ctx,'hallway'); overlay_tint(ctx,(0.2,0.2,0.4),0.2)
    A(ctx,'noah',lerp(760,200,lt/D),1060,1.0,t,face=-0.6,walk=lt,pose='down',expr='half',mouth=0)
    A(ctx,'emma',1160,1060,0.96,t,face=-0.5,look=(-1,0),pose='clasp',expr='sad',mouth=0)
    ctx.restore(); vignette(ctx,0.4)

# ================= DISCOVERY =================
@shot('disc_door')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(800,600,1.5)); bg(ctx,'genius_room'); night(ctx,0.35)
    A(ctx,'noah',820,1030,0.9,t,sit=True,face=0.2,pose='down',expr='half',blink=0,mouth=0)
    closed_notebook(ctx,700,690,0.25,rot=1.4,glow=0.5*u)
    A(ctx,'emma',lerp(1700,1150,clamp(u*1.5)),1060,0.96,t,face=-0.6,walk=lt if u<0.66 else None,pose='hold' if u>0.66 else 'down',expr='happy' if u<0.6 else 'surprised',mouth=0)
    ctx.restore(); vignette(ctx,0.5)
@shot('disc_pages')
def _(ctx,t,lt,D):
    u=lt/D; pg=min(2,int(u*3)); modes=['graphs','photo','graphs']
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a2238'),(1,'#06040c')])); ctx.paint()
    sl=(u*3)%1
    notebook(ctx,960+(1-ease_out(clamp(sl*4)))*200,560,1.0,t,modes[pg],page_seed=pg+3,glow=0.4)
    vignette(ctx,0.6)
@shot('disc_close')
def _(ctx,t,lt,D):
    z=lerp(1.6,2.6,ease_out(clamp(lt/0.6)))
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#2a2238'),(1,'#06040c')])); ctx.paint()
    ctx.save(); ctx.translate(960,540); ctx.scale(z,z); ctx.translate(-705,-500); notebook(ctx,960,560,1.0,t,'photo',glow=0.3); ctx.restore()
    vignette(ctx,0.7); speed_lines(ctx,960,540,t,30,'#ffffff',0.15)
@shot('disc_wake')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,820,560,2.2); bg(ctx,'genius_room'); night(ctx,0.3)
    A(ctx,'noah',820,1030,0.9,t,sit=True,face=0.5,look=(1,0),pose='reach',expr='wide',sweat=True); ctx.restore(); vignette(ctx,0.5)
@shot('disc_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1150,620,lerp(2.4,2.8,lt/D)); bg(ctx,'genius_room'); night(ctx,0.3)
    A(ctx,'emma',1150,1060,0.96,t,face=-0.4,look=(-1,0),pose='hold',expr='sad',hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+40,0.26) if hl and hr else None)
    ctx.restore(); vignette(ctx,0.6)
    k=clamp((lt-D*0.5)/(D*0.4)); ctx.arc(1170,500+k*90,8,0,6.28); setc(ctx,(0.6,0.85,1,0.9*(k>0))); ctx.fill()
@shot('disc_run')
def _(ctx,t,lt,D):
    off=lt*500
    ctx.save(); cam(ctx,960,600,1.2); bg(ctx,'street_night'); overlay_tint(ctx,(0.1,0.15,0.3),0.35)
    A(ctx,'emma',lerp(500,1500,lt/D),1060,0.9,t,face=0.85,run=lt*4,lean=0.3,pose='down',expr='sad',mouth=0)
    ctx.restore(); rain(ctx,t,220,0.55); vignette(ctx,0.5)
@shot('noah_alone')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.1),(960,600,1.0)); bg(ctx,'street_night'); overlay_tint(ctx,(0.1,0.15,0.3),0.4)
    A(ctx,'noah',960,1060,0.8,t,face=0,look=(0,0.5),pose='down',expr='sad',mouth=0,sweat=True)
    ctx.restore(); rain(ctx,t,220,0.55); vignette(ctx,0.7)

# ================= TRUTH =================
@shot('roof_emma')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.0),(1000,560,1.25)); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.25,0.1,0.35),0.3)
    A(ctx,'emma',1050,960,0.75,t,sit=True,face=0.1,look=(0,0.2),pose='clasp',expr='sad',mouth=0)
    if u>0.7: A(ctx,'noah',lerp(200,500,(u-0.7)/0.3),1000,0.82,t,face=0.6,walk=lt,pose='hold',expr='worried',mouth=0,sweat=True)
    ctx.restore(); warm(ctx,0.08)
@shot('roof_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,700,620,2.2); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.25,0.1,0.35),0.3)
    A(ctx,'noah',700,1060,1.0,t,face=0.5,look=(1,0.2),pose='hold',expr='worried',sweat=True,hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+40,0.26) if hl and hr else None)
    ctx.restore(); warm(ctx,0.08)
@shot('last_page')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a2a40'),(1,'#0a060c')])); ctx.paint()
    notebook(ctx,960,560,lerp(0.95,1.05,lt/D),t,'equation',k=min(0.99,lt/D*1.2),glow=0.4,page_seed=7); vignette(ctx,0.5)
def truth_scene(ctx,t,c,nk,ek):
    ctx.save(); cam(ctx,*c); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.25,0.1,0.35),0.3)
    A(ctx,'noah',820,1060,1.0,t,**nk); A(ctx,'emma',1120,1060,0.96,t,**ek); ctx.restore(); warm(ctx,0.1)
@shot('truth_noah')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(900,540,lerp(1.5,1.8,lt/D)),dict(face=0.5,look=(1,0),pose='shrug' if lt<D*0.45 else 'clasp',expr='normal' if lt<D*0.45 else 'sad',blush=0.4),dict(face=-0.5,look=(-1,0),pose='hold',expr='normal',mouth=0))
@shot('truth_close')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(820,620,lerp(2.5,2.9,lt/D)),dict(face=0.4,look=(1,0.1),pose='clasp',expr='sad',blush=0.6),dict(face=-0.5,pose='hold',expr='wide',mouth=0))
@shot('truth_result')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.55:
        ctx.set_source(radgrad(960,540,50,1100,[(0,'#3a2a40'),(1,'#0a060c')])); ctx.paint()
        z=lerp(1.0,2.2,ease(clamp(u/0.5))); ctx.save(); ctx.translate(960,540); ctx.scale(z,z); ctx.translate(-1220,-740); notebook(ctx,960,560,1.0,t,'equation',k=1,glow=0.5,page_seed=7); ctx.restore()
        sparkles(ctx,t,960,540,260,12,color='#ffb0d0',alpha=0.8)
    else:
        truth_scene(ctx,t,(820,620,2.6),dict(face=0.3,look=(1,0),pose='clasp',expr='happy',blush=0.9),dict(face=-0.5,pose='hold',expr='wide',mouth=0))
@shot('truth_emma')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(1120,620,lerp(2.4,2.7,lt/D)),dict(face=0.5,pose='clasp',expr='happy',mouth=0),dict(face=-0.4,look=(-1,0),pose='chin',expr='smirk',blush=0.8))
@shot('truth_laugh')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(970,560,1.5),dict(face=0.5,look=(1,0),pose='shrug',expr='happy',blush=1.0),dict(face=-0.5,look=(-1,0),pose='cover',expr='happy',blush=0.8,mouth=0.3*(math.sin(t*20)>0)))
    hearts(ctx,t,980,500,200,5)

# ================= TWIST =================
@shot('twist_bag')
def _(ctx,t,lt,D):
    sp=SP('emma',t)
    truth_scene(ctx,t,((1120,500,2.2) if sp else (970,560,1.5)),dict(face=0.5,look=(1,0),pose='clasp',expr='surprised' if sp else 'happy',mouth=0),
                dict(face=-0.5,look=(-1,0),pose='hold',expr='smirk',blush=0.6,hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+40,0.26,col='#c85a8a') if hl and hr and lt>D*0.3 else None))
@shot('twist_pages')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(radgrad(960,540,50,1100,[(0,'#4a2a40'),(1,'#120610')])); ctx.paint()
    notebook(ctx,960,560,lerp(0.95,1.05,u),t,'sketch',k=min(1,u*1.4),glow=0.4,page_seed=9)
    if u>0.75:
        z=lerp(1,1.0,1); ctx.set_source(radgrad(1320,620,10,160,[(0,(1,1,0.8,0.3)),(1,(1,1,0.8,0))])); ctx.paint()
    vignette(ctx,0.5)
@shot('twist_emma')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(1120,620,lerp(2.4,2.6,lt/D)),dict(face=0.5,pose='clasp',expr='wide',mouth=0),dict(face=-0.4,look=(-1,0),pose='hold',expr='happy',blush=0.8,hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+40,0.26,col='#c85a8a') if hl and hr else None))
@shot('twist_noah')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(820,620,lerp(2.4,2.7,lt/D)),dict(face=0.4,look=(1,0),pose='cover',expr='happy',blush=1.0),dict(face=-0.5,pose='hold',expr='happy',mouth=0))
    hearts(ctx,t,820,420,120,4)
@shot('final_hug')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.9),(960,480,2.2)); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.25,0.1,0.35),0.35)
    A(ctx,'noah',1010,1060,1.0,t,face=-0.6,look=(-1,0),pose='clasp',expr='happy',blush=0.8,mouth=0)
    A(ctx,'emma',900,1060,0.96,t,face=0.6,look=(1,0),pose='reach',expr='happy',blush=0.8,mouth=0)
    ctx.restore(); hearts(ctx,t,960,500,220,6); warm(ctx,0.1)
@shot('final_wide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1000,560,1.3),(960,500,1.0)); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.08,0.05,0.3),0.5)
    stars(ctx,t); constellation(ctx,1.0)
    A(ctx,'noah',900,960,0.72,t,sit=True,face=0.3,look=(0.2,-1),pose='down',expr='happy',mouth=0)
    A(ctx,'emma',1040,960,0.7,t,sit=True,face=-0.3,look=(-0.5,-0.2),pose='chin',expr='happy',blush=0.6,mouth=0)
    ctx.restore(); vignette(ctx,0.4)
@shot('outro')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,520,1.0),(960,480,1.15)); bg(ctx,'hill_sunset'); overlay_tint(ctx,(0.08,0.05,0.3),0.5)
    stars(ctx,t); constellation(ctx,1.0)
    A(ctx,'noah',820,1060,1.0,t,face=0.3,look=(0,0),pose='wave',expr='happy',mouth=0)
    A(ctx,'emma',1100,1060,0.96,t,face=-0.3,look=(0,0),pose='wave',expr='happy',blush=0.5,mouth=0)
    ctx.restore(); hearts(ctx,t,960,450,300,6)
    fade(ctx,lt,D,0,1.2)

@shot('date_hill2')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(990,640,2.0),(990,620,2.3)); bg(ctx,'hill_sunset')
    A(ctx,'noah',900,960,0.72,t,sit=True,face=0.4,look=(1,-0.3),pose='point',expr='determined',mouth=0)
    A(ctx,'emma',1080,960,0.7,t,sit=True,face=-0.3,look=(-0.5,0),pose='chin',expr='happy',blush=0.5,mouth=0)
    ctx.restore(); warm(ctx,0.12)
@shot('change_walls')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(380,320,2.2),(1560,320,2.2)); bg(ctx,'genius_room'); night(ctx,0.3); ctx.restore()
    ctx.set_source(radgrad(960,540,20,900,[(0,(0.5,0.7,1,0.15)),(1,(0.5,0.7,1,0))])); ctx.paint(); vignette(ctx,0.6)
@shot('truth_noah2')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(820,620,lerp(2.5,2.8,lt/D)),dict(face=0.3,look=(1,0.1),pose='clasp',expr='sad',blush=0.8),dict(face=-0.5,pose='hold',expr='normal',mouth=0))
    hearts(ctx,t,820,640,40,3,size=16)
@shot('truth_close2')
def _(ctx,t,lt,D):
    truth_scene(ctx,t,(1000,560,lerp(1.5,1.7,lt/D)),dict(face=0.5,look=(1,0),pose='clasp',expr='sad',blush=0.6),dict(face=-0.5,look=(-1,0),pose='hold',expr='sad',mouth=0))
