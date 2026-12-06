"""Sound design + original score for RED CAP HISTORY — Lost in the Age of Dinosaurs.

Cinematic adventure: drums, low brass, strings, a wonder theme; synthesized dinosaur voices.
All audio is synthesized from scratch with numpy (no samples, no existing music).
Usage: python3 tools/generate_audio.py
"""
import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")
SR = 44100
rng = np.random.default_rng(66)
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))


def write(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) + 1e-9
    if peak > 0.98:
        x = x / peak * 0.98
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t_(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def lp(x, c):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / c) ** 4), len(x))


def hp(x, c):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (c / np.maximum(f, 1)) ** 4), len(x))


def bp(x, lo, hi):
    return hp(lp(x, hi), lo)


def chirp(f0, f1, d):
    t = t_(d)
    return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR)


def env(d, a=0.01, r=0.1):
    t = t_(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def place(buf, x, at):
    st = int(at * SR)
    if st >= len(buf) or st < 0:
        return
    x = x[: len(buf) - st]
    if x.ndim == 1 and buf.ndim == 2:
        x = np.stack([x, x], 1)
    buf[st:st + len(x)] += x


def verb(y, taps=((0.07, 0.3), (0.15, 0.2), (0.27, 0.12), (0.41, 0.07))):
    y = np.concatenate([y, np.zeros(int(0.6 * SR))])
    for d, g in taps:
        k = int(d * SR)
        y[k:] += y[:-k] * g
    return y


def pan(y, p):
    return np.stack([y * (1 - p) * 0.7, y * (1 + p) * 0.7], 1)


def tile(fn, d):
    seg = fn(12.0)
    out = np.zeros(int(d * SR) + SR)
    fade = np.linspace(0, 1, SR)
    pos = 0
    while pos < len(out):
        s = seg.copy()
        s[:SR] *= fade
        s[-SR:] *= fade[::-1]
        end = min(len(out), pos + len(s))
        out[pos:end] += s[: end - pos]
        pos += int(11 * SR)
    return out[: int(d * SR)] * env(d, 0.5, 0.8)


def wind(d, depth=0.5):
    t = t_(d)
    return lp(noise(d), 450) * (0.6 + depth * 0.4 * np.sin(2 * np.pi * 0.09 * t) * np.sin(2 * np.pi * 0.05 * t + 1))


def crickets(d, vol=0.02):
    t = t_(d)
    gate = ((t * 2.4) % 1 < 0.16) * (np.sin(2 * np.pi * 42 * t) > 0)
    return np.sin(2 * np.pi * 4300 * t) * gate * vol



# ------------------------------------------------------------ ambiences
def birds(dd, n=10, vol=0.08):
    y = np.zeros(int(dd * SR))
    for _ in range(n):
        tt = t_(0.3)
        place(y, np.sin(2 * np.pi * np.cumsum(rng.uniform(1800, 3600) + 800 * np.sin(2 * np.pi * rng.uniform(6, 16) * tt)) / SR) * np.sin(np.pi * tt / 0.3) * vol, rng.uniform(0, dd - 0.4))
    return y


def insects(dd, vol=0.03):
    t = t_(dd)
    return np.sin(2 * np.pi * 5200 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t)) * vol


def amb_jungle(d):
    return tile(lambda dd: wind(dd, 0.4) * 0.3 + insects(dd, 0.04) + birds(dd, 12, 0.07) + lp(noise(dd), 150) * 0.1, d)


def amb_valley(d):
    def seg(dd):
        y = wind(dd, 0.6) * 0.45 + birds(dd, 5, 0.05) + insects(dd, 0.015)
        for _ in range(2):  # distant calls
            tt = t_(1.5)
            place(y, lp(np.sin(2 * np.pi * np.cumsum(np.full(len(tt), 140.0) * (1 + 0.1 * np.sin(np.pi * tt / 1.5))) / SR), 600) * np.sin(np.pi * tt / 1.5) * 0.05, rng.uniform(0, dd - 1.6))
        return y
    return tile(seg, d)


def amb_museum(d):
    def seg(dd):
        y = lp(noise(dd), 220) * 0.12
        for _ in range(3):  # distant footsteps / murmurs in a big hall
            tt = t_(0.12)
            place(y, (np.sin(2 * np.pi * 110 * tt) + bp(rng.standard_normal(len(tt)), 800, 3000) * 0.4) * np.exp(-tt * 30) * 0.12, rng.uniform(0, dd - 0.2))
        return verb(y)[: len(y)]
    return tile(seg, d)


