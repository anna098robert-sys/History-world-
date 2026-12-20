import math, cairo
from lib import *
SKIN='#ffe2cc'; SKIN_SH='#f5bfa3'
CHARS={
 'noah':dict(hair='noah',hc='#e0501f',hd='#a8300e',hh='#ff8a4c',eye='#5a2a1a',top='hoodie',tc='#2141c4',td='#14287f',
             pants='#2a2a40',shoe='#f2f2f2',legs='pants',h=1.0),
 'emma':dict(hair='emma',hc='#9a2424',hd='#5e1212',hh='#c94848',eye='#8a2e2e',top='sweater',tc='#ff4fae',td='#cf2f88',
             pants='#3d2f63',shoe='#5a3a2a',legs='skirt',sock='#fbf3f7',h=0.96,lashes=True,bow='#ff3aa0'),
 'harlan':dict(hair='gray',hc='#b9b4bf',hd='#837d8c',hh='#e2dee8',eye='#3a2f2a',top='vest',tc='#8a5a3a',td='#5c3a24',shirt='#eef0ff',
             pants='#4a4552',shoe='#3a2a20',legs='pants',h=1.05,glasses=True,mustache=True,tie='#3355aa'),
 'voss':dict(hair='slick',hc='#1d1b22',hd='#08070a',hh='#4a4656',eye='#222222',top='coat',tc='#1c1c24',td='#0c0c12',shirt='#ffffff',
             pants='#15151c',shoe='#0a0a0a',legs='pants',h=1.08,sunglasses=True,tie='#7a1020'),
 'jake':dict(hair='blond',hc='#f2c94c',hd='#c79a1e',hh='#fff0a0',eye='#2a5a8a',top='jacket',tc='#c0283a',td='#851826',sleeve='#f4f0e6',
             pants='#3a4a6a',shoe='#ffffff',legs='pants',h=1.03),
 'lily':dict(hair='bob',hc='#2c2240',hd='#140f20',hh='#5a4a7a',eye='#3a2a5a',top='sweater',tc='#7ad0c8',td='#4a9a92',
             pants='#3d2f63',shoe='#5a3a2a',legs='skirt',sock='#fbf3f7',h=0.95,lashes=True),
}
def arm_pts(sx,sy,a1,a2,l1=88,l2=80):
    r1=math.radians(a1); ex=sx+math.sin(r1)*l1; ey=sy+math.cos(r1)*l1
    r2=math.radians(a1+a2); hx=ex+math.sin(r2)*l2; hy=ey+math.cos(r2)*l2
    return (ex,ey),(hx,hy)
def limb(ctx,pts,w,color,ol=OL):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(*pts[0])
    for p in pts[1:]: ctx.line_to(*p)
    ctx.set_line_width(w+8); setc(ctx,ol); ctx.stroke_preserve()
    ctx.set_line_width(w); setc(ctx,color); ctx.stroke()

POSES={ # hand target relative to shoulder, x outward-positive, y down
 'down':((14,166),(14,166)),
 'chin':((-16,-48),(-16,-48)),
 'chin1':((14,166),(-16,-48)),
 'wave':((14,166),(60,-150)),
 'point':((14,166),(160,-20)),
 'hips':((22,128),(22,128)),
 'reach':((14,166),(150,30)),
 'hold':((-48,72),(-48,72)),
 'shrug':((80,-10),(80,-10)),
 'write':((-30,110),(-58,95)),
 'pinky':((14,166),(-40,40)),
 'phone':((-40,70),(-48,-40)),
 'shout':((14,166),(-52,-62)),
 'clasp':((-52,92),(-52,92)),
 'think':((14,166),(-50,-50)),
 'cover':((-45,-80),(-45,-80)),
 'reachup':((40,-150),(40,-150)),
 'zombie':((14,58),(14,58)),
}
def ik(sx,sy,tx,ty,l1=88,l2=84,side=1,down=False):
    dx,dy=tx-sx,ty-sy; d=math.hypot(dx,dy); d=max(1e-3,min(d,l1+l2-1))
    a=math.atan2(dy,dx)
    cosb=(l1*l1+d*d-l2*l2)/(2*l1*d); b=math.acos(max(-1,min(1,cosb)))
    # elbow outward: for side=+1 (screen right) elbow should go to +x side
    a1=a - b*side if True else a
    e1=(sx+math.cos(a+b)*l1,sy+math.sin(a+b)*l1); e2=(sx+math.cos(a-b)*l1,sy+math.sin(a-b)*l1)
    e=e1 if (e1[0]-e2[0])*side>0 else e2
    if abs(e1[0]-e2[0])<5 or down: e=e1 if e1[1]>e2[1] else e2
    hx,hy=sx+math.cos(a)*d,sy+math.sin(a)*d
    return e,(hx,hy)
