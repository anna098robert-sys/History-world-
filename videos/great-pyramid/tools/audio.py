"""Original suspense score + sound design (public/audio/bed.mp3), ducked under the narration. All synthesised."""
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
def cue(sid, txt, k=0):
    hits = [a for a, b, s in S[sid]["sents"] if txt in s]
    return hits[k]
def grind(d):
    t = tt(d); x = bp(rng.standard_normal(len(t)), 80, 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t) ** 2)
    return x * np.minimum(1, t * 4) * np.minimum(1, (d - t) * 4) * 0.9
def slam(): return mx(sfx_boom() * 1.4, kick(0.8), noise_burst(1.5, 60, 1500, 2.5), sfx_thud())
def crackle(d):
    o = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - 0.05: place(o, noise_burst(0.02, 1500, 7000, 200) * rng.uniform(0.1, 0.5), t0); t0 += rng.exponential(0.08)
    return o + lp(rng.standard_normal(int(d * SR)), 300) * 0.05
def heartbeat(d, bpm=90):
    o = np.zeros(int(d * SR)); k = 0
    while k * 60 / bpm < d - 0.4:
        place(o, kick(0.25) * 0.9, k * 60 / bpm); place(o, kick(0.2) * 0.6, k * 60 / bpm + 0.22); k += 1
    return o
