import cairo, math, random
from shots11 import *
import shots11, bgs
S=shots11.S
TL.SPK.update({'J':'jake'})
def shot(name):
    def d(f): S[name]=f; return f
    return d

LX=1100  # Emma's locker x (left edge) in hallway
def star(ctx,x,y,r,col='#ffb020',rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.move_to(0,-r)
    for i in range(1,10):
        a=i*math.pi/5; rr=r if i%2==0 else r*0.45; ctx.line_to(math.sin(a)*rr,-math.cos(a)*rr)
    ctx.close_path(); setc(ctx,col); ctx.fill_preserve(); setc(ctx,'#a86a10'); ctx.set_line_width(max(1,r*0.1)); ctx.stroke(); ctx.restore()
def folded(ctx,x,y,s,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s)
    rrect(ctx,-60,-42,120,84,6); fill_stroke(ctx,'#fffbe8',4,'#c8b890'); ctx.move_to(-60,0); ctx.line_to(60,0); setc(ctx,'#e0d4b0'); ctx.set_line_width(3); ctx.stroke()
    star(ctx,38,-22,12); ctx.restore()
def locker_open(ctx,k=1.0,note=True,extra=None):
    # Emma's locker at LX, door swings open
    x,y,w,h=LX,250,140,470
    rrect(ctx,x+4,y+4,w-8,h-8,4); setc(ctx,'#1a2450'); ctx.fill()
    ctx.rectangle(x+10,y+150,w-20,8); setc(ctx,'#8a9ac8'); ctx.fill()
    if note: folded(ctx,x+70,y+130,0.7,-0.1)
    if extra: extra(x,y)
    dw=w*(1-k*0.85)
    ctx.move_to(x,y); ctx.line_to(x-w*0.85*k*0.4,y-20*k); ctx.line_to(x-w*0.85*k*0.4,y+h+20*k); ctx.line_to(x,y+h); ctx.close_path()
    if k>0.05: fill_stroke(ctx,'#4a72d8',4,'#1a2a6a')
    if k<0.05: rrect(ctx,x,y,w,h,4); fill_stroke(ctx,'#3a62c8',4,'#1a2a6a')
    star(ctx,x+w/2,y+40,10,'#ffd04a') if k<0.05 else None
def hall(ctx,dark=0.0):
    bg(ctx,'hallway')
    if dark>0: overlay_tint(ctx,(0.03,0.03,0.12),dark)
def clock_tag(ctx,txt,lt):
    k=ease_out(clamp(lt/0.4)); rrect(ctx,W-330,50,270,86,43); setc(ctx,(0.05,0.05,0.12,0.75*k)); ctx.fill(); T(ctx,txt,W-195,110,52,(1,0.8,0.5,k),HF)
def note_card(ctx,lines,size=64,sign_star=True,bgc=('#f6e8d8','#d8c0a8'),lt=0,D=1,reveal=False):
    ctx.set_source(lingrad(0,0,0,H,[(0,bgc[0]),(1,bgc[1])])); ctx.paint()
    ctx.save(); ctx.translate(960,560); ctx.rotate(-0.03); z=lerp(1.0,1.06,lt/max(D,0.1)); ctx.scale(z,z)
    rrect(ctx,-620,-360,1240,720,10); fill_stroke(ctx,'#fffbe8',6,'#c8b890')
    for y in range(-280,340,90): ctx.rectangle(-590,y,1180,3); setc(ctx,'#c8d8f0'); ctx.fill()
    ctx.move_to(0,-360); ctx.line_to(0,360); setc(ctx,(0.8,0.75,0.6,0.4)); ctx.set_line_width(3); ctx.stroke()
    n=len(lines)
    for i,l in enumerate(lines):
        k=1.0 if not reveal else ease_out(clamp((lt-0.3-i*0.6)/0.5))
        T(ctx,l,0,-((n-1)*size*1.25)/2+i*size*1.25+size*0.35,size,(0.18,0.16,0.3,k),SF)
    if sign_star: star(ctx,480,250,40,rot=0.2)
    ctx.restore(); vignette(ctx,0.45)

# ================= HOOK =================
@shot('hook_locker')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1000,560,1.0),(1150,520,1.5)); hall(ctx,0.55)
    locker_open(ctx,ease(clamp((u-0.4)/0.3)),note=u>0.7)
    sx=lerp(600,1000,ease(clamp(u/0.4)))
    sil(ctx,sx,900,1.0,'#14142a'); ctx.move_to(sx+30,760); ctx.line_to(lerp(sx+160,LX+30,clamp((u-0.35)*3)),lerp(700,560,clamp((u-0.35)*3))); setc(ctx,'#14142a'); ctx.set_line_width(34); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    ctx.restore(); clock_tag(ctx,"7:42 AM",lt); vignette(ctx,0.6)
