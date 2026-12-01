"""Timeline (src/timeline.json): scene lengths from the brief (4:00), narration placed inside each scene."""
import json, os, subprocess, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = {"hook": 25, "egypt": 30, "corridor": 18, "door": 22, "chamber": 40, "knock": 28, "mouse": 27, "dark": 22, "escape": 28}
VO_OFF = {"hook": 0.3, "egypt": 2.0, "corridor": 3.0, "door": 0.8, "chamber": 4.0, "knock": 2.5, "mouse": 1.5, "dark": 3.0, "escape": 1.0}
meta = json.load(open(os.path.join(ROOT, "public/vo/timing.json")))
shots, t = [], 0.0
for m in meta:
    off = VO_OFF[m["id"]]
    d = round(max(TARGET[m["id"]], off + m["dur"] + 0.3), 3)
    shots.append({"id": m["id"], "start": round(t, 4), "dur": d, "vo": f"vo/{m['id']}.mp3", "voOff": off, "voDur": round(m["dur"], 4),
                  "sents": [[round(a + off, 4), round(b + off, 4), s] for a, b, s in m["sents"]]})
    t += d
json.dump({"fps": 30, "total": round(t, 4), "frames": int(round(t * 30)), "shots": shots}, open(os.path.join(ROOT, "src/timeline.json"), "w"), indent=1)
for w in glob.glob(os.path.join(ROOT, "public/vo/*.wav")):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-c:a", "libmp3lame", "-b:a", "160k", w[:-4] + ".mp3"], check=True)
print(f"{t:.1f}s")