def draw_char(ctx,key,x,y,s=1.0,face=0.0,expr='normal',mouth=0.0,blink=1.0,blush=0.0,pose='down',
              walk=None,sit=False,run=None,lean=0,look=(0,0),brow=0,flip=False,t=0,sweat=False,hand_obj=None,mouth_shape=None,kid=False):
    c=CHARS[key]; s=s*c['h']
    ctx.save(); ctx.translate(x,y); ctx.scale(s*(-1 if flip else 1),s)
    if kid: ctx.scale(0.62,0.62)
    bob=0; lsw=0
    if walk is not None:
        lsw=math.sin(walk*2*math.pi)*22; bob=abs(math.cos(walk*2*math.pi))*6
    if run is not None:
        lsw=math.sin(run*2*math.pi)*42; bob=abs(math.cos(run*2*math.pi))*16
        ctx.rotate(lean)
    breath=math.sin(t*2.2)*2
    hipy=-150 if sit else -235+bob*0
    ctx.translate(0,-bob)
    top=-380+breath*0.3
    if c['hair']=='emma' or c['hair']=='lily': draw_head(ctx,c,0,top-82,face,expr,mouth,blink,blush,look,brow,t,sweat,mouth_shape,back_only=True)
    # ---- legs
    if sit:
        legc=c['sock'] if c['legs']=='skirt' else c['pants']
        for sx in (-22,24):
            limb(ctx,[(sx,hipy+10),(sx+70,hipy+20),(sx+72,-10)],34,legc)
            setc(ctx,c['shoe']); ellipse(ctx,sx+84,-8,26,13); fill_stroke(ctx,c['shoe'],3.5)
    else:
        for i,sx in enumerate((-24,24)):
            sw=lsw if i==0 else -lsw
            fx=sx+sw*0.9; 
            legc=c['sock'] if c['legs']=='skirt' else c['pants']
            if c['legs']=='shorts':
                limb(ctx,[(sx,hipy),(fx,-10)],32,c.get('skin',SKIN))
                limb(ctx,[(sx,hipy-10),(sx+(fx-sx)*0.3,hipy+(-10-hipy)*0.3)],44,c['pants'])
                limb(ctx,[(fx,-40),(fx,-14)],30,c.get('sock','#ffffff'))
            elif c['legs']=='skirt':
                limb(ctx,[(sx,hipy),(fx,-8)],30,c.get('skin',SKIN))
                limb(ctx,[(sx+(fx-sx)*0.45,hipy+(-8-hipy)*0.45),(fx,-12)],32,c['sock'])
            else:
                limb(ctx,[(sx,hipy),(fx,-10)],38,c['pants'])
            ellipse(ctx,fx+6,-8,26,13); fill_stroke(ctx,c['shoe'],3.5)
    # ---- torso
    top=-380+breath*0.3
    tc,td=c['tc'],c['td']
    def torso_path(extra=0):
        ctx.move_to(-56-extra,top+8); ctx.curve_to(-70-extra,top+60,-66-extra,hipy-20,-60-extra,hipy+12)
        ctx.line_to(60+extra,hipy+12); ctx.curve_to(66+extra,hipy-20,70+extra,top+60,56+extra,top+8)
        ctx.curve_to(30,top-6,-30,top-6,-56-extra,top+8); ctx.close_path()
    a_l,a_r=POSES.get(pose,POSES['down'])
    if walk is not None and pose=='down':
        a_l=(14-lsw*1.6,166); a_r=(14+lsw*1.6,166)
    if callable(pose): a_l,a_r=pose(t)
    if run is not None:
        k=math.sin(run*2*math.pi)
        a_l=(30+k*38,75-abs(k)*10); a_r=(30-k*38,75-abs(k)*10)
    # back arm (character's left = screen right when facing front; we draw both, left first behind torso if face<0)
    shl=(-58,top+18); shr=(58,top+18)
    sleeve=c.get('sleeve',tc)
    if c['top'] in ('vest',): sleeve=c['shirt']
    if c['top']=='tank': sleeve=c.get('skin',SKIN)
    def draw_arm(sh,ang,side):
        fr=ang[1]<-20 and ang[0]<0
        short=fr or math.hypot(*ang)<110
        e,hnd=ik(sh[0],sh[1],sh[0]+ang[0]*side,sh[1]+ang[1],side=side,l1=48 if short else 88,l2=46 if short else 84)
        limb(ctx,[sh,e,hnd],32 if c['top']!='coat' else 34,sleeve)
        ctx.arc(hnd[0],hnd[1],14,0,6.283); fill_stroke(ctx,c.get('skin',SKIN),3.5)
        return hnd
    if c['legs']=='skirt':
        ctx.move_to(-62,hipy-12); ctx.line_to(62,hipy-12); ctx.line_to(84,hipy+78); ctx.curve_to(30,hipy+92,-30,hipy+92,-84,hipy+78); ctx.close_path()
        fill_stroke(ctx,c['pants'],4)
        setc(ctx,'#ffffff',0.12)
        for k in range(-3,4): ctx.move_to(k*18,hipy-10); ctx.line_to(k*26,hipy+84); ctx.set_line_width(3); ctx.stroke()
    if c['top']=='coat':
        ctx.move_to(-62,top+30); ctx.line_to(-80,hipy+130); ctx.line_to(80,hipy+130); ctx.line_to(62,top+30); ctx.close_path(); fill_stroke(ctx,td,4)
    # torso main
    torso_path(6 if c['top'] in ('hoodie','sweater','coat','jacket') else 0)
    ctx.save(); ctx.clip_preserve(); ctx.set_source(lingrad(-60,0,60,0,[(0,tc),(0.7,tc),(1,td)])); ctx.fill_preserve(); ctx.restore()
    ctx.set_line_width(4); setc(ctx,OL); ctx.stroke()
    if c['top']=='hoodie':
        # hood around neck
        ctx.move_to(-48,top+6); ctx.curve_to(-40,top+40,40,top+40,48,top+6); ctx.curve_to(30,top-10,-30,top-10,-48,top+6); fill_stroke(ctx,td,4)
        # pocket
        rrect(ctx,-42,hipy-70,84,46,14); fill_stroke(ctx,td,3.5)
        # strings
        setc(ctx,'#ffffff'); ctx.set_line_width(5); ctx.move_to(-14,top+30); ctx.line_to(-17,top+95); ctx.stroke(); ctx.move_to(14,top+30); ctx.line_to(16,top+90); ctx.stroke()
        ctx.arc(-17,top+97,5,0,6.28); ctx.fill(); ctx.arc(16,top+92,5,0,6.28); ctx.fill()
        # cuff band
        ctx.rectangle(-64,hipy-2,128,14); fill_stroke(ctx,td,3)
    elif c['top']=='tank':
        ctx.move_to(-30,top+2); ctx.curve_to(-18,top+30,18,top+30,30,top+2); ctx.set_line_width(8); setc(ctx,c.get('skin',SKIN)); ctx.stroke()
        rrect(ctx,-38,top+60,76,62,6); fill_stroke(ctx,'#ffffff',3)
        text(ctx,c.get('bib','4'),0,top+108,44,'#1a1a2a',font="Fredoka Light")
        ctx.move_to(-56,top+40); ctx.line_to(56,top+70); ctx.set_line_width(6); setc(ctx,c.get('stripe','#ffffff'),0.8); ctx.stroke()
    elif c['top']=='sweater':
        ctx.move_to(-30,top+2); ctx.curve_to(-18,top+26,18,top+26,30,top+2); ctx.set_line_width(10); setc(ctx,td); ctx.stroke()
        setc(ctx,td,0.6); ctx.set_line_width(3)
        for k in range(-4,5): ctx.move_to(k*14,hipy-6); ctx.line_to(k*14,hipy+10); ctx.stroke()
    elif c['top'] in ('vest','coat','jacket'):
        # shirt V and tie
        ctx.move_to(-26,top+2); ctx.line_to(0,top+70); ctx.line_to(26,top+2); ctx.close_path(); fill_stroke(ctx,c.get('shirt','#ffffff'),3)
        if c.get('tie'):
            ctx.move_to(-7,top+10); ctx.line_to(7,top+10); ctx.line_to(10,top+60); ctx.line_to(0,top+74); ctx.line_to(-10,top+60); ctx.close_path(); fill_stroke(ctx,c['tie'],3)
        if c['top']=='jacket':
            setc(ctx,'#f4f0e6'); ctx.rectangle(-64,hipy-4,128,14); ctx.fill()
            text(ctx,"M",-32,top+90,40,'#f4f0e6',font="Fredoka Light")
    # arms
    front=lambda a: a[1]<-20 and a[0]<0
    hl=hr=None
    if not front(a_l): hl=draw_arm(shl,a_l,-1)
    if not front(a_r): hr=draw_arm(shr,a_r,1)
    # ---- neck & head
    ctx.rectangle(-14,top-30,28,36); fill_stroke(ctx,c.get('skin_sh',SKIN_SH),3)
    hy=top-82
    draw_head(ctx,c,0,hy,face,expr,mouth,blink,blush,look,brow,t,sweat,mouth_shape)
    if front(a_l): hl=draw_arm(shl,a_l,-1)
    if front(a_r): hr=draw_arm(shr,a_r,1)
    if hand_obj: hand_obj(ctx,hl,hr)
    ctx.restore()
    return