def knock(): return mx(kick(0.25) * 0.8, noise_burst(0.08, 300, 2000, 40) * 0.8)
def squeak():
    t = tt(0.25); f = 2800 + 900 * np.sin(np.linspace(0, np.pi, len(t)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(len(t)) * 0.5
def drone(d, notes=(38, 45, 49), cut=500): return pad(list(notes), d, cutoff=cut) * 0.6
def section(style, a_id, b_id, bpm, g=1.0, pad_only=False):
    a = S[a_id]["start"]; b = S[b_id]["start"] + S[b_id]["dur"]
    x = (drone(b - a + 0.6) if pad_only else music_section(style, b - a + 0.6, bpm)) * g
    f = int(0.4 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); place(music, x, max(0, a - 0.3))
section("mystery", "hook", "hook", 80, 1.0)
section("egypt", "egypt", "egypt", 96, 1.0)
section("mystery", "corridor", "door", 76, 0.9)
section("mystery", "chamber", "chamber", 70, 0.6, pad_only=True)
section("tension", "knock", "knock", 96, 0.7)
section("bouncy", "mouse", "mouse", 140, 0.0)
section("night", "dark", "dark", 56, 0.9)
section("warm", "escape", "escape", 84, 1.0)
# torch crackle + footsteps whenever the torch is burning
for sid in ("hook", "corridor", "door", "chamber", "knock"): place(amb, crackle(S[sid]["dur"]) * 0.6, S[sid]["start"])
place(amb, crackle(cue("mouse", "It hit the floor") + 1.2) * 0.6, S["mouse"]["start"])
place(amb, amb_wind(S["egypt"]["dur"]) * 0.6, S["egypt"]["start"]); place(amb, sfx_crowd(S["egypt"]["dur"], 0.15) * 0.5, S["egypt"]["start"])
place(amb, amb_wind(S["escape"]["dur"] - cue("escape", "and suddenly")) * 0.8, S["escape"]["start"] + cue("escape", "and suddenly"))
for sid in ("dark",): place(amb, lp(rng.standard_normal(int(S[sid]["dur"] * SR)), 200) * 0.08, S[sid]["start"])
# 1 hook
at("hook", 0.0, sfx_whoosh(0.4), 0.6); at("hook", 0.35, sfx_fire(1.0), 0.8)
at("hook", cue("hook", "Gold."), sfx_sparkle(1.2), 0.5)
tg = cue("hook", "A grinding sound"); tslam = cue("hook", "And just like that") - 0.35
at("hook", tg, grind(tslam - tg), 1.0); at("hook", tg, rumble := lp(rng.standard_normal(int((tslam - tg) * SR)), 60) * 3, 0.5)
for k in range(int((tslam - cue("hook", "The door is closing") - 0.3) / 0.2)): at("hook", cue("hook", "The door is closing") + 0.3 + k * 0.2, sfx_step(), 0.5)
at("hook", tslam, slam(), 1.0)
at("hook", S["hook"]["dur"] - 0.4, sfx_whoosh(0.4), 0.6)
# 2 egypt
for k in range(int(9 / 0.9)): at("egypt", cue("egypt", "Thousands of skilled") + k * 0.9, sfx_creak(0.8) * 0.5, 0.4)
at("egypt", cue("egypt", "And me?"), sfx_whoosh(0.3), 0.4)
for k in range(10): at("egypt", cue("egypt", "So when nobody") + k * 0.3, sfx_step(), 0.3)
# 3 corridor / door
for k in range(int(S["corridor"]["dur"] / 0.55)): at("corridor", 0.2 + k * 0.55, sfx_step(), 0.35)
tb = cue("door", "Boom!"); at("door", tb - 0.25, grind(0.3), 0.8); at("door", tb, slam(), 1.0)
for k in range(5): at("door", cue("door", "I pushed it.") + 0.2 + k * 0.25, noise_burst(0.2, 100, 800, 10), 0.4)
for k in range(6): at("door", cue("door", "I pushed harder") + 0.2 + k * 0.22, noise_burst(0.2, 100, 800, 10), 0.5)
at("door", cue("door", "I kicked it") + 0.5, sfx_thud(), 1.0)
at("door", cue("door", "Ow!"), sfx_boing(0.4), 0.4)
for k in range(4): at("door", cue("door", "Ow!") + 0.3 + k * 0.25, sfx_step(), 0.3)
# 4 chamber
for k in range(7): at("chamber", 0.3 + k * 0.55, sfx_step(), 0.35)
at("chamber", cue("chamber", "And in the middle"), sfx_ding(45, 4.0), 0.4)
at("chamber", cue("chamber", "My heart"), heartbeat(S["chamber"]["dur"] - cue("chamber", "My heart"), 84), 0.9)
at("chamber", cue("chamber", "Gold?"), sfx_sparkle(1.0), 0.4)
for k in range(6): at("chamber", cue("chamber", "I stepped closer") + k * 1.1, sfx_step(), 0.25)
# 5 knock / mouse
for t0 in (0.5, cue("knock", "Knock."), cue("knock", "Knock, knock"), cue("knock", "Knock, knock") + 0.45): at("knock", t0, knock(), 1.0)
at("knock", cue("knock", "I froze"), heartbeat(S["knock"]["dur"] - cue("knock", "I froze"), 110), 0.8)
at("knock", cue("knock", "The lid moved"), grind(0.6), 0.8)
at("knock", cue("knock", "Something was coming"), grind(0.4) * 0.6, 0.6)
tm = cue("mouse", "a tiny mouse")
at("mouse", tm, grind(0.4), 0.8); at("mouse", tm + 0.3, squeak(), 1.0); at("mouse", tm + 0.9, squeak(), 0.8)
for k in range(10): at("mouse", tm + 1.4 + k * 0.12, noise_burst(0.03, 3000, 8000, 100), 0.4)
at("mouse", cue("mouse", "I screamed"), sfx_scratch(), 0.6); at("mouse", cue("mouse", "I screamed"), sfx_boing(0.6), 0.5)
at("mouse", cue("mouse", "I jumped"), sfx_whoosh(0.5), 0.7)
at("mouse", cue("mouse", "It hit the floor"), sfx_thud(), 0.9)
at("mouse", cue("mouse", "and went out"), noise_burst(0.6, 2000, 7000, 6) * 0.6, 0.6)
# 6 dark / escape
for k in range(10): at("dark", cue("dark", "I felt my way") + k * 0.9, noise_burst(0.3, 300, 2500, 8) * 0.5, 0.3)
at("dark", cue("dark", "A tiny ray"), sfx_ticket_glow(3.0), 0.5)
for k in range(12): at("escape", cue("escape", "I crawled") + k * 0.4, noise_burst(0.2, 200, 3000, 12), 0.4)
at("escape", cue("escape", "and suddenly"), sfx_riser(0.8), 0.6)
at("escape", cue("escape", "Hot sand") - 0.6, sfx_thud(), 0.9)
at("escape", cue("escape", "Hot sand"), amb_birds(6.0), 0.5)
at("escape", cue("escape", "I collapsed"), sfx_thud(), 0.6)
for s in TL["shots"]:
    x, _ = sf.read(os.path.join(ROOT, "public/vo", s["id"] + ".wav")); place(vo, x, s["start"] + s["voOff"])
w = int(0.2 * SR)
env = np.convolve(np.abs(vo), np.ones(w) / w, "same")
duck = np.convolve(1 - 0.5 * np.clip(env / 0.03, 0, 1), np.ones(w) / w, "same")
nm = lambda x: x / (np.abs(x).max() + 1e-9)
bed = (nm(music) * 0.17 * duck + nm(out) * 0.3 + nm(amb) * 0.14 * duck)[: int(TOTAL * SR)]
bed[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))
bed = bed / max(1.0, np.abs(bed).max() / 0.5)
os.makedirs(os.path.join(ROOT, "public/audio"), exist_ok=True)
wav = os.path.join(ROOT, "public/audio/bed.wav")
sf.write(wav, np.stack([bed, bed], 1), SR, subtype="PCM_16")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "160k", wav[:-4] + ".mp3"], check=True)
os.remove(wav); print("bed", round(TOTAL, 1))