def amb_dusk(d):
    return tile(lambda dd: wind(dd, 0.3) * 0.3 + insects(dd, 0.05) + birds(dd, 3, 0.04), d)


def amb_river(d):
    return tile(lambda dd: bp(noise(dd), 300, 3000) * 0.35 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.4 * t_(dd))) + lp(noise(dd), 200) * 0.2, d)


# ------------------------------------------------------------ dinosaur voices + action
def growl(f0, d, rough=0.6, vol=1.0, rise=0.0):
    t = t_(d)
    f = f0 * (1 + rise * np.sin(np.pi * t / d)) * (1 + 0.03 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 30))
    am = 1 + rough * lp(rng.standard_normal(len(t)), 40) * 3
    y = bp(src * am, 60, 2400) + bp(noise(d), 200, 1600) * 0.35 * np.sin(np.pi * t / d)
    return np.tanh(y * 0.6) * env(d, 0.08, 0.5) * vol


def sfx_roar():
    """T. rex roar: layered low growls + breathy rasp + sub rumble (not a real animal recording)."""
    d = 2.6
    t = t_(d)
    y = growl(70, d, 0.8, 1.0, 0.4) + growl(140, d, 0.6, 0.5, 0.3) * 0.6 + growl(45, d, 0.4, 0.8, 0.2)
    y += lp(noise(d), 90) * np.sin(np.pi * t / d) * 1.2
    return verb(np.tanh(y * 1.3), ((0.09, 0.3), (0.21, 0.18), (0.38, 0.1)))


def sfx_bellow():
    d = 2.0
    return verb(growl(95, d, 0.3, 0.9, 0.15) + growl(190, d, 0.2, 0.3, 0.1))


def sfx_snort():
    d = 0.8
    t = t_(d)
    return lp(noise(d), 900) * np.exp(-t * 4) * 1.6 + growl(60, d, 0.9, 0.4) * 0.5


def sfx_snort_big():
    return np.concatenate([sfx_snort(), sfx_snort() * 0.7])


def sfx_sniff():
    y = np.zeros(int(0.8 * SR))
    for at in [0, 0.2, 0.38]:
        tt = t_(0.14)
        place(y, bp(rng.standard_normal(len(tt)), 600, 4000) * np.sin(np.pi * tt / 0.14) * 0.6, at)
    return y


def sfx_sniff_big():
    y = np.zeros(int(2.0 * SR))
    for at in [0, 0.45, 0.85, 1.2]:
        tt = t_(0.32)
        place(y, lp(rng.standard_normal(len(tt)), 900) * np.sin(np.pi * tt / 0.32) * 1.2, at)
    return verb(y)


def sfx_breath():
    d = 2.4
    t = t_(d)
    return lp(noise(d), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t)) ** 2 * 0.7


def sfx_heartbeat():
    d = 4.2
    y = np.zeros(int(d * SR))
    at = 0.0
    while at < d - 0.4:
        for k_, g in [(0, 1), (0.18, 0.7)]:
            tt = t_(0.25)
            place(y, np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 18) * g, at + k_)
        at += 0.58
    return lp(y, 280) * 1.6


def sfx_whoosh():
    d = 0.55
    t = t_(d)
    return pan(bp(noise(d), 500, 5000) * np.sin(np.pi * t / d) ** 2 * 1.4, 0)


def sfx_catch():
    d = 0.3
    t = t_(d)
    return bp(noise(d), 1200, 6000) * np.exp(-t * 25) * 0.7 + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 30) * 0.2


def sfx_land():
    d = 0.8
    t = t_(d)
    return np.tanh((lp(noise(d), 200) * np.exp(-t * 12) * 2.5 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 10)) * 1.2)


def sfx_wings():
    d = 2.4
    y = np.zeros(int(d * SR))
    for i in range(5):
        tt = t_(0.35)
        place(y, lp(rng.standard_normal(len(tt)), 400) * np.sin(np.pi * tt / 0.35) ** 2 * 1.2, i * 0.45)
    return pan(y, -0.6) + pan(np.roll(y, 9000), 0.6)