def draw_head(ctx,c,x,y,face,expr,mouth,blink,blush,look,brow,t,sweat,mouth_shape,back_only=False):
    r=74; fx=face*r*0.22
    ctx.save(); ctx.translate(x,y)
    hc,hd,hh=c['hc'],c['hd'],c['hh']
    # back hair
    if back_only is False: pass
    if c['hair']=='emma' and back_only:
        pts=[]
        for i in range(25):
            u=i/24; ang=math.pi*(1.05+u*0.9)
            pts.append((math.cos(ang)*r*1.12,math.sin(ang)*r*1.1-6))
        # down right side with waves
        for i in range(9):
            u=i/8; pts.append((r*1.12+u*r*0.55+math.sin(u*9+t*1.5)*8, -6+u*r*3.3))
        for i in range(9):
            u=1-i/8; pts.append((-(r*1.12+u*r*0.55)+math.sin(u*9+t*1.5+1)*8, -6+u*r*3.3))
        smooth_poly(ctx,pts)
        ctx.set_source(lingrad(0,-r,0,r*3,[(0,hc),(1,hd)])); ctx.fill_preserve(); ctx.set_line_width(4); setc(ctx,OL); ctx.stroke()
        setc(ctx,hd,0.7); ctx.set_line_width(4)
        for k in (-1,1):
            for j in range(3):
                ctx.move_to(k*(r*0.9+j*14),r*0.4); ctx.curve_to(k*(r*1.1+j*14),r*1.4,k*(r*0.95+j*14),r*2.2,k*(r*1.2+j*12),r*3.0); ctx.stroke()
    if back_only: ctx.restore(); return
    if c['hair']=='bob':
        ellipse(ctx,0,-4,r*1.18,r*1.12); fill_stroke(ctx,hd,4)
        ctx.rectangle(-r*1.18,-4,r*2.36,r*0.9); setc(ctx,hd); ctx.fill()
    elif c['hair']=='noah':
        ellipse(ctx,0,-8,r*1.12,r*1.08); fill_stroke(ctx,hd,4)
    # ears
    for k in (-1,1):
        ellipse(ctx,k*r*0.98+fx*0.3,r*0.15,13,19); fill_stroke(ctx,c.get('skin',SKIN),3)
    # face
    ctx.move_to(-r,-r*0.1)
    ctx.curve_to(-r,-r*1.12,r,-r*1.12,r,-r*0.1)
    ctx.curve_to(r,r*0.55,r*0.45+fx*0.4,r*0.98,fx*0.5,r*1.04)
    ctx.curve_to(-r*0.45+fx*0.4,r*0.98,-r,r*0.55,-r,-r*0.1)
    ctx.close_path(); fill_stroke(ctx,c.get('skin',SKIN),4)
    # blush
    if blush>0:
        for k in (-1,1):
            g=radgrad(fx+k*r*0.52,r*0.48,0,r*0.3,[(0,(1,0.4,0.55,0.75*blush)),(1,(1,0.4,0.55,0))]); ctx.set_source(g)
            ellipse(ctx,fx+k*r*0.52,r*0.48,r*0.32,r*0.2); ctx.fill()
            if blush>0.5:
                setc(ctx,'#e8507a',blush*0.8); ctx.set_line_width(2.5)
                for j in range(3): ctx.move_to(fx+k*r*0.52-14+j*10,r*0.53); ctx.line_to(fx+k*r*0.52-8+j*10,r*0.42); ctx.stroke()
    # eyes
    ey=r*0.12
    for k in (-1,1):
        ex=fx+k*r*0.38
        draw_eye(ctx,c,ex,ey,r,expr,blink,look,k,face)
    if c.get('zombie'):
        for k in (-1,1):
            ex=fx+k*r*0.38
            ctx.move_to(ex-r*0.16,ey+r*0.22); ctx.curve_to(ex-r*0.05,ey+r*0.3,ex+r*0.05,ey+r*0.3,ex+r*0.16,ey+r*0.22)
            setc(ctx,'#6a4a8a',0.6); ctx.set_line_width(4); ctx.stroke()
        # bandage on cheek
        ctx.save(); ctx.translate(fx-r*0.55,r*0.5); ctx.rotate(-0.4); rrect(ctx,-18,-8,36,16,5); fill_stroke(ctx,'#f4e6d0',2.5)
        setc(ctx,'#c8b090'); ctx.arc(-6,0,1.8,0,6.28); ctx.fill(); ctx.arc(6,0,1.8,0,6.28); ctx.fill(); ctx.restore()
    if c.get('glow'):
        g=c['glow']
        for k in (-1,1):
            ex=fx+k*r*0.38
            gc=hexc(c.get('glow_col','#b8ff2a'))[:3]; ctx.set_source(radgrad(ex,ey,2,r*0.5,[(0,(*gc,0.55*g)),(1,(*gc,0))])); ctx.arc(ex,ey,r*0.5,0,6.28); ctx.fill()
    # brows
    bw=r*0.26
    for k in (-1,1):
        bx=fx+k*r*0.38; by=ey-r*0.48 - (8 if expr in ('wide','surprised') else 0)
        ang=brow*k*0.35
        if expr in ('sad','worried'): ang=-0.35*k
        if expr=='angry' or expr=='determined': ang=0.35*k
        ctx.save(); ctx.translate(bx,by); ctx.rotate(ang)
        ctx.move_to(-bw/2,2); ctx.curve_to(-bw/4,-5,bw/4,-5,bw/2,2)
        ctx.set_line_width(7); ctx.set_line_cap(cairo.LINE_CAP_ROUND); setc(ctx,c['hd']); ctx.stroke(); ctx.restore()
    if c.get('glasses'):
        setc(ctx,'#3a2a2a'); ctx.set_line_width(4)
        for k in (-1,1): rrect(ctx,fx+k*r*0.38-26,ey-22,52,42,10); ctx.stroke()
        ctx.move_to(fx-r*0.38+26,ey-4); ctx.line_to(fx+r*0.38-26,ey-4); ctx.stroke()
    if c.get('sunglasses'):
        for k in (-1,1):
            ctx.move_to(fx+k*r*0.38-30,ey-20); ctx.line_to(fx+k*r*0.38+30,ey-20); ctx.curve_to(fx+k*r*0.38+28,ey+16,fx+k*r*0.38-28,ey+16,fx+k*r*0.38-30,ey-20)
            ctx.set_source(lingrad(0,ey-20,0,ey+16,[(0,'#2a2a3a'),(1,'#050508')])); ctx.fill_preserve(); setc(ctx,'#000'); ctx.set_line_width(3); ctx.stroke()
            setc(ctx,'#ffffff',0.35); ctx.move_to(fx+k*r*0.38-18,ey-14); ctx.line_to(fx+k*r*0.38-6,ey-14); ctx.set_line_width(4); ctx.stroke()
        setc(ctx,'#000'); ctx.set_line_width(4); ctx.move_to(fx-r*0.38+30,ey-16); ctx.line_to(fx+r*0.38-30,ey-16); ctx.stroke()
    # nose
    setc(ctx,c.get('skin_sh',SKIN_SH)); ctx.set_line_width(3); ctx.move_to(fx+face*6+2,r*0.38); ctx.line_to(fx+face*8-3,r*0.47); ctx.stroke()
    # mouth
    mx,my=fx*1.05,r*0.68
    ms=mouth_shape
    if mouth>0.08:
        h=6+mouth*22; w=14+mouth*8
        ctx.move_to(mx-w,my-2); ctx.curve_to(mx-w,my+h,mx+w,my+h,mx+w,my-2); ctx.curve_to(mx+w*0.5,my-5,mx-w*0.5,my-5,mx-w,my-2)
        fill_stroke(ctx,'#8e2a3a',3)
        if h>12: ellipse(ctx,mx,my+h*0.55,w*0.55,h*0.25); setc(ctx,'#ff7f95'); ctx.fill()
    else:
        ctx.set_line_width(4); ctx.set_line_cap(cairo.LINE_CAP_ROUND); setc(ctx,OL)
        if ms=='flat' or expr in ('half','determined'): ctx.move_to(mx-10,my); ctx.line_to(mx+10,my); ctx.stroke()
        elif ms=='frown' or expr in ('sad','worried'): ctx.move_to(mx-12,my+4); ctx.curve_to(mx-4,my-4,mx+4,my-4,mx+12,my+4); ctx.stroke()
        elif ms=='o' or expr in ('wide','surprised'): ellipse(ctx,mx,my+2,8,10); fill_stroke(ctx,'#8e2a3a',3)
        elif ms=='smirk' or expr=='smirk': ctx.move_to(mx-13,my+1); ctx.curve_to(mx-4,my+7,mx+8,my+4,mx+15,my-7); ctx.stroke()
        elif ms=='pout': ctx.move_to(mx-8,my+2); ctx.curve_to(mx-3,my-4,mx+3,my+6,mx+8,my); ctx.stroke()
        elif ms=='grin' or expr=='happy':
            ctx.move_to(mx-18,my-4); ctx.curve_to(mx-10,my+16,mx+10,my+16,mx+18,my-4); ctx.close_path(); fill_stroke(ctx,'#ffffff',3.5)
        else: ctx.move_to(mx-13,my-2); ctx.curve_to(mx-5,my+7,mx+5,my+7,mx+13,my-2); ctx.stroke()
    if c.get('mustache'):
        ctx.move_to(mx,my-12); ctx.curve_to(mx-14,my-18,mx-30,my-10,mx-32,my-2); ctx.curve_to(mx-18,my-8,mx-6,my-6,mx,my-8)
        ctx.curve_to(mx+6,my-6,mx+18,my-8,mx+32,my-2); ctx.curve_to(mx+30,my-10,mx+14,my-18,mx,my-12); fill_stroke(ctx,c['hc'],2.5)
    # front hair
    draw_front_hair(ctx,c,r,fx,t)
    if sweat:
        ctx.move_to(r*0.9,-r*0.5); ctx.curve_to(r*0.75,-r*0.2,r*0.82,-r*0.05,r*0.95,-r*0.08); ctx.curve_to(r*1.08,-r*0.1,r*1.05,-r*0.3,r*0.9,-r*0.5)
        fill_stroke(ctx,'#bfe6ff',3)
    ctx.restore()

