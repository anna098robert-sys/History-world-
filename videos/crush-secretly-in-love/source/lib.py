import cairo, math, random
W,H=1920,1080
OL=(0.16,0.08,0.19)  # outline color
def hexc(h,a=1.0):
    h=h.lstrip('#')
    if len(h)==3: h=''.join(ch*2 for ch in h)
    return (int(h[0:2],16)/255,int(h[2:4],16)/255,int(h[4:6],16)/255,a)
def setc(ctx,c,a=None):
    if isinstance(c,str): c=hexc(c)
    if len(c)==3: c=(*c,1.0)
    if a is not None: c=(c[0],c[1],c[2],a)
    ctx.set_source_rgba(*c)
def lerp(a,b,t): return a+(b-a)*t
def clamp(x,a=0,b=1): return max(a,min(b,x))
def ease(t): t=clamp(t); return t*t*(3-2*t)
def ease_out(t): t=clamp(t); return 1-(1-t)**3
def fill_stroke(ctx,fill,lw=4,stroke=OL):
    setc(ctx,fill); ctx.fill_preserve(); ctx.set_line_width(lw); setc(ctx,stroke); ctx.stroke()
def ellipse(ctx,x,y,rx,ry,rot=0):
    ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(max(rx,0.01),max(ry,0.01)); ctx.arc(0,0,1,0,2*math.pi); ctx.restore()
def rrect(ctx,x,y,w,h,r):
    r=min(r,w/2,h/2)
    ctx.new_sub_path(); ctx.arc(x+w-r,y+r,r,-math.pi/2,0); ctx.arc(x+w-r,y+h-r,r,0,math.pi/2)
    ctx.arc(x+r,y+h-r,r,math.pi/2,math.pi); ctx.arc(x+r,y+r,r,math.pi,1.5*math.pi); ctx.close_path()
def lingrad(x0,y0,x1,y1,stops):
    g=cairo.LinearGradient(x0,y0,x1,y1)
    for o,c in stops:
        c=hexc(c) if isinstance(c,str) else c
        if len(c)==3: c=(*c,1)
        g.add_color_stop_rgba(o,*c)
    return g
def radgrad(x,y,r0,r1,stops):
    g=cairo.RadialGradient(x,y,r0,x,y,r1)
    for o,c in stops:
        c=hexc(c) if isinstance(c,str) else c
        if len(c)==3: c=(*c,1)
        g.add_color_stop_rgba(o,*c)
    return g
def smooth_poly(ctx,pts,closed=True,tension=0.5):
    """Catmull-Rom through pts"""
    n=len(pts)
    if closed: P=[pts[-1]]+pts+[pts[0],pts[1]]
    else: P=[pts[0]]+pts+[pts[-1]]
    ctx.move_to(*pts[0])
    rng=n if closed else n-1
    for i in range(1,rng+1):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        c1=(p1[0]+(p2[0]-p0[0])*tension/3,p1[1]+(p2[1]-p0[1])*tension/3)
        c2=(p2[0]-(p3[0]-p1[0])*tension/3,p2[1]-(p3[1]-p1[1])*tension/3)
        ctx.curve_to(*c1,*c2,*p2)
    if closed: ctx.close_path()
def text(ctx,s,x,y,size,color='#ffffff',font="Nunito ExtraLight",bold=True,align='center',outline=None,olw=8,italic=False):
    ctx.select_font_face(font,cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    xb,yb,w,h,xa,ya=ctx.text_extents(s)
    if align=='center': x0=x-xa/2
    elif align=='right': x0=x-xa
    else: x0=x
    ctx.move_to(x0,y); ctx.text_path(s)
    if outline:
        setc(ctx,outline); ctx.set_line_width(olw); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
    setc(ctx,color); ctx.fill()
    return xa
def text_width(ctx,s,size,font="Nunito ExtraLight",bold=True):
    ctx.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size); return ctx.text_extents(s)[4]