def sfx_screech():
    d = 1.2
    t = t_(d)
    f = 900 * (1 + 0.5 * np.sin(np.pi * t / d)) * (1 + 0.04 * np.sin(2 * np.pi * 30 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return verb(bp(sum(np.sin(k * ph) / k for k in range(1, 8)), 600, 5000) * env(d, 0.05, 0.4) * 0.4)


def sfx_screech_small():
    d = 0.5
    t = t_(d)
    f = 1400 * (1 + 0.4 * np.sin(np.pi * t / d))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return bp(sum(np.sin(k * ph) / k for k in range(1, 8)) + noise(d) * 0.3, 800, 6000) * env(d, 0.02, 0.15) * 0.5


def sfx_hiss():
    d = 1.4
    t = t_(d)
    return bp(noise(d), 2500, 8000) * env(d, 0.1, 0.5) * 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))


def sfx_chirp():
    y = np.zeros(int(1.0 * SR))
    for at in [0, 0.18, 0.32]:
        tt = t_(0.12)
        place(y, np.sin(2 * np.pi * np.cumsum(1600 + 900 * tt / 0.12) / SR) * np.sin(np.pi * tt / 0.12) * 0.35, at)
    return y


def sfx_chomp():
    y = np.zeros(int(0.8 * SR))
    for at in [0, 0.22, 0.42]:
        tt = t_(0.12)
        place(y, bp(rng.standard_normal(len(tt)), 800, 4000) * np.exp(-tt * 40) * 0.8, at)
    return y


def sfx_squeak():
    d = 0.6
    t = t_(d)
    f = 700 + 400 * np.sin(np.pi * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.4 * np.sin(2 * ph)) * env(d, 0.03, 0.2) * 0.4


def sfx_stomp():
    d = 1.2
    t = t_(d)
    return np.tanh((lp(noise(d), 120) * np.exp(-t * 7) * 3 + np.sin(2 * np.pi * 42 * t) * np.exp(-t * 5) * 1.2) * 1.2)


def sfx_boom():
    return sfx_stomp() * 1.1


def sfx_thud():
    d = 0.7
    t = t_(d)
    return lp(noise(d), 400) * np.exp(-t * 14) * 1.6


def sfx_rustle():
    d = 2.0
    y = np.zeros(int(d * SR))
    for _ in range(40):
        tt = t_(0.08)
        place(y, bp(rng.standard_normal(len(tt)), 1500, 7000) * np.sin(np.pi * tt / 0.08) * rng.uniform(0.2, 0.7), rng.uniform(0, d - 0.1))
    return pan(y, 0.5)


def sfx_run():
    d = 5.6
    y = np.zeros(int(d * SR))
    at = 0.0
    while at < d - 0.1:
        tt = t_(0.08)
        place(y, (np.sin(2 * np.pi * 120 * tt) + bp(rng.standard_normal(len(tt)), 900, 4000) * 0.5) * np.exp(-tt * 40) * 0.6, at)
        at += 0.16
    return y


def sfx_splash():
    d = 1.6
    t = t_(d)
    return np.tanh(bp(noise(d), 300, 6000) * np.exp(-t * 3) * 1.5 + lp(noise(d), 200) * np.exp(-t * 8))


def sfx_clash():
    d = 1.2
    t = t_(d)
    return verb(np.tanh((lp(noise(d), 300) * np.exp(-t * 9) * 3 + growl(80, d, 1.0, 0.6) * 0.6) * 1.2))


def sfx_rumble():
    d = 8.0
    t = t_(d)
    return lp(noise(d), 80) * (t / d) ** 1.5 * 1.5 + bp(noise(d), 200, 800) * (t / d) ** 2 * 0.2


def sfx_tweet():
    y = np.zeros(int(1.2 * SR))
    for at in [0, 0.2, 0.55]:
        tt = t_(0.15)
        place(y, np.sin(2 * np.pi * np.cumsum(3200 - 1200 * tt / 0.15) / SR) * np.sin(np.pi * tt / 0.15) * 0.3, at)
    return y


def sfx_tap():
    y = np.zeros(int(0.7 * SR))
    for at in [0, 0.15, 0.3]:
        tt = t_(0.05)
        place(y, (np.sin(2 * np.pi * 2400 * tt) + bp(rng.standard_normal(len(tt)), 2000, 7000)) * np.exp(-tt * 80) * 0.4, at)
    return y


def sfx_glow():
    d = 1.8
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * 4 * t)) / (k + 1) for k, f in enumerate([523, 784, 1046, 1568]))
    return verb(y * np.minimum(1, t / 0.6) * np.exp(-np.maximum(0, t - 0.8) * 2.5) * 0.3)


def sfx_portal():
    d = 1.8
    t = t_(d)
    s_ = chirp(80, 2400, d)
    n = lp(noise(d), 4000) * (t / d)
    return verb((s_ * 0.35 + n * 0.8) * env(d, 0.1, 0.3))