def draw_eye(ctx,c,ex,ey,r,expr,blink,look,k,face):
    ew,eh=r*0.17,r*0.22
    if expr=='happy' or blink<0.12:
        ctx.set_line_width(6); ctx.set_line_cap(cairo.LINE_CAP_ROUND); setc(ctx,OL)
        if expr=='happy': ctx.move_to(ex-ew,ey+4); ctx.curve_to(ex-ew*0.5,ey-eh*0.9,ex+ew*0.5,ey-eh*0.9,ex+ew,ey+4)
        else: ctx.move_to(ex-ew,ey); ctx.curve_to(ex-ew*0.5,ey+eh*0.5,ex+ew*0.5,ey+eh*0.5,ex+ew,ey)
        ctx.stroke(); return
    op=blink
    if expr=='half': op*=0.5
    if expr=='smirk': op*=0.78
    if expr in ('wide','surprised'): ew*=1.08; eh*=1.12
    ctx.save(); ctx.translate(ex,ey); ctx.scale(1,max(op,0.05))
    ellipse(ctx,0,0,ew,eh); setc(ctx,'#ffffff'); ctx.fill_preserve(); ctx.save(); ctx.clip()
    lx=look[0]*ew*0.35+face*ew*0.25; ly=look[1]*eh*0.3
    isz=0.55 if expr in ('wide','surprised') else 0.78
    ellipse(ctx,lx,ly+2,ew*isz,eh*isz*1.02)
    ctx.set_source(lingrad(0,-eh,0,eh,[(0,'#1a0a10'),(0.35,c['eye']),(1,'#f0a080' if c['eye']!='#222222' else '#444444')])); ctx.fill()
    ellipse(ctx,lx,ly+3,ew*isz*0.48,eh*isz*0.5); setc(ctx,'#16080c'); ctx.fill()
    setc(ctx,'#ffffff'); ellipse(ctx,lx-ew*0.28,ly-eh*0.3,ew*0.24,eh*0.2); ctx.fill()
    ellipse(ctx,lx+ew*0.25,ly+eh*0.35,ew*0.1,eh*0.08); ctx.fill()
    ctx.restore()
    ctx.set_line_width(3); setc(ctx,OL); ellipse(ctx,0,0,ew,eh); ctx.stroke()
    # upper lash
    ctx.move_to(-ew*1.15,-eh*0.25); ctx.curve_to(-ew*0.6,-eh*1.25,ew*0.6,-eh*1.25,ew*1.15,-eh*0.3)
    ctx.set_line_width(8 if c.get('lashes') else 6); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    if c.get('lashes'):
        ctx.move_to(k*ew*1.1,-eh*0.35); ctx.line_to(k*ew*1.45,-eh*0.7); ctx.set_line_width(5); ctx.stroke()
    ctx.restore()