@shot('hook_note')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#3a2a4a'),(1,'#08060c')])); ctx.paint()
    ctx.set_source(radgrad(960,540,20,500,[(0,(1,0.9,0.6,0.35)),(1,(1,0.9,0.6,0))])); ctx.arc(960,540,500,0,6.28); ctx.fill()
    folded(ctx,960,560,lerp(3.0,3.6,lt/D),-0.08+math.sin(t)*0.02); vignette(ctx,0.6)
@shot('hook_pile')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#4a2a4a'),(1,'#0a060c')])); ctx.paint()
    n=int(clamp(lt/(D*0.8))*51)+1; R=random.Random(4)
    for i in range(n): folded(ctx,960+R.uniform(-600,600),620+R.uniform(-300,300),R.uniform(0.9,1.4),R.uniform(-0.6,0.6))
    T(ctx,f"{n}",960,600,220,(1,0.85,0.4),HF,outline=(0.1,0.05,0.1),olw=14); T(ctx,"FRIDAYS",960,720,70,'#ffffff',HF,outline=(0.1,0.05,0.1),olw=10)
    vignette(ctx,0.5)
@shot('hook_shadow')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(720,560,1.5)); hall(ctx,0.6)
    locker_open(ctx,0.0)
    A(ctx,'noah',720,1060,1.0,t,face=0.6,look=(1,0),pose='hold',expr='worried',mouth=0,hand_obj=lambda c,hl,hr: folded(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2,0.6) if hl and hr else None)
    overlay_tint(ctx,(0.02,0.02,0.08),lerp(0.85,0.55,ease(u)))
    ctx.restore(); vignette(ctx,0.65)
@shot('title')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#5a2a5a'),(1,'#0e040e')])); ctx.paint()
    R=random.Random(9)
    for i in range(18): folded(ctx,R.uniform(0,W),(R.uniform(0,H)+lt*R.uniform(20,60))%H,R.uniform(0.5,0.9),t*R.uniform(-0.3,0.3)+i)
    overlay_tint(ctx,(0.05,0.0,0.06),0.45)
    k=ease_out(clamp(lt/0.6))
    for j,(s_,yy,col,sz) in enumerate((("MY CRUSH IS",440,'#ffffff',90),("SECRETLY IN LOVE",560,'#ff7ab4',104),("WITH ME?",680,'#ffffff',90))):
        ctx.save(); ctx.translate(960,yy); ctx.scale(lerp(1.3,1,k),lerp(1.3,1,k)); T(ctx,s_,0,0,sz,col,HF,outline=(0.1,0.0,0.1),olw=10); ctx.restore()
    if lt<0.3: overlay_tint(ctx,(1,1,1),1-lt/0.3)
    vignette(ctx,0.5)

# ================= NOTES =================
@shot('note1')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(1000,600,1.1),(1060,620,1.6)); hall(ctx)
    locker_open(ctx,1.0,note=u<0.45)
    A(ctx,'emma',900,1060,1.0,t,face=0.5,look=(0.8,0.2) if u<0.45 else (0.2,0.7),pose='reach' if u<0.45 else 'hold',expr='surprised' if u<0.45 else 'happy',mouth=0,blush=0.3 if u>0.45 else 0,
      hand_obj=(lambda c,hl,hr: folded(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2-10,0.6)) if u>0.45 else None)
    ctx.restore(); vignette(ctx,0.45)