def sfx_rewind():
    d = 0.9
    t = t_(d)
    f = 300 + 2800 * (t / d) ** 2 + 300 * np.sin(2 * np.pi * 26 * t)
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15 + bp(noise(d), 2000, 8000) * 0.25) * env(d, 0.02, 0.1)


def sfx_chime():
    d = 3.0
    y = np.zeros(int(d * SR))
    for k_, f in enumerate([784, 988, 1175, 1568]):
        place(y, np.sin(2 * np.pi * f * t_(2.5)) * np.exp(-t_(2.5) * 2) * 0.25, k_ * 0.14)
    return verb(y)


AMB = {"jungle": amb_jungle, "valley": amb_valley, "museum": amb_museum, "dusk": amb_dusk, "river": amb_river}
SFX = {k[4:]: v for k, v in dict(globals()).items() if k.startswith("sfx_") and callable(v)}

# ---------------------------------------------------------------- MUSIC (cinematic adventure)
def nf(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def musicbox(n, d=2.0, vol=1.0):
    f = nf(n)
    t = t_(d)
    return sum(np.sin(2 * np.pi * f * r * t) * g * np.exp(-t * dc) for r, g, dc in [(1, 1, 2.4), (3.0, 0.25, 5), (5.2, 0.1, 8)]) * vol * 0.32


def piano(n, d, vol=1.0):
    f = nf(n)
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * (1 / k ** 1.2) * np.exp(-t * (1.4 + k * 0.6)) for k in range(1, 8))
    return y * np.minimum(1, t / 0.004) * np.clip((d - t) / 0.1, 0, 1) * vol * 0.45


def strings(notes, d, vol=1.0, a=1.0, cut=1300):
    t = t_(d)
    y = np.zeros_like(t)
    for n in notes:
        for det in (0.996, 1.0, 1.004):
            ph = 2 * np.pi * nf(n) * det * t + 0.25 * np.sin(2 * np.pi * 5 * t)
            y += 2 * ((ph / (2 * np.pi)) % 1) - 1
    return lp(y, cut) / (3 * len(notes)) * env(d, a, 0.8) * vol


def pizz(n, vol=1.0):
    t = t_(0.5)
    f = nf(n)
    return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6)) * np.exp(-t * 9) * vol * 0.45


def lowpad(notes, d, vol=1.0):
    return strings(notes, d, vol, a=1.6, cut=600)


def drum(vol=1.0, f=60):
    t = t_(0.8)
    body = np.concatenate([chirp(f * 1.6, f, 0.3), np.zeros(len(t) - int(0.3 * SR))])
    return (body + lp(rng.standard_normal(len(t)), 500) * 0.3) * np.exp(-t * 4) * vol


def tick(vol=1.0):
    t = t_(0.04)
    return bp(rng.standard_normal(len(t)), 2000, 7000) * np.exp(-t * 90) * vol



def brass(notes, d, vol=1.0):
    t = t_(d)
    y = np.zeros_like(t)
    for n in notes:
        ph = 2 * np.pi * nf(n) * t
        y += 2 * ((ph / (2 * np.pi)) % 1) - 1
    return lp(y / len(notes), 900 + 1600 * np.exp(-0.0)) * env(d, 0.06, 0.3) * vol * 0.5


def taiko(vol=1.0, f=55):
    t = t_(1.0)
    body = np.concatenate([chirp(f * 1.7, f, 0.35), np.zeros(len(t) - int(0.35 * SR))])
    return (body * 1.1 + lp(rng.standard_normal(len(t)), 600) * 0.35) * np.exp(-t * 3.5) * vol


D_MIN = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]  # Dm Bb C A
D_MAJ = [[50, 54, 57], [55, 59, 62], [47, 50, 54], [57, 61, 64]]  # D G Bm A
WONDER = [74, 76, 78, 81, 79, 78, 76, 74, 73, 74, 76, 0, 78, 76, 74, 0]