def draw_front_hair(ctx,c,r,fx,t):
    hc,hd,hh=c['hc'],c['hd'],c['hh']; st=c['hair']
    if st=='noah':
        pts=[]
        n=15
        for i in range(n+1):
            u=i/n; ang=math.pi*(0.98+u*1.04)
            rr=r*(1.32 if i%2==0 else 1.06)
            jit=math.sin(i*2.3)*0.08
            pts.append((math.cos(ang+jit)*rr+fx*0.2,math.sin(ang+jit)*rr*0.95-r*0.12))
        # bangs across forehead
        bang=[(r*1.02,-r*0.05),(r*0.78,-r*0.3),(r*0.62,r*0.02),(r*0.38,-r*0.38),(r*0.22,-r*0.02),(0.0,-r*0.42),(-r*0.18,r*0.0),(-r*0.38,-r*0.36),(-r*0.6,0.0),(-r*0.78,-r*0.3),(-r*1.04,-r*0.02)]
        bang=[(bx+fx*0.5,by) for bx,by in bang]
        ctx.move_to(*pts[0])
        for p in pts[1:]: ctx.line_to(*p)
        for p in bang: ctx.line_to(*p)
        ctx.close_path()
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_source(lingrad(0,-r*1.3,0,0,[(0,hh),(0.45,hc),(1,hd)])); ctx.fill_preserve(); ctx.set_line_width(4.5); setc(ctx,OL); ctx.stroke()
        setc(ctx,hh,0.8); ctx.set_line_width(5)
        for a in (-0.6,-0.2,0.25):
            ctx.move_to(math.sin(a)*r*0.4+fx*0.3,-r*0.95); ctx.curve_to(math.sin(a)*r*0.5,-r*0.75,math.sin(a)*r*0.55,-r*0.6,math.sin(a)*r*0.6,-r*0.5); ctx.stroke()
        # side spikes
        for k in (-1,1):
            ctx.move_to(k*r*0.95,-r*0.3); ctx.line_to(k*r*1.22,r*0.15); ctx.line_to(k*r*0.98,r*0.05); ctx.line_to(k*r*1.08,r*0.45); ctx.line_to(k*r*0.9,r*0.3); ctx.close_path(); fill_stroke(ctx,hc,4)
    elif st=='emma':
        # top cap
        ctx.move_to(-r*1.06,r*0.15); ctx.curve_to(-r*1.25,-r*1.25,r*1.25,-r*1.25,r*1.06,r*0.15)
        ctx.curve_to(r*0.9,-r*0.25,r*0.6,-r*0.45,r*0.4,-r*0.42)
        ctx.curve_to(r*0.35,-r*0.15,r*0.15,-r*0.05,-r*0.05,0.0+0)
        ctx.curve_to(-r*0.05,-r*0.25,-r*0.15,-r*0.4,-r*0.25,-r*0.45)
        ctx.curve_to(-r*0.45,-r*0.2,-r*0.6,-r*0.05,-r*0.82,r*0.05)
        ctx.curve_to(-r*0.9,r*0.1,-r*1.0,r*0.15,-r*1.06,r*0.15)
        ctx.close_path()
        ctx.set_source(lingrad(0,-r*1.2,0,r*0.2,[(0,hh),(0.5,hc),(1,hd)])); ctx.fill_preserve(); ctx.set_line_width(4.5); setc(ctx,OL); ctx.stroke()
        setc(ctx,hh,0.7); ctx.set_line_width(5); ctx.move_to(-r*0.5,-r*0.85); ctx.curve_to(-r*0.2,-r*0.95,r*0.2,-r*0.95,r*0.45,-r*0.85); ctx.stroke()
        # side locks
        for k in (-1,1):
            sw=math.sin(t*1.6+k)*5
            ctx.move_to(k*r*1.0,-r*0.3); ctx.curve_to(k*r*1.15,r*0.5,k*(r*0.85+sw),r*1.0,k*(r*1.05+sw),r*1.6)
            ctx.curve_to(k*(r*0.8+sw),r*1.4,k*r*0.82,r*0.9,k*r*0.8,r*0.2); ctx.close_path(); fill_stroke(ctx,hc,4)
        # bow
        bc=c.get('bow')
        if bc:
            bx,by=r*0.72,-r*0.88
            for k in (-1,1):
                ctx.move_to(bx,by); ctx.curve_to(bx+k*r*0.55,by-r*0.6,bx+k*r*0.75,by+r*0.1,bx,by)
                fill_stroke(ctx,bc,4)
            for k in (-1,1):
                ctx.move_to(bx,by); ctx.line_to(bx+k*r*0.25,by+r*0.55); ctx.line_to(bx+k*r*0.08,by+r*0.5); ctx.close_path(); fill_stroke(ctx,bc,3.5)
            ellipse(ctx,bx,by,13,12); fill_stroke(ctx,'#ff7cc4',3.5)
    elif st=='bob':
        ctx.move_to(-r*1.12,r*0.6); ctx.curve_to(-r*1.3,-r*1.3,r*1.3,-r*1.3,r*1.12,r*0.6); ctx.line_to(r*0.85,r*0.6)
        ctx.curve_to(r*0.9,0,r*0.6,-r*0.3,0,-r*0.32); ctx.curve_to(-r*0.6,-r*0.3,-r*0.9,0,-r*0.85,r*0.6); ctx.close_path()
        ctx.set_source(lingrad(0,-r,0,r*0.6,[(0,hh),(0.5,hc),(1,hd)])); ctx.fill_preserve(); ctx.set_line_width(4.5); setc(ctx,OL); ctx.stroke()
    elif st=='gray':
        for k in (-1,1):
            ctx.move_to(k*r*0.95,-r*0.55); ctx.curve_to(k*r*1.2,-r*0.3,k*r*1.15,r*0.1,k*r*0.98,r*0.25); ctx.curve_to(k*r*0.95,0,k*r*0.9,-r*0.3,k*r*0.95,-r*0.55); fill_stroke(ctx,hc,3.5)
        ctx.move_to(-r*0.6,-r*0.82); ctx.curve_to(-r*0.2,-r*1.0,r*0.3,-r*1.0,r*0.6,-r*0.82); ctx.curve_to(r*0.2,-r*0.9,-r*0.2,-r*0.9,-r*0.6,-r*0.82); fill_stroke(ctx,hc,3)
    elif st=='slick':
        ctx.move_to(-r*1.02,-r*0.05); ctx.curve_to(-r*1.15,-r*1.2,r*1.15,-r*1.25,r*1.02,-r*0.05)
        ctx.curve_to(r*0.9,-r*0.45,r*0.4,-r*0.6,-r*0.2,-r*0.62); ctx.curve_to(-r*0.6,-r*0.6,-r*0.9,-r*0.4,-r*1.02,-r*0.05); ctx.close_path()
        ctx.set_source(lingrad(0,-r,0,0,[(0,hh),(0.4,hc),(1,hd)])); ctx.fill_preserve(); ctx.set_line_width(4.5); setc(ctx,OL); ctx.stroke()
        setc(ctx,hh,0.5); ctx.set_line_width(4)
        for j in range(3): ctx.move_to(-r*0.6+j*r*0.35,-r*0.75); ctx.curve_to(-r*0.3+j*r*0.35,-r*0.95,r*0.0+j*r*0.35,-r*0.95,r*0.3+j*r*0.3,-r*0.8); ctx.stroke()
    elif st=='blond':
        ctx.move_to(-r*1.02,r*0.0); ctx.curve_to(-r*1.25,-r*1.3,r*1.1,-r*1.4,r*1.08,-r*0.1)
        ctx.line_to(r*0.8,-r*0.45); ctx.curve_to(r*0.3,-r*0.2,-r*0.3,-r*0.35,-r*0.55,-r*0.6); ctx.curve_to(-r*0.7,-r*0.3,-r*0.9,-r*0.1,-r*1.02,0); ctx.close_path()
        ctx.set_source(lingrad(0,-r,0,0,[(0,hh),(0.5,hc),(1,hd)])); ctx.fill_preserve(); ctx.set_line_width(4.5); setc(ctx,OL); ctx.stroke()