@shot('note_read')
def _(ctx,t,lt,D):
    note_card(ctx,["You laugh like the whole room","is in on the joke.","Please never stop."],70,lt=lt,D=D,reveal=True)
NOTES=["Good luck on the test!","Your song played at the cafe today","Bring an umbrella Friday","Your drawings are amazing","You looked sad today. You're not alone.","Happy birthday, Emma","Bracelet was under the bleachers"]
@shot('notes_wall')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,500,1.15)); bg(ctx,'emma_room2'); warm(ctx,0.06)
    rrect(ctx,560,140,800,560,12); fill_stroke(ctx,'#c8a070',8,'#7a5a3a')
    n=int(clamp(lt/(D*0.85))*len(NOTES))+1; R=random.Random(3)
    for i in range(min(n,len(NOTES))):
        x=680+(i%3)*270+R.uniform(-20,20); y=250+(i//3)*170+R.uniform(-15,15)
        paper_note(ctx,x,y,240,130,['#fff6a0','#ffd0e8','#c8f0ff','#d8ffd0','#fffbe8'][i%5],[NOTES[i]],rot=R.uniform(-0.12,0.12),size=22)
        star(ctx,x+95,y+40,10)
    A(ctx,'emma',420,1060,0.95,t,face=0.6,look=(1,-0.4),pose='chin',expr='happy',blush=0.4,mouth=0)
    ctx.restore(); vignette(ctx,0.45)
def umbrella(ctx,x,y,s=1.0,open_=False):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    ctx.move_to(0,0); ctx.line_to(0,-300); setc(ctx,'#3a3a4a'); ctx.set_line_width(8); ctx.stroke(); ctx.arc(-18,0,18,0,3.14); ctx.stroke()
    ctx.move_to(-40,-290); ctx.curve_to(-30,-150,-20,-60,0,-40); ctx.curve_to(20,-60,30,-150,40,-290); ctx.close_path(); fill_stroke(ctx,'#ff7ab4',4,'#a43a6a')
    ctx.rectangle(30,-170,70,46); fill_stroke(ctx,'#fffbe8',3,'#c8b890'); star(ctx,65,-147,14)
    ctx.restore()
@shot('umbrella')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(1100,600,1.2),(1100,640,1.6)); bg(ctx,'school_front'); overlay_tint(ctx,(0.2,0.25,0.4),0.35)
    umbrella(ctx,1320,1000,1.1)
    A(ctx,'emma',980,1060,1.0,t,face=0.6,look=(1,0.4),pose='cover',expr='surprised',blush=0.5,mouth=0)
    ctx.restore(); rain(ctx,t,180,0.45); vignette(ctx,0.5)
def bracelet_draw(ctx,x,y,s):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s)
    for i in range(14):
        a=i*6.283/14; ctx.arc(math.cos(a)*90,math.sin(a)*50,14,0,6.28); setc(ctx,['#ffd0e8','#c8f0ff','#fff6a0'][i%3]); ctx.fill_preserve(); setc(ctx,'#8a6a8a'); ctx.set_line_width(2); ctx.stroke()
    ctx.restore()
@shot('bracelet')
def _(ctx,t,lt,D):
    ctx.set_source(radgrad(960,540,60,1100,[(0,'#2a3a7a'),(1,'#0a1030')])); ctx.paint()
    z=lerp(1.0,1.15,lt/D); ctx.save(); ctx.translate(960,560); ctx.scale(z,z)
    rrect(ctx,-500,-260,1000,520,16); setc(ctx,'#1a2450'); ctx.fill(); ctx.rectangle(-500,120,1000,20); setc(ctx,'#8a9ac8'); ctx.fill()
    bracelet_draw(ctx,0,60,2.0); folded(ctx,40,40,2.0,-0.15)
    ctx.restore(); sparkles(ctx,t,960,520,300,8,color='#fff0c0'); vignette(ctx,0.5)

