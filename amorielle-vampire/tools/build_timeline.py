"""Turn src/script.json + src/voiceDurations.json into src/timeline.json.

Every scene, line and sound cue gets an absolute start time (seconds), so the
visuals, subtitles, lip-sync, SFX and music all share one clock.
Usage: python3 tools/build_timeline.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
VOL = {  # default mix level per sound effect (vampire episode)
    "amb_roof": 0.4, "amb_library": 0.35, "amb_night": 0.35, "amb_tower": 0.4, "amb_dawn": 0.35, "amb_bedroom": 0.3,
    "hit": 0.7, "bats": 0.45, "glow": 0.4, "crossbow_load": 0.5, "flicker": 0.45, "pencils": 0.5, "catch": 0.45,
    "shimmer": 0.4, "wrapper": 0.45, "dun": 0.55, "shutter": 0.55, "frost": 0.45, "slurp": 0.5, "dust": 0.45,
    "steps": 0.5, "clang": 0.7, "reveal": 0.6, "bong": 0.7, "thwack": 0.75, "whoosh_big": 0.6, "clash": 0.55,
    "spark": 0.55, "batswarm": 0.6, "sizzle": 0.4, "buzz": 0.6, "chime": 0.5,
    "cafe": 0.35, "school": 0.35, "city": 0.3, "mall": 0.3, "party": 0.3, "night": 0.35, "birds": 0.35,
    "whoosh": 0.5, "slam": 0.8, "money": 0.6, "zoom": 0.6, "surprise": 0.6, "scratch": 0.8, "rewind": 0.6,
    "sparkle": 0.45, "pop": 0.5, "ding": 0.5, "heartbeat": 0.6, "boing": 0.5, "curtain": 0.5, "buzzer": 0.45,
    "giggle": 0.0, "gasp": 0.0, "typing": 0.5, "notify": 0.6, "doors": 0.7, "dramatic": 0.6, "sting": 0.6,
    "paper": 0.6, "mystery": 0.55, "door": 0.55, "firework": 0.6, "thud": 0.8, "whooshheart": 0.6,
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