CHARS['noah_run']=dict(CHARS['noah'],top='tank',tc='#2141c4',td='#14287f',pants='#14287f',legs='shorts',shoe='#ff4fae',sock='#ffffff',bib='4')
CHARS['sienna']=dict(hair='bob',hc='#f2e6ff',hd='#b8a0d8',hh='#ffffff',eye='#5a3a9a',top='sweater',tc='#9a4af0',td='#6a2ab8',
             pants='#2a1a4a',shoe='#ffffff',legs='skirt',sock='#2a1a4a',h=0.98,lashes=True)
CHARS['reporter']=dict(hair='slick',hc='#5a3a2a',hd='#3a2214',hh='#8a6a4a',eye='#3a2a1a',top='coat',tc='#4a5a7a',td='#2a3a5a',shirt='#ffffff',
             pants='#2a2a3a',shoe='#111111',legs='pants',h=1.04,tie='#c83a3a')
CHARS['mom']=dict(hair='bob',hc='#c8642a',hd='#8a3a14',hh='#e88a4a',eye='#5a2a1a',top='sweater',tc='#7a9ad8',td='#4a6ab0',
             pants='#4a3a5a',shoe='#3a2a20',legs='pants',h=1.08,lashes=True)
CHARS['kid']=dict(CHARS['noah'],hair='blond',hc='#3a2a1a',hd='#1a100a',hh='#6a4a2a',top='tank',tc='#ff8a2a',td='#c85a10',pants='#2a2a3a',legs='shorts',shoe='#ffffff',bib='9',skin='#c8865a',skin_sh='#a86a40')
_R=[('#e83a3a','#2a1a10','#8a5a3a','#6a3a20',None,'1'),('#2aa84a','#1a1a1a','#f0c8a0','#d8a880','short','2'),('#f0c020','#3a2a1a','#a8683a','#884a20',None,'3'),
    ('#ffffff','#e8c040','#ffe0c8','#f5bfa3','blond','5'),('#1a1a2a','#1a1a1a','#6a3a20','#4a2410',None,'6'),('#e86ac0','#5a2a1a','#ffd8b8','#f0b898','blond','7'),('#2ac8e8','#1a1a1a','#d8a070','#b88050',None,'8')]