def section(mood, d):
    y = np.zeros((int(d * SR) + SR * 3, 2))
    if mood == "suspense":
        place(y, lowpad([38, 45, 50], d, 0.5), 0)
        for at in np.arange(0, d, 0.9):
            place(y, taiko(0.35, 48), at)
        for i, at in enumerate(np.arange(0.4, d, 1.8)):
            place(y, pizz([62, 63][i % 2], 0.3), at)
    elif mood == "museum":
        beat = 60 / 90
        i = 0
        while i * beat < d:
            at = i * beat
            ch = D_MAJ[(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.5), at)
            place(y, pizz(ch[(i % 3)] + 12, 0.25), at + beat / 2)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.12, a=0.8), at)
            i += 1
    elif mood in ("wonder", "bittersweet"):
        beat = 60 / (76 if mood == "wonder" else 66)
        prog = D_MAJ if mood == "wonder" else [[50, 54, 57], [47, 50, 54], [43, 47, 50], [45, 49, 52]]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = prog[(i // 4) % 4]
            grow = min(1, at / max(1, d * 0.6))
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch] + [ch[0]], beat * 4, 0.16 + 0.18 * grow, a=1.0), at)
                place(y, brass([ch[0] - 12, ch[0]], beat * 4, 0.18 * grow), at)
            for kk, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12]):
                place(y, piano(n, 2.0, 0.15), at + kk * beat / 3)
            if WONDER[i % 16] and i % 2 == 0:
                place(y, piano(WONDER[i % 16], 2.2, 0.26), at)
            i += 1
    elif mood == "cute":
        beat = 60 / 108
        mel = [74, 78, 81, 78, 76, 79, 83, 79, 78, 76, 74, 0, 76, 78, 74, 0]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = D_MAJ[(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.55), at)
            if mel[i % 16]:
                place(y, verb(musicbox(mel[i % 16], 1.4, 0.3)), at)
            if i % 2:
                place(y, pizz(ch[2], 0.3), at)
            i += 1
    elif mood in ("chase", "danger"):
        beat = 60 / (150 if mood == "chase" else 120)
        i = 0
        while i * beat < d:
            at = i * beat
            ch = D_MIN[(i // 8) % 4]
            place(y, taiko(0.7 if i % 2 == 0 else 0.35, 52), at)
            if i % 4 == 2:
                place(y, taiko(0.5, 75), at)
            place(y, pizz(ch[0] - 12, 0.55), at)
            place(y, pizz(ch[i % 3], 0.3), at + beat / 2)
            if i % 8 == 0:
                place(y, strings([n + 12 for n in ch] + [ch[0]], beat * 8, 0.3, a=0.3, cut=2000), at)
                place(y, brass([ch[0] - 12, ch[0], ch[2]], beat * 4, 0.35 if mood == "danger" else 0.22), at)
            i += 1
    elif mood == "ending":
        beat = 60 / 84
        i = 0
        while i * beat < d:
            at = i * beat
            ch = D_MAJ[(i // 4) % 4]
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.2, a=0.8), at)
            for kk, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.6, 0.16), at + kk * beat / 4)
            if WONDER[i % 16]:
                place(y, piano(WONDER[i % 16], 1.6, 0.22), at)
            i += 1
    return y[: int(d * SR)]


def music():
    total = TL["durationSec"] + 0.5
    L = np.zeros((int(total * SR), 2))
    for sc in TL["scenes"]:
        s, e = sc["start"], sc["end"]
        y = section(sc["mood"], e - s + 0.8)
        n_in, n_out = int(0.5 * SR), int(0.8 * SR)
        fade = np.ones(len(y))
        fade[:n_in] = np.linspace(0, 1, n_in)
        fade[-n_out:] = np.linspace(1, 0, n_out)
        place(L, y * fade[:, None], max(0, s - 0.3))
    fe = int(TL["durationSec"] * SR)
    fs = int((TL["durationSec"] - 2.0) * SR)
    L[fs:fe] *= np.linspace(1, 0, fe - fs)[:, None]
    L[fe:] = 0
    L[:, 1] = np.roll(L[:, 1], int(0.012 * SR))
    for dl, g in [(0.13, 0.22), (0.31, 0.12), (0.52, 0.06)]:
        k = int(dl * SR)
        L[k:] += L[:-k] * g
    return np.tanh(L * 1.05) * 0.85




if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    need = {}
    for x in TL["sfx"]:
        if x["id"] in AMB:
            need[x["id"]] = max(need.get(x["id"], 0), x.get("len", 10))
    for k_, d in need.items():
        write(f"sfx_{k_}.wav", AMB[k_](d + 0.6))
    for name in sorted({x["id"] for x in TL["sfx"] if x["id"] not in AMB}):
        write(f"sfx_{name}.wav", SFX[name]())
    print("ambiences", len(need), "effects", len({x['id'] for x in TL['sfx']}) - len(need))
    write("music.wav", music())
    print("music done")