def heart(ctx,x,y,s):
    ctx.move_to(x,y+s*0.35)
    ctx.curve_to(x-s*1.1,y-s*0.35,x-s*0.5,y-s*1.05,x,y-s*0.45)
    ctx.curve_to(x+s*0.5,y-s*1.05,x+s*1.1,y-s*0.35,x,y+s*0.35); ctx.close_path()
def star4(ctx,x,y,s):
    ctx.move_to(x,y-s); ctx.curve_to(x+s*0.12,y-s*0.12,x+s*0.12,y-s*0.12,x+s,y)
    ctx.curve_to(x+s*0.12,y+s*0.12,x+s*0.12,y+s*0.12,x,y+s)
    ctx.curve_to(x-s*0.12,y+s*0.12,x-s*0.12,y+s*0.12,x-s,y)
    ctx.curve_to(x-s*0.12,y-s*0.12,x-s*0.12,y-s*0.12,x,y-s); ctx.close_path()

# ---------------- particles -----------------
class Petals:
    def __init__(self,n=60,seed=1,area=(0,0,W,H),size=(8,16),speed=(50,110),color='#ffb7d9'):
        R=random.Random(seed); self.p=[]
        for i in range(n):
            self.p.append(dict(x=R.uniform(area[0]-200,area[2]),y=R.uniform(area[1]-200,area[3]),s=R.uniform(*size),
              v=R.uniform(*speed),sw=R.uniform(20,60),f=R.uniform(0.3,0.9),ph=R.uniform(0,6.28),rot=R.uniform(0.5,2.5),
              c=R.choice([color,'#ff9fcf','#ffd1e8','#ff86c2'])))
        self.area=area
    def draw(self,ctx,t,alpha=1.0,wind=40):
        x0,y0,x1,y1=self.area; hh=(y1-y0)+300; ww=(x1-x0)+400
        for p in self.p:
            y=(p['y']+p['v']*t-y0)%hh+y0-150
            x=(p['x']+wind*t+math.sin(t*p['f']+p['ph'])*p['sw']-x0)%ww+x0-200
            a=t*p['rot']+p['ph']; sq=abs(math.cos(t*p['f']*2+p['ph']))*0.7+0.3
            ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(1,sq)
            ctx.move_to(-p['s'],0); ctx.curve_to(-p['s']*0.4,-p['s']*0.7,p['s']*0.6,-p['s']*0.6,p['s'],0)
            ctx.curve_to(p['s']*0.6,p['s']*0.6,-p['s']*0.4,p['s']*0.7,-p['s'],0)
            setc(ctx,p['c'],0.9*alpha); ctx.fill(); ctx.restore()
def stars(ctx,t,n=160,seed=3,area=(0,0,W,560),alpha=1):
    R=random.Random(seed)
    for i in range(n):
        x=R.uniform(area[0],area[2]); y=R.uniform(area[1],area[3])**1.0; s=R.uniform(0.8,2.6); ph=R.uniform(0,6.28)
        tw=0.55+0.45*math.sin(t*R.uniform(1,3)+ph)
        setc(ctx,'#ffffff',alpha*tw*R.uniform(0.5,1)); ctx.arc(x,y,s,0,6.283); ctx.fill()
        if s>2.3:
            setc(ctx,'#ffffff',alpha*tw*0.8); star4(ctx,x,y,s*4); ctx.fill()
def sparkles(ctx,t,cx,cy,rad,n=10,seed=5,color='#ffffff',alpha=1):
    R=random.Random(seed)
    for i in range(n):
        a=R.uniform(0,6.28); r=R.uniform(0.3,1)*rad; ph=R.uniform(0,6.28); sp=R.uniform(2,4)
        k=max(0,math.sin(t*sp+ph))
        if k<=0: continue
        setc(ctx,color,alpha*k); star4(ctx,cx+math.cos(a)*r,cy+math.sin(a)*r,4+10*k); ctx.fill()
def vignette(ctx,strength=0.55,color=(0.05,0.0,0.12)):
    g=radgrad(W/2,H/2,H*0.35,H*1.05,[(0,(*color,0)),(1,(*color,strength))]); ctx.set_source(g); ctx.paint()