for i,(tc,hc,sk,ss,_h,b) in enumerate(_R):
    CHARS[f'runner{i}']=dict(hair='slick' if i%2 else 'blond',hc=hc,hd=hc,hh=hc,eye='#2a1a10',top='tank',tc=tc,td=tc,pants='#1a1a2a',legs='shorts',
         shoe='#ffffff',sock='#ffffff',h=1.0,skin=sk,skin_sh=ss,bib=b)
CHARS['noah_pale']=dict(CHARS['noah'],skin='#ece6dc',skin_sh='#cfc6b8',eye='#4a8a3a',glow=0.3)
CHARS['noah_z']=dict(CHARS['noah'],skin='#a6d88e',skin_sh='#7cb46a',eye='#b8ff2a',glow=1.0,zombie=True,tc='#1e3aa8',td='#122670')
CHARS['noah_zh']=dict(CHARS['noah_z'],sunglasses=True,glow=0)
CHARS['hazmat']=dict(hair='bob',hc='#f2d020',hd='#c8a810',hh='#fff27a',eye='#222222',top='coat',tc='#f2d020',td='#c8a810',shirt='#f2d020',
             pants='#f2d020',shoe='#222222',legs='pants',h=1.06,sunglasses=True,tie=None)
CHARS['guard']=dict(CHARS['reporter'],tc='#2a3a5a',td='#1a2a40',hc='#3a2a1a',hd='#1a100a',hh='#5a4a3a',tie='#1a1a2a')