# ================= CRUSH =================
SUS=[("JAKE?","winks at everyone"),("LIAM?","writes poems"),("NOAH","♥")]
def suspects_page(ctx,t,lt,D,cross=0.0,circle=0.0,heart=1.0):
    ctx.set_source(lingrad(0,0,0,H,[(0,'#f6e8d8'),(1,'#e0ccb8')])); ctx.paint()
    rrect(ctx,420,60,1080,980,20); setc(ctx,'#fffdf6'); ctx.fill_preserve(); setc(ctx,'#c8b8a0'); ctx.set_line_width(4); ctx.stroke()
    for y in range(200,1020,110): ctx.rectangle(440,y+20,1040,3); setc(ctx,'#b8d0f0'); ctx.fill()
    T(ctx,"Secret Star — suspects:",960,170,56,'#a43a6a',SF)
    for i,(nm,why) in enumerate(SUS):
        y=380+i*220; T(ctx,nm,620,y,90,'#2a2a4a',SF,align='left')
        if i<2: T(ctx,"("+why+")",1000,y,44,'#6a6a8a',SF,align='left')
        else:
            k=max(0.01,heart); ctx.save(); ctx.translate(1080,y-30); ctx.scale(k,k); ctx.move_to(0,30); ctx.curve_to(-70,-20,-40,-70,0,-35); ctx.curve_to(40,-70,70,-20,0,30); setc(ctx,'#ff4f8a'); ctx.fill(); ctx.restore()
    if cross>0:
        y=380+2*220-30; ctx.move_to(600,y); ctx.line_to(600+560*cross,y-10); setc(ctx,'#d8203a'); ctx.set_line_width(10); ctx.stroke()
    if circle>0:
        ctx.save(); ctx.translate(720,350); ctx.scale(170,80); ctx.arc(0,0,1,-1.6,-1.6+6.6*circle); ctx.restore(); setc(ctx,'#d8203a'); ctx.set_line_width(8); ctx.stroke()
@shot('suspects')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,540,1.0),(960,700,1.4)); suspects_page(ctx,t,lt,D,heart=ease_out(clamp((lt-D*0.6)/0.4))); ctx.restore(); vignette(ctx,0.4)
@shot('noah_intro')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(700,620,2.2)); hall(ctx)
    A(ctx,'noah',700,1060,1.0,t,face=0.3,look=(0.4,0.1),pose='hold',expr='normal',mouth=0,hand_obj=lambda c,hl,hr: closed_notebook(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2+20,0.22,col='#3a6a4a') if hl and hr else None)
    ctx.restore(); hearts(ctx,t,700,300,120,2) if lt>D*0.6 else None; vignette(ctx,0.5)
def desk(ctx,x,y,s=1.0):
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); rrect(ctx,-200,-20,400,40,8); fill_stroke(ctx,'#c8905a',4); ctx.rectangle(-180,20,20,160); ctx.rectangle(160,20,20,160); setc(ctx,'#7a5a3a'); ctx.fill(); ctx.restore()
@shot('noah_class')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.0),(1150,640,1.5)); bg(ctx,'classroom')
    A(ctx,'emma',700,1000,0.9,t,sit=True,face=0.6,look=(1,-0.1),pose='write',expr='normal',mouth=0); desk(ctx,700,880,0.9)
    A(ctx,'noah',1250,980,0.85,t,sit=True,face=-0.6 if u<0.6 else 0.3,look=(-1,0) if u<0.6 else (0.5,0.6),pose='write',expr='happy' if u<0.6 else 'worried',blush=0.4 if u<0.6 else 0.9,mouth=0); desk(ctx,1250,870,0.85)
    ctx.restore(); vignette(ctx,0.45)
@shot('noah_bonk')
def _(ctx,t,lt,D):
    u=lt/D; hit=0.72
    ctx.save(); cam(ctx,1000,600,1.25,shake=10 if hit<u<hit+0.08 else 0,t=t); hall(ctx)
    rrect(ctx,1500,200,280,700,8); fill_stroke(ctx,'#c8905a',6,'#7a5a3a'); rrect(ctx,1540,260,200,200,6); setc(ctx,'#a8d8f0'); ctx.fill()
    A(ctx,'emma',600,1060,0.95,t,face=0.6,look=(1,0),pose='wave' if u<0.4 else 'cover',expr='happy' if u<0.6 else 'wide',mouth=0)
    nx=lerp(900,1430,clamp((u-0.3)/(hit-0.3))) if u<hit else 1420-20*(1-clamp((u-hit)*8))
    A(ctx,'noah',nx,1060,0.97,t,walk=t*1.2 if 0.3<u<hit else None,face=-0.4 if u<0.3 else (0.7 if u<hit else 0.5),look=(-1,0) if u<0.3 else (-0.6,0.5),pose='down',expr='worried' if u<hit else 'wide',blush=0.9,mouth=0)
    if u>hit:
        for i in range(4): star(ctx,1420+math.cos(t*5+i*1.6)*80,430+math.sin(t*5+i*1.6)*25,16,'#ffd04a')
    ctx.restore(); vignette(ctx,0.45)
