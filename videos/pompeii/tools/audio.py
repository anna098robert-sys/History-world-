"""Original cinematic score + Pompeii sound design for the long-form film (public/audio/bed.mp3), ducked under narration.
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
def cue(sid, txt):
    for a, b, s in S[sid]["sents"]:
        if txt in s: return a
    raise KeyError(f"{sid}: {txt}")
def span(a_id, b_id): return S[a_id]["start"], S[b_id]["start"] + S[b_id]["dur"]
def rumble(d, f=60):
    t = tt(d); x = lp(rng.standard_normal(len(t)), f) * 6
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t)) * np.minimum(1, t * 3) * np.minimum(1, (d - t) * 2)
def big_boom(): return mx(sfx_boom() * 1.3, kick(0.8) * 0.8, noise_burst(1.6, 60, 1200, 2.5) * 1.2)
def falling_ash(d): return hp(lp(rng.standard_normal(int(d * SR)), 3000), 300) * 0.08
def pebbles(d, rate=6):
    o = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - 0.1:
        place(o, noise_burst(0.05, 1500, 6000, 80) * rng.uniform(0.2, 0.6), t0); t0 += rng.exponential(1 / rate)
    return o
def screams_far(d):
    o = np.zeros(int(d * SR)); t0 = 0.5
    while t0 < d - 1:
        n = tt(0.8); f = rng.uniform(500, 800) * (1 + 0.15 * np.sin(np.linspace(0, np.pi, len(n))))
        place(o, bp(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * rng.standard_normal(len(n)), 400, 2000) * np.hanning(len(n)) * 0.05, t0); t0 += rng.uniform(1.5, 3.5)
    return o
SCORE = [("tension", "hook", "hook", 136, 1.0), ("sting", "title", "title", 120, 1.0), ("playful", "arrive", "arrive", 104, 0.9), ("italy", "welcome", "villa", 100, 0.9),
         ("mystery", "tremor", "quakes", 84, 1.0), ("tension", "turn", "turn", 96, 0.9), ("tension", "erupt", "erupt", 132, 1.0), ("mystery", "pliny", "date", 88, 0.8),
         ("tension", "ashfall", "flee", 120, 1.0), ("chase", "search", "panic", 140, 1.0), ("night", "night", "night", 60, 1.0), ("tension", "surge", "nowhere", 140, 1.1),
         ("night", "respect", "respect", 52, 0.6), ("chase", "recall", "recall", 140, 1.0), ("warm", "buried", "rediscover", 76, 0.8), ("playful", "modern", "modern", 104, 0.9),
         ("warm", "capsule", "objects", 84, 0.9), ("bouncy", "found", "press", 120, 0.9), ("tension", "cliff", "cliff", 140, 1.0), ("bouncy", "outro", "endcard", 124, 1.0)]
for st, a_id, b_id, bpm, g in SCORE:
    a, b = span(a_id, b_id)
    x = music_section(st, b - a + 0.6, bpm) * g; f = int(0.3 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    place(music, x, max(0, a - 0.3))
a, b = span("erupt", "recall"); place(music, pad([38, 45, 50], b - a, cutoff=600) * 0.45, a)
# ambience
for sid in ("welcome", "city", "market", "villa"):
    place(amb, sfx_crowd(S[sid]["dur"], 0.25), S[sid]["start"]); place(amb, amb_birds(S[sid]["dur"]) * 0.8, S[sid]["start"])
for sid in ("modern", "capsule", "streets", "frescoes", "shops", "graffiti"):
    place(amb, amb_birds(S[sid]["dur"]) * 0.6, S[sid]["start"])
for sid in ("ashfall", "roofs", "flee", "search", "panic", "night", "surge", "nowhere", "recall"):
    place(amb, falling_ash(S[sid]["dur"]), S[sid]["start"]); place(amb, amb_wind(S[sid]["dur"]), S[sid]["start"])
    place(amb, screams_far(S[sid]["dur"]), S[sid]["start"])
for sid, ex in (("roofs", 0.7), ("flee", 0.6), ("search", 0.5), ("hook", 0.8)):
    place(amb, sfx_crowd(S[sid]["dur"], ex), S[sid]["start"])
# 1 hook
at("hook", 0.15, big_boom(), 1.0); at("hook", 0.15, rumble(9.0, 80), 1.0)
at("hook", cue("hook", "The ground is shaking"), rumble(3, 50), 0.9)
at("hook", cue("hook", "The ground is shaking") + 0.6, sfx_crunch(), 0.6)
at("hook", cue("hook", "The ground is shaking") + 1.2, sfx_crunch(), 0.5)
at("hook", 2.0, pebbles(8, 8), 0.7)
th = cue("hook", "How did I"); at("hook", th, sfx_scratch(), 1.0)
at("hook", S["hook"]["dur"] - 0.3, sfx_whoosh(0.4), 0.7)
at("title", 0.0, big_boom(), 0.6)
for k in range(3): at("title", 0.15 + k * 0.4, sfx_pop(), 0.6)
# 2 welcome
at("arrive", 0.0, sfx_vhs(1.2), 0.6)
tf = cue("arrive", "Yesterday")
for k in range(8): at("arrive", tf + 0.4 + k * 0.33, sfx_clunk(), 0.4)
at("arrive", cue("arrive", "Or at least"), sfx_sneeze(), 0.3)
td = cue("arrive", "I set the dial")
at("arrive", td + 3.2, sfx_click(), 0.9); at("arrive", td + 3.3, sfx_riser(1.4), 0.6)
at("arrive", cue("arrive", "whoosh") - 0.1, sfx_portal(1.5), 0.9)
at("welcome", 0.6, sfx_thud(), 1.0); at("welcome", 0.7, sfx_boing(), 0.4)
for k in range(16): at("welcome", 3.0 + k * 0.3, sfx_hooves(0.25) if False else sfx_step(), 0.25)
at("welcome", cue("welcome", "This was Pompeii"), sfx_whoosh(0.6), 0.6)
at("city", cue("city", "ten thousand"), sfx_coins(), 0.4)
for k in range(5): at("city", cue("city", "There were bakeries") + k * 0.65, sfx_pop(), 0.5)
at("market", cue("market", "Pompeii had dozens", ), sfx_bell_door(), 0.3)
at("market", cue("market", "ancient fast food"), sfx_ding(84, 1.0), 0.5)
at("bakery", 1.6, sfx_clunk(), 0.6); at("bakery", cue("bakery", "It was round"), sfx_sparkle(1.2), 0.5)
at("bakery", cue("bakery", "Big mistake"), sfx_boom(), 0.6); at("bakery", cue("bakery", "Big mistake"), sfx_ding(52, 2.0), 0.5)
at("villa", cue("villa", "Beware of the dog"), sfx_bark(), 0.9)
at("villa", cue("villa", "Beware of the dog") + 0.4, sfx_boing(), 0.4)
# 3 something is wrong
at("tremor", 0.0, rumble(S["tremor"]["dur"], 45), 0.9)
for k in range(10): at("tremor", cue("tremor", "Then cups rattled") + k * 0.12, noise_burst(0.06, 2000, 7000, 60), 0.3)
tj = cue("tremor", "Jars fell"); at("tremor", tj + 0.5, sfx_crunch(), 0.8); at("tremor", tj + 0.8, sfx_crunch(), 0.6); at("tremor", tj + 1.1, sfx_thud(), 0.5)
at("quakes", 0.0, sfx_vhs(0.8), 0.5)
for k in range(6): at("quakes", 1.5 + k * 0.9, sfx_clunk(), 0.3)
at("turn", cue("turn", "Mount Vesuvius."), sfx_ding(45, 3.0), 0.5)
at("turn", cue("turn", "And I realized"), sfx_whoosh(0.4), 0.6)
at("turn", cue("turn", "Hardly anyone"), sfx_boom(), 0.5)
tb = cue("erupt", "Around midday") + 1.2
at("erupt", tb - 1.0, rumble(1.1, 50), 0.9); at("erupt", tb, big_boom(), 1.0); at("erupt", tb, rumble(7, 80), 1.0)
at("erupt", tb + 0.5, pebbles(6, 6), 0.6); at("erupt", cue("erupt", "A gigantic column"), sfx_whoosh(0.8), 0.6)
place(amb, rumble(S["pliny"]["dur"], 40) * 0.3, S["pliny"]["start"])
at("pliny", cue("pliny", "His letters"), sfx_flip(), 0.7)
at("date", cue("date", "For centuries"), sfx_pop(), 0.6); at("date", cue("date", "But newer evidence"), sfx_scratch(), 0.4)
# 4 sky turns black
at("ashfall", 0.0, rumble(S["ashfall"]["dur"], 60), 0.8)
at("ashfall", cue("ashfall", "Black."), sfx_boom(), 0.6)
at("ashfall", cue("ashfall", "Tiny stones"), pebbles(4, 14), 1.0)
at("roofs", 0.0, pebbles(S["roofs"]["dur"], 10), 0.7)
tc = cue("roofs", "Some roofs collapsed") + 1.0; at("roofs", tc, mx(sfx_crunch(), sfx_boom() * 0.6), 1.0)
for k in range(int(3 / 0.2)): at("roofs", cue("roofs", "People tied") + k * 0.2, sfx_step(), 0.3)
for k in range(int(S["flee"]["dur"] / 0.35)): at("flee", k * 0.35, sfx_step(), 0.25)
at("flee", 0.5, sfx_creak(3.0), 0.3)
for k in range(8): at("search", k * 0.17, sfx_step(), 0.4)
at("search", cue("search", "It was gone"), sfx_boom(), 0.6); at("search", cue("search", "It was gone"), sfx_gasp(), 0.6)
for w in ("Under carts", "Behind columns", "Inside a tavern", "I even asked"):
    at("panic", cue("panic", w), sfx_whoosh(0.3), 0.5)
at("panic", cue("panic", "I even asked") + 2.4, sfx_cat(), 0.0)
# 5 nowhere to hide
at("night", 0.0, rumble(S["night"]["dur"], 40), 0.8)
for k in range(4): at("night", cue("night", "Lightning") + 0.5 + k * 1.3, sfx_boom(), 0.4)
at("surge", 0.0, rumble(S["surge"]["dur"], 50), 0.9)
ts = cue("surge", "A pyroclastic surge"); at("surge", ts, big_boom(), 0.9); at("surge", ts, sfx_riser(3.0), 0.5)
at("surge", cue("surge", "A rolling cloud"), amb_wind(5.0) * 4, 0.8)
at("nowhere", 0.0, rumble(S["nowhere"]["dur"], 70), 1.0)
for k in range(int(S["nowhere"]["dur"] / 0.16)): at("nowhere", k * 0.16, sfx_step(), 0.35)
at("respect", 0.4, sfx_bell(45, 6.0), 0.3)
tr = cue("recall", "My cap started"); at("recall", 0.0, rumble(tr + 1, 70), 1.0)
at("recall", tr, sfx_hum(3.0), 0.6); at("recall", tr, sfx_sparkle(2.0), 0.6)
at("recall", cue("recall", "Emergency recall"), sfx_ticket_glow(2.0), 0.6)
at("recall", cue("recall", "I'd completely") + 1.6, sfx_portal(1.5), 1.0)
# 6 frozen in time
at("buried", 0.0, sfx_whoosh(0.8, up=False), 0.4)
at("centuries", 0.0, sfx_riser(4.0), 0.4)
for k in range(10): at("centuries", 0.3 + k * 0.35, sfx_tick(), 0.25)
for k in range(10): at("rediscover", 0.5 + k * 0.55, noise_burst(0.15, 300, 3000, 20), 0.3)
at("rediscover", cue("rediscover", "Then they found"), sfx_sparkle(1.5), 0.6)
at("modern", 0.0, sfx_portal(0.8), 0.6); at("modern", 0.6, sfx_thud(), 1.0)
for k in range(4): at("modern", 3.0 + k * 1.6, sfx_camera(), 0.3)
# 7 the biggest twist
at("capsule", 0.0, sfx_boom(), 0.5); at("capsule", cue("capsule", "time capsule"), sfx_sparkle(1.5), 0.5)
for k in range(3): at("streets", 3.4 + k * 1.2, sfx_boing(0.3), 0.3)
at("frescoes", 0.4, sfx_sparkle(1.5), 0.4)
at("shops", cue("shops", "Eighty one"), sfx_coins(), 0.4)
for w in ("Election slogans", "Shop ads", "Jokes", "Messages"): at("graffiti", cue("graffiti", w), sfx_pop(), 0.5)
at("graffiti", cue("graffiti", "Somebody even wrote") + 2, sfx_crunch(), 0.2)
at("objects", 0.4, sfx_sparkle(1.5), 0.4)
# 8 ending
at("found", cue("found", "I saw it"), sfx_ding(84, 1.5), 0.5)
at("found", cue("found", "My time machine"), sfx_sparkle(2.0), 0.7)
at("press", cue("press", "I set the dial"), sfx_click(), 0.8)
at("press", cue("press", "I pressed the button") + 0.4, sfx_hum(1.5), 0.7)
at("press", cue("press", "The screen flickered"), sfx_vhs(2.0), 0.6)
at("press", cue("press", "Paris."), sfx_boom(), 0.7)
at("press", cue("press", "Seventeen eighty"), big_boom(), 0.7)
at("cliff", cue("cliff", "Oh no."), sfx_riser(2.0), 0.6)
at("cliff", cue("cliff", "Oh no no no"), sfx_portal(2.0), 0.9)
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
