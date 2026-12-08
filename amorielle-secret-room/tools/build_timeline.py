"""Turn src/script.json + src/voiceDurations.json into src/timeline.json.

Every scene, line and sound cue gets an absolute start time (seconds), so the
visuals, subtitles, lip-sync, SFX and music all share one clock.
Usage: python3 tools/build_timeline.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
VOL = {  # mix level per sound (secret-room episode)
    "hall_night": 0.3, "classroom": 0.22, "secret_room": 0.3, "hallway_day": 0.3,
    "creak": 0.5, "flicker": 0.35, "run_steps": 0.5, "whoosh": 0.5, "pencil": 0.4, "sparkle": 0.45,
    "scrape": 0.5, "reveal": 0.5, "sting": 0.5, "heartbeat": 0.5, "slam": 0.75, "alarm_low": 0.3,
    "boot": 0.45, "beep": 0.4, "drawer": 0.5, "click": 0.5, "clock": 0.5, "ticking": 0.35,
    "rumble": 0.5, "drone": 0.4, "bang": 0.7, "light": 0.5, "locker": 0.5, "record": 0.55, "hit": 0.6,
}


def main():
    script = json.load(open(os.path.join(ROOT, "src", "script.json")))
    durs = json.load(open(os.path.join(ROOT, "src", "voiceDurations.json")))
    t = 0.0
    scenes, sfx = [], []
    for sc in script["scenes"]:
        start = t
        cur = start + sc.get("intro", 0.5)
        lines = []
        for ln in sc["lines"]:
            ls = cur + ln.get("pre", 0.25)
            le = ls + durs[ln["id"]]
            lines.append({"id": ln["id"], "who": ln["who"], "text": ln["text"], "start": round(ls, 3), "end": round(le, 3)})
            for c in ln.get("sfx", []):
                sfx.append({"id": c["id"], "at": round(ls + c["at"], 3), "vol": c.get("vol", VOL.get(c["id"], 0.5)), **({"len": c["len"]} if "len" in c else {})})
            cur = le
        end = cur + sc.get("outro", 0.5)
        for c in sc.get("sfx", []):
            entry = {"id": c["id"], "at": round(start + c["at"], 3), "vol": c.get("vol", VOL.get(c["id"], 0.5))}
            if "len" in c:
                entry["len"] = round(min(c["len"], end - start - c["at"]), 3)
            sfx.append(entry)
        scenes.append({"id": sc["id"], "name": sc["name"], "mood": sc["mood"], "start": round(start, 3), "end": round(end, 3), "lines": lines})
        t = end
    sfx = [s for s in sfx if s["vol"] > 0]
    sfx.sort(key=lambda s: s["at"])
    out = {"fps": FPS, "durationSec": round(t, 3), "scenes": scenes, "sfx": sfx}
    json.dump(out, open(os.path.join(ROOT, "src", "timeline.json"), "w"), indent=1)
    for s in scenes:
        print(f"{s['id']:16s} {s['start']:7.2f} → {s['end']:7.2f}  ({s['end'] - s['start']:.1f}s)")
    print(f"TOTAL {t:.1f}s  ({int(t // 60)}:{int(t % 60):02d})")


if __name__ == "__main__":
    main()