@shot('emma_sigh')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,960,620,lerp(2.3,2.5,lt/D)); hall(ctx); A(ctx,'emma',960,1060,1.0,t,face=0.1,look=(0.3,0.5),pose='hold',expr='sad'); ctx.restore(); vignette(ctx,0.5)
@shot('cross_out')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.1),(960,560,1.15)); suspects_page(ctx,t,lt,D,cross=ease(clamp(lt/(D*0.35))),circle=ease(clamp((lt-D*0.55)/(D*0.35)))); ctx.restore(); vignette(ctx,0.4)

# ================= TRAP =================
@shot('handwriting')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.set_source(lingrad(0,0,0,H,[(0,'#c8905a'),(1,'#9a6a3a')])); ctx.paint()
    for i in range(6): rrect(ctx,1100+i*8,200+i*10,620,760,6); fill_stroke(ctx,'#ffffff',3,'#b8b0a0')
    T(ctx,"Chemistry Test",1420,320,44,'#2a2a4a',HF)
    for j in range(6): T(ctx,"x = 4.2 mol",1260,420+j*80,40,'#3a3a6a',SF,align='left')
    ctx.save(); ctx.translate(560,560); ctx.rotate(-0.06); rrect(ctx,-380,-280,760,560,8); fill_stroke(ctx,'#fffbe8',4,'#c8b890')
    T(ctx,"Bring an umbrella",0,-60,56,'#2a2a4a',SF); T(ctx,"Friday.",0,30,56,'#2a2a4a',SF); star(ctx,280,190,30); ctx.restore()
    mx=lerp(500,1400,(math.sin(lt*1.2)*0.5+0.5)); my=540
    ctx.arc(mx,my,130,0,6.28); setc(ctx,(0.8,0.95,1,0.25)); ctx.fill_preserve(); setc(ctx,'#3a3a4a'); ctx.set_line_width(16); ctx.stroke()
    ctx.move_to(mx+90,my+90); ctx.line_to(mx+220,my+220); ctx.set_line_width(28); ctx.stroke()
    if u>0.6:
        k=ease_out(clamp((u-0.6)/0.2)); T(ctx,"NO MATCH",960,940,lerp(40,110,k),(0.85,0.1,0.15,k),HF,outline=(1,1,1,k),olw=10)
    vignette(ctx,0.45)
@shot('trap_note')
def _(ctx,t,lt,D):
    u=lt/D
    if u<0.45:
        ctx.save(); camlerp(ctx,lt,D*0.45,(1100,560,1.3),(1150,520,1.6)); hall(ctx,0.5); locker_open(ctx,0.0)
        A(ctx,'emma',950,1060,1.0,t,face=0.6,look=(1,-0.3),pose='reach',expr='determined',mouth=0)
        folded(ctx,lerp(1080,1160,clamp(lt/1.2)),520,0.7,-0.2)
        ctx.restore(); vignette(ctx,0.6)
    else:
        note_card(ctx,["I know it's you.","Meet me on the roof at 4.","— E"],70,sign_star=False,bgc=('#2a2040','#0a0814'),lt=lt-D*0.45,D=D*0.55,reveal=True)
