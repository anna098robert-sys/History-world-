import cairo, sys, os, math, subprocess, numpy as np
import lib; lib.text=lambda *a,**k: None; lib.text_width=lambda *a,**k: 0  # no on-screen text in this episode
from lib import *
import timeline as TL
import shots7 as shots
FPS=TL.FPS
def draw_subs(ctx,t):
    cur=[s for s in TL.SUBS if s[0]<=t<s[1]]
    if not cur: return
    s,e,txt,sp=cur[-1]
    a=min(1,(t-s)/0.12,(e-t)/0.12)
    size=44; maxw=1500
    words=txt.split(); lines=[]; buf=''
    for w in words:
        if text_width(ctx,(buf+' '+w).strip(),size)>maxw: lines.append(buf); buf=w
        else: buf=(buf+' '+w).strip()
    lines.append(buf)
    y0=1040-(len(lines)-1)*56
    col=(1,1,1) if sp in ('N',) else ((1,0.85,0.95) if sp=='E' else ((0.75,0.88,1) if sp in ('NO','NT') else (1,0.95,0.75)))
    for i,l in enumerate(lines):
        text(ctx,l,W/2,y0+i*56,size,(*col,a),outline=(0.08,0.02,0.12,0.92*a),olw=9)
def find_shot(t):
    for s in TL.SHOTS:
        if s['start']<=t<s['end']: return s
    return TL.SHOTS[-1]
def frame(t,surf=None):
    surf=surf or cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); ctx=cairo.Context(surf)
    ctx.set_source_rgb(0,0,0); ctx.paint()
    s=find_shot(t); lt=t-s['start']
    ctx.save(); shots.S[s['name']](ctx,t,lt,s['dur']); ctx.restore()
    if t<TL.LEAD-0.3: pass
    if os.environ.get('BURN_SUBS'): draw_subs(ctx,t)
    return surf
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='stills':
        os.makedirs('stills',exist_ok=True)
        for s in TL.SHOTS:
            t=s['start']+s['dur']*0.6
            frame(t).write_to_png(f"stills/{s['name']}_{int(s['start']):03d}.png")
    elif mode=='seg':
        f0,f1,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
            '-c:v','libx264','-preset','medium','-tune','animation','-crf','21','-pix_fmt','yuv420p','-g','48',out],stdin=subprocess.PIPE)
        surf=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H)
        for f in range(f0,f1):
            frame(f/FPS,surf); surf.flush(); p.stdin.write(bytes(surf.get_data()))
        p.stdin.close(); p.wait()
