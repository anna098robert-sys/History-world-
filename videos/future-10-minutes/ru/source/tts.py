import json, numpy as np, soundfile as sf, os, subprocess
from script import LINES, VOICES
os.makedirs("lines",exist_ok=True)
out=[]
for i,(sp,txt,shot) in enumerate(LINES):
    if sp=="-": out.append({"i":i,"dur":0}); continue
    v,r,p=VOICES[sp]
    txt=txt.replace("Amorielle","Аморьель").replace("P.S.","Постскриптум.")
    subprocess.run(["RHVoice-test","-p",v,"-r",str(r),"-t",str(p),"-R","24000","-o","/tmp/_l.wav"],input=txt.encode(),check=True,capture_output=True)
    a,sr=sf.read("/tmp/_l.wav")
    if a.ndim>1: a=a.mean(1)
    a=a/max(1e-6,np.abs(a).max())*0.8
    th=0.01; nz=np.where(np.abs(a)>th)[0]; a=a[max(0,nz[0]-240):nz[-1]+2400]
    sf.write(f"lines/{i:03d}.wav",a,sr)
    out.append({"i":i,"dur":len(a)/sr})
    print(i,sp,round(len(a)/sr,2),flush=True)
json.dump(out,open("durs.json","w"))
print("total speech",sum(o["dur"] for o in out))