@shot('hide')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(700,600,1.4),(650,600,1.8)); hall(ctx,0.15)
    ctx.rectangle(0,200,520,880); setc(ctx,'#c8c0d8'); ctx.fill(); ctx.rectangle(500,200,24,880); setc(ctx,'#9a90b0'); ctx.fill()
    ctx.save(); ctx.rectangle(500,0,1500,H); ctx.clip(); A(ctx,'emma',600,1060,1.0,t,face=0.7,look=(1,0),pose='clasp',expr='worried',sweat=True,mouth=0); ctx.restore()
    ctx.restore(); clock_tag(ctx,"7:41 AM",lt); vignette(ctx,0.5)
@shot('hand')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1170,480,2.2); hall(ctx,0.1); locker_open(ctx,0.0)
    hx=lerp(1700,1260,ease(clamp(u/0.7)))
    ctx.move_to(2000,640); ctx.line_to(hx,520); setc(ctx,'#8a3a3a'); ctx.set_line_width(70); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    ellipse(ctx,hx,515,40,30); fill_stroke(ctx,'#e8b08a',4,'#a86a4a')
    ctx.restore(); vignette(ctx,0.6)
    heartbeat_flash=(lt%0.8)<0.1
    if heartbeat_flash: overlay_tint(ctx,(1,0.3,0.4),0.05)
@shot('jake_reveal')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1000,600,1.25,shake=6 if u<0.15 else 0,t=t); hall(ctx)
    locker_open(ctx,ease(clamp(u*2)),note=True)
    A(ctx,'jake',1330,1060,1.0,t,face=-0.5,look=(-1,-0.1),pose='reach',expr='normal',mouth=0)
    ctx.rectangle(0,200,320,880); setc(ctx,'#c8c0d8'); ctx.fill()
    ctx.save(); ctx.rectangle(320,0,1600,H); ctx.clip(); A(ctx,'emma',300,1060,0.95,t,face=0.7,look=(1,0),pose='cover',expr='wide',mouth=0); ctx.restore()
    ctx.restore()
    if u<0.12: overlay_tint(ctx,(1,1,1),0.4*(1-u/0.12))
    vignette(ctx,0.45)
@shot('jake_run')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); cam(ctx,1000,600,1.25); hall(ctx); locker_open(ctx,1.0,note=False)
    if u<0.55:
        A(ctx,'jake',1330,1060,1.0,t,face=-0.2,look=(-0.2,0.7),pose='hold',expr='normal' if u<0.25 else 'wide',sweat=u>0.25,mouth=0,hand_obj=lambda c,hl,hr: folded(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2,0.6) if hl and hr else None)
        if u>0.25: overlay_tint(ctx,(0.6,0.7,1),0.06)
    else:
        A(ctx,'jake',lerp(1330,2300,(u-0.55)/0.45),1060,1.0,t,face=0.85,run=lt*4,lean=0.3,expr='wide',mouth=0)
    ctx.restore(); vignette(ctx,0.45)

# ================= LAB =================
def lab_scene(ctx,t,jkw,nkw):
    bg(ctx,'lab'); A(ctx,'noah',780,1060,1.0,t,**nkw); A(ctx,'jake',1180,1060,1.0,t,**jkw)
@shot('lab_jake')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(1100,620,1.7)); lab_scene(ctx,t,dict(face=-0.5,look=(-1,-0.1),pose='hold',expr='wide',sweat=True,hand_obj=lambda c,hl,hr: folded(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2,0.6) if hl and hr else None),dict(face=0.5,look=(1,0),pose='write',expr='normal',mouth=0)); ctx.restore(); vignette(ctx,0.45)
@shot('lab_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,780,620,lerp(2.3,2.5,lt/D),shake=2,t=t); lab_scene(ctx,t,dict(face=-0.5,look=(-1,-0.1),pose='hold',expr='wide',mouth=0),dict(face=0.4,look=(0.6,0),pose='cover' if lt<D*0.4 else 'shrug',expr='wide',blush=0.9,sweat=True)); ctx.restore(); vignette(ctx,0.5)
@shot('emma_froze')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(900,620,2.2)); hall(ctx)
    rrect(ctx,1100,200,300,700,8); fill_stroke(ctx,'#c8905a',6,'#7a5a3a'); rrect(ctx,1140,260,220,200,6); setc(ctx,'#a8d8f0'); ctx.fill(); T(ctx,"LAB",1250,520,40,'#ffffff',HF)
    A(ctx,'emma',900,1060,1.0,t,face=0.4,look=(0.6,0.1),pose='cover',expr='wide',blush=0.9,mouth=0)
    ctx.restore(); vignette(ctx,0.5)
