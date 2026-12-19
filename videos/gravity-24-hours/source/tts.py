import json, numpy as np, soundfile as sf, os
from kokoro_onnx import Kokoro
from script import LINES, VOICES
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin")
os.makedirs("lines",exist_ok=True)
out=[]
for i,(sp,txt,shot) in enumerate(LINES):
    if sp=="-": out.append({"i":i,"dur":0}); continue
    v,s=VOICES[sp]
    a,sr=k.create(txt,voice=v,speed=s,lang="en-us")
    # trim silence
    th=0.01; nz=np.where(np.abs(a)>th)[0]; a=a[max(0,nz[0]-240):nz[-1]+2400]
    sf.write(f"lines/{i:03d}.wav",a,sr)
    out.append({"i":i,"dur":len(a)/sr})
    print(i,sp,round(len(a)/sr,2),flush=True)
json.dump(out,open("durs.json","w"))
print("total speech",sum(o["dur"] for o in out))
