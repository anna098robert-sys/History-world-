"""Original cinematic score + siege sound design (public/audio/bed.mp3), ducked under the narration.
Everything is synthesised in tools/audio_lib.py; no samples or copyrighted material."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio_lib import *  # noqa
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src/timeline.json")))
S = {s["id"]: s for s in TL["shots"]}
TOTAL = TL["total"]
out = np.zeros(int((TOTAL + 3) * SR)); music = np.zeros_like(out); amb = np.zeros_like(out); vo = np.zeros_like(out)
def at(sid, t, x, g=1.0): place(out, x, S[sid]["start"] + t, g)
def cue(sid, txt, frac=None):
    for a, b, s in S[sid]["sents"]:
        if txt in s: return a if frac is None else a + (b - a) * frac
    raise KeyError(f"{sid}: {txt}")
def span(a_id, b_id): return S[a_id]["start"], S[b_id]["start"] + S[b_id]["dur"]
def rumble(d, f=60):
    t = tt(d); x = lp(rng.standard_normal(len(t)), f) * 6
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t)) * np.minimum(1, t * 3) * np.minimum(1, (d - t) * 2)
def cannon(): return mx(sfx_boom() * 1.4, kick(0.8), noise_burst(1.8, 50, 1500, 2.2) * 1.3)
def crash(): return mx(sfx_crunch() * 1.2, noise_burst(1.2, 200, 4000, 3) * 0.8, sfx_thud())
def clash():
    t = tt(0.5); f = rng.uniform(1800, 2600)
    return mx((np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t * 9) * 0.5, noise_burst(0.08, 2000, 8000, 50) * 0.5)
def march(d, bpm=110):
    o = np.zeros(int(d * SR)); k = 0
    while k * 60 / bpm < d - 0.2: place(o, sfx_step() * (1.0 if k % 2 else 0.8), k * 60 / bpm); k += 1
    return o
def drum(d, bpm=90):
    o = np.zeros(int(d * SR)); k = 0
    while k * 60 / bpm < d - 0.3: place(o, kick(0.5) * (1.0 if k % 4 == 0 else 0.6), k * 60 / bpm); k += 1
    return o
def creak_wood(d):
    o = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - 1.5: place(o, sfx_creak(1.4) * 0.6, t0); t0 += rng.uniform(1.0, 2.0)
    return o
SCORE = [("tension", "hook", "hook", 136, 1.0), ("sting", "title", "title", 120, 1.0), ("tension", "hook2", "hook2", 120, 0.9), ("playful", "arrive", "arrive", 104, 0.9),
         ("italy", "city", "market", 96, 0.9), ("mystery", "shrink", "shrink", 84, 0.8), ("imperial", "walls", "safe", 92, 0.9),
         ("imperial", "sultan", "army", 96, 1.0), ("mystery", "emperor", "odds", 80, 0.9), ("playful", "orban", "orban", 100, 0.8), ("tension", "bombard", "hide", 124, 1.0),
         ("night", "repair", "repair", 66, 0.9), ("mystery", "chain", "plan", 90, 0.9), ("chase", "tracks", "drag", 128, 0.9), ("sting", "reveal", "reveal", 110, 1.0),
         ("night", "night", "night", 56, 0.9), ("tension", "dawn", "break", 140, 1.1), ("night", "emperorend", "emperorend", 52, 0.6),
         ("imperial", "enter", "rebuild", 86, 0.9), ("warm", "meaning", "watch", 74, 0.8), ("bouncy", "found", "found", 120, 0.9), ("tension", "flash", "cliff", 140, 1.0),
         ("bouncy", "outro", "endcard", 124, 1.0)]
for st, a_id, b_id, bpm, g in SCORE:
    a, b = span(a_id, b_id)
    x = music_section(st, b - a + 0.6, bpm) * g; f = int(0.3 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    place(music, x, max(0, a - 0.3))
a, b = span("fire", "break"); place(music, pad([38, 45, 50], b - a, cutoff=500) * 0.35, a)
# ambience
for sid in ("arrive", "city", "market", "shrink", "rebuild"):
    place(amb, sfx_crowd(S[sid]["dur"], 0.3), S[sid]["start"]); place(amb, amb_birds(S[sid]["dur"]) * 0.6, S[sid]["start"])
place(amb, sfx_water(S["market"]["dur"]) * 0.4, S["market"]["start"])
for sid in ("hook2", "army", "dawn", "battle", "break"):
    place(amb, sfx_crowd(S[sid]["dur"], 0.8), S[sid]["start"])
for sid in ("fire", "hide", "battle", "break", "emperorend"):
    place(amb, amb_wind(S[sid]["dur"]), S[sid]["start"])
place(amb, amb_wind(S["night"]["dur"]) * 0.6, S["night"]["start"])
# 1 hook
at("hook", 0.3, sfx_fire(2.5), 0.4)
tb = cue("hook", "Boom!"); at("hook", tb, cannon(), 1.0); at("hook", tb, sfx_whoosh(0.55), 0.6)
at("hook", tb + 0.55, crash(), 1.0); at("hook", tb + 0.55, rumble(6, 70), 1.0)
at("hook", cue("hook", "The ground is shaking") + 0.6, sfx_ding(100, 3.0) * 0.4, 0.5)
at("title", 0.0, cannon(), 0.5)
for k in range(3): at("title", 0.15 + k * 0.4, sfx_pop(), 0.6)
for k in range(4): at("hook2", 0.3 + k * 1.1, sfx_bell(50 + (k % 2) * 3, 2.5), 0.6)
at("hook2", cue("hook2", "In front of me"), sfx_cheer(4.0), 0.7)
at("hook2", cue("hook2", "How did I"), sfx_scratch(), 1.0)
at("hook2", S["hook2"]["dur"] - 0.3, sfx_whoosh(0.4), 0.6)
# 2 the city
at("arrive", cue("arrive", "I pressed it") + 0.3, sfx_click(), 0.9)
tc = cue("arrive", "The machine coughed"); at("arrive", tc, sfx_portal(2.0), 0.9); at("arrive", tc + 0.3, sfx_sneeze(), 0.5)
at("arrive", tc + 2.2, sfx_thud(), 1.0); at("arrive", tc + 2.3, sfx_boing(), 0.4)
at("city", cue("city", "Founded by") + 0.6, sfx_pop(), 0.5)
for k in range(3): at("market", 0.4 + k * 0.7, sfx_pop(), 0.5)
at("market", cue("market", "Ships crowded"), sfx_bell(64, 2.0) * 0.6, 0.3)
at("market", cue("market", "And above everything"), sfx_sparkle(2.0), 0.6)
at("shrink", cue("shrink", "Its empire had shrunk"), sfx_whoosh(1.5, up=False), 0.5)
at("walls", cue("walls", "The Theodosian Walls"), sfx_boom(), 0.5)
for k in range(4): at("walls", cue("walls", "A moat") + 0.3 + k * 1.0, sfx_pop(), 0.5)
for k in range(4): at("safe", 0.3 + k * 0.13, sfx_thud(), 0.25)
at("safe", cue("safe", "That, it turns out"), sfx_ding(48, 2.0), 0.5)
# 3 the young sultan
for k in range(int(S["sultan"]["dur"] / 2.4)): at("sultan", 0.5 + k * 2.4, sfx_hooves(1.2), 0.25)
at("sultan", cue("sultan", "only twenty one"), sfx_boom(), 0.5)
at("dream", cue("dream", "A year earlier"), sfx_vhs(0.8), 0.4)
for k in range(8): at("dream", cue("dream", "A year earlier") + 0.4 + k * 0.4, sfx_clunk(), 0.3)
at("army", 0.0, march(S["army"]["dur"], 120), 0.6); at("army", 0.0, drum(S["army"]["dur"], 90), 0.5)
at("army", cue("army", "Horses, tents"), sfx_hooves(3.0), 0.5)
at("emperor", cue("emperor", "About seven thousand"), sfx_pop(), 0.5)
at("odds", cue("odds", "Even I could"), sfx_ding(48, 2.0), 0.4)
at("odds", cue("odds", "It was a siege"), sfx_boom(), 0.6)
# 4 the cannons begin
for k in range(10): at("orban", 0.8 + k * 0.5, sfx_clunk(), 0.35)
at("orban", 0.0, sfx_fire(5.0), 0.3)
at("orban", cue("orban", "They couldn't afford"), sfx_coins(), 0.4)
at("orban", cue("orban", "They couldn't afford") + 0.6, sfx_boing(), 0.4)
for k in range(int(3.5 / 0.7)): at("bombard", cue("bombard", "It took dozens") + k * 0.7, sfx_hooves(0.6), 0.3)
at("bombard", cue("bombard", "It took dozens"), creak_wood(3.0), 0.6)
tst = cue("fire", "And it didn't stop"); tdy = cue("fire", "Day after day")
for s in (0.6, tst + 0.3, tdy + 0.2, tdy + 1.6, tdy + 3.0, tdy + 4.4):
    at("fire", s, cannon(), 0.9); at("fire", s + 0.55, crash(), 0.8)
at("fire", 0.0, rumble(S["fire"]["dur"], 60), 0.6)
for k in range(3): at("hide", 0.65 + k * 2.6, cannon(), 0.7)
at("repair", 0.0, sfx_fire(S["repair"]["dur"]) * 0.5, 0.4)
for k in range(12): at("repair", cue("repair", "The defenders came out") + k * 0.4, sfx_clunk() if k % 2 else noise_burst(0.15, 300, 3000, 20), 0.4)
at("repair", cue("repair", "By morning"), sfx_sparkle(1.5), 0.5)
# 5 the impossible plan
at("chain", cue("chain", "The defenders had stretched"), sfx_water(4.0) * 0.6, 0.6)
at("chain", cue("chain", "No Ottoman ship"), clash(), 1.0)
at("plan", cue("plan", "over the hill"), sfx_boing(0.6), 0.6)
at("tracks", 0.0, mx(*[sfx_clunk() for _ in range(1)]), 0.3)
for k in range(10): at("tracks", 0.5 + k * 0.45, noise_burst(0.15, 300, 3000, 20), 0.3)
t22 = cue("tracks", "Then, on the twenty")
at("tracks", t22, creak_wood(S["tracks"]["dur"] - t22), 1.0)
at("tracks", t22, march(S["tracks"]["dur"] - t22, 80), 0.5)
at("drag", 0.0, creak_wood(S["drag"]["dur"]), 1.0); at("drag", 0.0, march(S["drag"]["dur"], 80), 0.4)
at("drag", cue("drag", "Sailors even sat"), sfx_whistle_police(0.5) * 0.0, 0.0)
at("reveal", cue("reveal", "An Ottoman fleet"), sfx_gasp(), 0.8)
at("reveal", cue("reveal", "An Ottoman fleet"), sfx_boom(), 0.6)
at("reveal", cue("reveal", "My mouth"), sfx_tick(), 0.4)
# 6 the final attack
at("night", cue("night", "The night before"), sfx_bell(45, 6.0), 0.4)
at("dawn", 0.0, drum(S["dawn"]["dur"], 110), 1.0)
at("dawn", cue("dawn", "The Ottoman army attacked"), sfx_cheer(5.0), 0.9)
at("dawn", cue("dawn", "The Ottoman army attacked"), march(5, 140), 0.6)
for k in range(int(S["battle"]["dur"] / 0.45)): at("battle", 0.2 + k * 0.45 + rng.uniform(0, 0.2), clash(), 0.5)
at("battle", cue("battle", "Arrows, stones"), sfx_whoosh(0.4), 0.6)
for k in range(int(4 / 0.17)): at("battle", cue("battle", "I ran through") + k * 0.17, sfx_step(), 0.4)
for k in range(8): at("break", 0.2 + k * 0.6, clash(), 0.4)
at("break", cue("break", "Ottoman soldiers reached") + 1.0, sfx_cheer(4.0), 1.0)
at("emperorend", 0.4, sfx_bell(43, 7.0), 0.35)
# 7 the end of an empire
for k in range(int(S["enter"]["dur"] / 0.55)): at("enter", k * 0.55, sfx_hooves(0.4), 0.3)
at("enter", cue("enter", "He went straight"), sfx_whoosh(0.8), 0.4)
at("mosque", 1.2, sfx_sparkle(1.5), 0.5)
at("mosque", cue("mosque", "Over the years"), sfx_riser(2.4), 0.3)
for k in range(4): at("rebuild", cue("rebuild", "He brought in") + k * 0.8, sfx_pop(), 0.5)
at("rebuild", cue("rebuild", "Over time"), sfx_sparkle(1.5), 0.6)
for k in range(4): at("meaning", 0.3 + k * 0.6, sfx_pop(), 0.4)
at("meaning", cue("meaning", "Some historians"), sfx_ding(52, 2.0), 0.4)
at("watch", cue("watch", "Some people cheered"), sfx_cheer(1.5) * 0.5, 0.4)
at("watch", cue("watch", "And I realized"), sfx_sparkle(2.0), 0.4)
# 8 the cliffhanger
for k in range(6): at("found", 0.3 + k * 0.5, sfx_ding(100, 0.15), 0.3)
at("found", cue("found", "My time machine"), sfx_sparkle(2.0), 0.7)
at("found", cue("found", "I grabbed it", 0.75), sfx_click(), 0.9)
at("flash", 0.0, sfx_hum(2.0), 0.7)
for k in range(10): at("flash", cue("flash", "The screen flashed red") + k * 0.22, sfx_ding(100, 0.18), 0.6)
at("flash", cue("flash", "France."), sfx_boom(), 0.7); at("flash", cue("flash", "1789."), cannon(), 0.6)
at("cliff", cue("cliff", "That's the French"), sfx_riser(2.0), 0.5)
at("cliff", cue("cliff", "I said home"), sfx_portal(3.0), 1.0)
at("outro", 0.2, sfx_whoosh(0.5), 0.6); at("outro", 0.4, sfx_pop(), 0.8)
at("endcard", 1.0, sfx_pop(), 0.8); at("endcard", 2.6, sfx_click(), 0.8)
for s in TL["shots"]:
    if s["vo"]:
        x, _ = sf.read(os.path.join(ROOT, "public/vo", s["id"] + ".wav")); place(vo, x, s["start"] + s["voOff"])
w = int(0.2 * SR)
env = np.convolve(np.abs(vo), np.ones(w) / w, "same")
duck = np.convolve(1 - 0.55 * np.clip(env / 0.03, 0, 1), np.ones(w) / w, "same")
nm = lambda x: x / (np.abs(x).max() + 1e-9)
bed = (nm(music) * 0.16 * duck + nm(out) * 0.28 + nm(amb) * 0.12 * duck)[: int(TOTAL * SR)]
bed[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
bed = bed / max(1.0, np.abs(bed).max() / 0.5)
os.makedirs(os.path.join(ROOT, "public/audio"), exist_ok=True)
wav = os.path.join(ROOT, "public/audio/bed.wav")
sf.write(wav, np.stack([bed, bed], 1), SR, subtype="PCM_16")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "160k", wav[:-4] + ".mp3"], check=True)
os.remove(wav)
print("bed", round(TOTAL, 1), "s")