@shot('flash_noah')
def _(ctx,t,lt,D):
    u=lt/D
    ctx.save(); camlerp(ctx,lt,D,(960,600,1.2),(960,600,1.5)); bg(ctx,'noah_room'); night(ctx,0.45)
    ctx.set_source(radgrad(1000,760,20,500,[(0,(1,0.85,0.5,0.4)),(1,(1,0.85,0.5,0))])); ctx.arc(1000,760,500,0,6.28); ctx.fill()
    A(ctx,'noah',960,1000,0.9,t,sit=True,face=0.2,look=(0.2,0.8),pose='write',expr='happy',blush=0.6,mouth=0); desk(ctx,960,880,1.0)
    R=random.Random(2)
    for i in range(int(u*10)+2): folded(ctx,780+R.uniform(-60,380),850+R.uniform(-20,10),0.5,R.uniform(-0.5,0.5))
    ctx.restore(); overlay_tint(ctx,(0.6,0.45,0.25),0.2); vignette(ctx,0.7,color=(0.15,0.1,0.05))

# ================= ROOF =================
def bg_roof_sunset(ctx):
    ctx.set_source(lingrad(0,0,0,700,[(0,'#5a4ab8'),(0.5,'#ff8a8a'),(1,'#ffd08a')])); ctx.paint()
    ctx.arc(1400,560,110,0,6.28); setc(ctx,'#fff2c0'); ctx.fill()
    R=random.Random(5)
    for i in range(24):
        x=i*85-20; h=R.uniform(120,320); ctx.rectangle(x,700-h,80,h+20); setc(ctx,'#8a5a8a'); ctx.fill()
        for j in range(int(h/50)): ctx.rectangle(x+15,700-h+20+j*50,14,20); setc(ctx,'#ffd8a0',0.6); ctx.fill()
    ctx.rectangle(0,700,W,380); setc(ctx,'#8a7a8a'); ctx.fill()
    for x in range(0,W,160): ctx.rectangle(x,700,4,380); setc(ctx,'#7a6a7a'); ctx.fill()
    ctx.rectangle(0,640,W,10); setc(ctx,'#3a2a3a'); ctx.fill()
    for x in range(0,W,60): ctx.rectangle(x,640,8,70); setc(ctx,'#3a2a3a'); ctx.fill()
    ctx.rectangle(0,300,380,420); setc(ctx,'#a898a8'); ctx.fill(); ctx.rectangle(0,290,400,24); setc(ctx,'#7a6a7a'); ctx.fill()
bgs.BGS['roof_sunset']=bg_roof_sunset
def roof_door(ctx,k):
    ctx.rectangle(130,420,180,300); setc(ctx,'#2a1a2a'); ctx.fill()
    w=180*(1-k*0.85); ctx.rectangle(130,420,w,300); fill_stroke(ctx,'#6a5a7a',4,'#3a2a4a')
def roof(ctx,t,ekw=None,nkw=None,door=0.0,ex=1100,nx=760):
    bg(ctx,'roof_sunset'); roof_door(ctx,door)
    if nkw: A(ctx,'noah',nx,1060,0.95,t,**nkw)
    if ekw: A(ctx,'emma',ex,1060,0.92,t,**ekw)
    warm(ctx,0.08)
@shot('roof_wait')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(960,560,1.0),(1100,600,1.3)); roof(ctx,t,ekw=dict(face=-0.6,look=(-1,0),pose='clasp',expr='worried',mouth=0)); ctx.restore()
    m=int(clamp(lt/D)*10); clock_tag(ctx,f"4:{m:02d} PM",lt); vignette(ctx,0.45)
