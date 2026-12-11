import subprocess, re
import timeline as T
F='/root/.fonts/fredoka-latin-700-normal.ttf'
cuts=[0,99.13,209.52,279.02,T.TOTAL]
subt=["HOOK & DAY 1","DAY 2","DAY 3","THE FINALE"]
def ts(x):
    ms=int(round(x*1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
srt=open('final.en.srt').read().strip().split('\n\n')
cues=[]
for b in srt:
    l=b.split('\n'); a,c=l[1].split(' --> ')
    p=lambda s:(lambda h,m,r:int(h)*3600+int(m)*60+float(r.replace(',','.')))(*s.split(':'))
    cues.append((p(a),p(c),'\n'.join(l[2:])))
for i in range(4):
    a,b=cuts[i],cuts[i+1]; d=b-a; n=i+1
    vf=(f"drawbox=x=0:y=40:w=iw:h=0:color=black@0,"
        f"drawtext=fontfile={F}:text='PART {n}':fontsize=64:fontcolor=white:borderw=6:bordercolor=0x0a2010:x=60:y=50:alpha='if(lt(t,0.3),t/0.3,if(lt(t,3.5),1,max(0,1-(t-3.5)/0.5)))',"
        f"drawtext=fontfile={F}:text='{subt[i]}':fontsize=36:fontcolor=0x9aff5a:borderw=5:bordercolor=0x0a2010:x=64:y=125:alpha='if(lt(t,0.3),t/0.3,if(lt(t,3.5),1,max(0,1-(t-3.5)/0.5)))'")
    if n<4:
        vf+=(f",drawbox=x=0:y=0:w=iw:h=ih:color=black@0.55:t=fill:enable='gte(t,{d-2.5})'"
             f",drawtext=fontfile={F}:text='TO BE CONTINUED…':fontsize=90:fontcolor=0x9aff5a:borderw=8:bordercolor=0x0a2010:x=(w-tw)/2:y=(h-th)/2-60:enable='gte(t,{d-2.5})':alpha='min(1,(t-{d-2.5})/0.4)'"
             f",drawtext=fontfile={F}:text='Part {n+1} coming next':fontsize=44:fontcolor=white:borderw=5:bordercolor=0x0a2010:x=(w-tw)/2:y=(h-th)/2+50:enable='gte(t,{d-2.2})':alpha='min(1,(t-{d-2.2})/0.4)'")
    af=f"afade=t=in:d=0.3,afade=t=out:st={d-0.8}:d=0.8"
    out=f"parts/zombie-crush-part-{n}.mp4"
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(a),'-i','final.mp4','-t',str(d),'-vf',vf,'-af',af,
        '-c:v','libx264','-crf','24','-preset','slow','-tune','animation','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out],check=True)
    k=0; o=[]
    for (x,y,t) in cues:
        if y<=a or x>=b: continue
        k+=1; o.append(f"{k}\n{ts(max(0,x-a))} --> {ts(min(d,y-a))}\n{t}")
    open(f"parts/zombie-crush-part-{n}.en.srt",'w').write('\n\n'.join(o)+'\n')
    print(n, round(d,1), k)