CHARS['nate']=dict(CHARS['noah'],tc='#26262e',td='#101016',shoe='#1a1a1a',pants='#3a3a4a')
CHARS['noah_wet']=dict(CHARS['noah'],hd='#7a200a',tc='#1a35a8')
CHARS['emma_glow']=dict(CHARS['emma'],eye='#1aa8e8',glow=0.9,glow_col='#5ae0ff')
CHARS['noah_glow']=dict(CHARS['noah'],eye='#1aa8e8',glow=0.9,glow_col='#5ae0ff')
CHARS['noah_scarf']=dict(CHARS['noah'])
CHARS['vale']=dict(hair='bob',hc='#2a2230',hd='#120c18',hh='#5a4a66',eye='#3a2a4a',top='coat',tc='#f2f4f8',td='#c4cad6',shirt='#5ab0c8',
                   pants='#3a4252',shoe='#2a2a2a',legs='pants',h=1.06,lashes=True,glasses=True)
CHARS['sci']=dict(hair='slick',hc='#5a4a3a',hd='#3a2a1a',hh='#8a7a6a',eye='#2a2a2a',top='coat',tc='#f2f4f8',td='#c4cad6',shirt='#9ab0c8',
                  pants='#3a4252',shoe='#2a2a2a',legs='pants',h=1.04,glasses=True,tie='#2a5a8a')
CHARS['noah_dark']=dict(CHARS['noah'],eye='#ff2a3a',glow=1.0,glow_col='#ff2a3a')
CHARS['noah_tank']=dict(CHARS['noah'],skin='#d8ecec',skin_sh='#b0cccc')