@shot('roof_sad')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1100,620,lerp(2.3,2.5,lt/D)); roof(ctx,t,ekw=dict(face=0.1,look=(0.2,0.6),pose='clasp',expr='sad',mouth=0)); ctx.restore(); vignette(ctx,0.55)
@shot('roof_door')
def _(ctx,t,lt,D):
    u=lt/D; k=ease_out(clamp(u/0.15))
    ctx.save(); cam(ctx,700,600,1.3,shake=12 if u<0.2 else 0,t=t)
    roof(ctx,t,ekw=dict(face=-0.6,look=(-1,0),pose='cover',expr='wide',mouth=0),nkw=dict(face=0.6,look=(1,0.2),run=lt*3 if u<0.6 else None,lean=0.2,pose='down',expr='wide',blush=0.6,mouth=0),door=k,nx=lerp(220,620,ease(clamp(u*1.5))))
    ctx.restore(); vignette(ctx,0.45)
@shot('roof_noah')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,lerp(2.3,2.5,lt/D)); roof(ctx,t,nkw=dict(face=0.4,look=(0.6,-0.1),pose='think',expr='worried',blush=0.9,sweat=True),ekw=dict(face=-0.6,look=(-1,0),pose='clasp',expr='surprised',mouth=0),door=1.0); ctx.restore()
    for i in range(3): star(ctx,760+math.cos(t*5+i*2.1)*60,410+math.sin(t*5+i*2.1)*16,10,'#ffd04a')
    vignette(ctx,0.5)
@shot('roof_emma')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1100,620,lerp(2.3,2.5,lt/D)); roof(ctx,t,nkw=dict(face=0.4,look=(0.6,-0.1),pose='down',expr='worried',mouth=0),ekw=dict(face=-0.5,look=(-0.9,-0.1),pose='clasp',expr='worried',blush=0.6),door=1.0); ctx.restore(); vignette(ctx,0.5)
@shot('roof_note')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(930,600,1.5),(930,620,1.8)); roof(ctx,t,nkw=dict(face=0.5,look=(0.8,-0.1),pose='reach',expr='happy',blush=0.9,hand_obj=lambda c,hl,hr: folded(c,hr[0]+10,hr[1]-10,0.6) if hr else None),ekw=dict(face=-0.5,look=(-0.9,0.2),pose='clasp',expr='surprised',blush=0.6,mouth=0),door=1.0,ex=1120,nx=760); ctx.restore(); vignette(ctx,0.5)
@shot('note52')
def _(ctx,t,lt,D):
    note_card(ctx,["I like you.","Always."],110,bgc=('#ffb88a','#a8508a'),lt=lt,D=D,reveal=True)
    if lt>1.5: hearts(ctx,t,960,300,300,4)
@shot('roof_emma2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,1100,620,lerp(2.3,2.5,lt/D)); roof(ctx,t,nkw=dict(face=0.4,look=(0.6,-0.1),pose='down',expr='happy',blush=0.8,mouth=0),ekw=dict(face=-0.5,look=(-0.9,-0.1),pose='hold',expr='happy',blush=0.9,hand_obj=lambda c,hl,hr: folded(c,(hl[0]+hr[0])/2,(hl[1]+hr[1])/2,0.6) if hl and hr else None),door=1.0); ctx.restore(); vignette(ctx,0.5)
@shot('roof_noah2')
def _(ctx,t,lt,D):
    ctx.save(); cam(ctx,760,620,lerp(2.3,2.6,lt/D)); roof(ctx,t,nkw=dict(face=0.4,look=(0.7,-0.1),pose='down',expr='happy',blush=0.9),ekw=dict(face=-0.5,look=(-0.9,-0.1),pose='hold',expr='happy',blush=0.9,mouth=0),door=1.0); ctx.restore(); vignette(ctx,0.5)
@shot('roof_end')
def _(ctx,t,lt,D):
    ctx.save(); camlerp(ctx,lt,D,(930,620,1.6),(960,560,1.0)); roof(ctx,t,nkw=dict(face=0.4,look=(0.7,-0.2),pose='down',expr='happy',blush=0.7,mouth=0),ekw=dict(face=-0.4,look=(-0.7,-0.2),pose='clasp',expr='happy',blush=0.8,mouth=0),door=1.0,ex=1080,nx=840); ctx.restore()
    hearts(ctx,t,960,350,160,4,col='#ffb0d0'); vignette(ctx,0.45)
