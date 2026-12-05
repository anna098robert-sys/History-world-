"""Sound design + original score for "What If Your Crush Was a Vampire?!".

Gently spooky, never horror: music box, soft strings, warm piano, low pads.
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
rng = np.random.default_rng(1926)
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


# ------------------------------------------------------------ ambiences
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


def amb_roof(d):
    return tile(lambda dd: wind(dd, 0.8) * 0.9 + crickets(dd, 0.012), d)


def amb_library(d):
    def seg(dd):
        y = lp(noise(dd), 250) * 0.12  # room tone
        for i in range(int(dd)):  # old wall clock tick-tock
            tt = t_(0.05)
            place(y, bp(rng.standard_normal(len(tt)), 1500, 5000) * np.exp(-tt * 90) * (0.35 if i % 2 else 0.25), i * 1.0)
        for _ in range(2):  # page turns
            tt = t_(0.4)
            place(y, bp(rng.standard_normal(len(tt)), 1000, 6000) * np.sin(np.pi * tt / 0.4) * 0.12, rng.uniform(0, dd - 0.5))
        return y
    return tile(seg, d)


def amb_night(d):
    return tile(lambda dd: wind(dd, 0.4) * 0.45 + crickets(dd, 0.025), d)


def amb_tower(d):
    def seg(dd):
        y = wind(dd, 0.6) * 0.5
        for i in range(int(dd * 2)):  # heavy gear clicks, echoing
            tt = t_(0.12)
            place(y, (np.sin(2 * np.pi * 180 * tt) + bp(rng.standard_normal(len(tt)), 600, 3000) * 0.5) * np.exp(-tt * 40) * 0.25, i * 0.5)
        return verb(y)[: len(y)]
    return tile(seg, d)


def amb_dawn(d):
    def seg(dd):
        y = wind(dd, 0.3) * 0.3
        for _ in range(10):
            tt = t_(0.3)
            place(y, np.sin(2 * np.pi * np.cumsum(2800 + 700 * np.sin(2 * np.pi * rng.uniform(8, 16) * tt)) / SR) * np.sin(np.pi * tt / 0.3) * 0.07, rng.uniform(0, dd - 0.4))
        return y
    return tile(seg, d)


def amb_bedroom(d):
    return tile(lambda dd: lp(noise(dd), 200) * 0.1 + crickets(dd, 0.01), d)


# ------------------------------------------------------------ one-shots
def sfx_hit():
    d = 2.2
    t = t_(d)
    sub = chirp(90, 32, d) * np.exp(-t * 2.2)
    shimmer = sum(np.sin(2 * np.pi * f * t) for f in [880, 1320, 1975]) / 3 * np.exp(-t * 2.5) * 0.2
    return np.tanh((sub + lp(noise(d), 700) * np.exp(-t * 7) * 0.5 + shimmer) * 1.4)


def flap(n=8, d=1.6, vol=0.5):
    y = np.zeros(int(d * SR))
    for _ in range(n):
        st = rng.uniform(0, d - 0.4)
        for k in range(int(rng.uniform(3, 6))):
            tt = t_(0.06)
            place(y, bp(rng.standard_normal(len(tt)), 300, 2500) * np.sin(np.pi * tt / 0.06) * rng.uniform(0.4, 1), st + k * 0.07)
    return y * vol


def sfx_bats():
    y = flap(10, 2.2, 0.8)
    for _ in range(4):  # high squeaks
        tt = t_(0.08)
        place(y, np.sin(2 * np.pi * np.cumsum(np.full(len(tt), rng.uniform(5000, 7000))) / SR) * np.sin(np.pi * tt / 0.08) * 0.1, rng.uniform(0, 1.8))
    return pan(y, -0.4) + pan(np.roll(y, 4000), 0.4)


def sfx_batswarm():
    return np.concatenate([sfx_bats(), sfx_bats()]) * 1.2


def sfx_glow():
    d = 1.8
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * 4 * t)) / (k + 1) for k, f in enumerate([523, 784, 1046, 1568]))
    return verb(y * np.minimum(1, t / 0.6) * np.exp(-np.maximum(0, t - 0.8) * 2.5) * 0.3)


def sfx_crossbow_load():
    y = np.zeros(int(0.8 * SR))
    for at in [0, 0.18, 0.36]:
        tt = t_(0.08)
        place(y, (bp(rng.standard_normal(len(tt)), 1500, 6000) + np.sin(2 * np.pi * 900 * tt) * 0.4) * np.exp(-tt * 60), at)
    return y


def sfx_scratch():
    d = 0.6
    t = t_(d)
    n = noise(d)
    seg = int(0.03 * SR)
    y = np.zeros_like(n)
    for i in range(0, len(n) - seg, seg):
        c = 500 + 3000 * abs(np.sin(2 * np.pi * 2.4 * i / SR))
        y[i:i + seg] = bp(n[i:i + seg], c * 0.5, c * 1.5)
    return (y * 1.5 + chirp(1600, 140, d) * 0.4) * np.exp(-t * 2.5)


def sfx_rewind():
    d = 0.9
    t = t_(d)
    f = 300 + 2800 * (t / d) ** 2 + 300 * np.sin(2 * np.pi * 26 * t)
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15 + bp(noise(d), 2000, 8000) * 0.25) * env(d, 0.02, 0.1)


def sfx_doors():
    d = 1.6
    t = t_(d)
    f = 65 + 25 * np.sin(2 * np.pi * 0.8 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    creak = bp(2 * ((ph / (2 * np.pi)) % 1) - 1, 300, 2400) * env(d, 0.1, 0.4) * 0.5
    return verb(creak + lp(noise(d), 180) * np.exp(-t * 6) * np.minimum(1, t / 0.6) * 0.8)


def sfx_flicker():
    d = 1.2
    t = t_(d)
    gate = (np.sin(2 * np.pi * 9 * t) > 0.2) * np.exp(-t * 1.5)
    return (bp(noise(d), 2000, 7000) * 0.2 + np.sin(2 * np.pi * 120 * t) * 0.15) * gate


def sfx_pencils():
    y = np.zeros(int(1.0 * SR))
    for _ in range(8):
        tt = t_(0.15)
        place(y, (np.sin(2 * np.pi * rng.uniform(900, 1800) * tt) * np.exp(-tt * 40) + bp(rng.standard_normal(len(tt)), 1500, 6000) * np.exp(-tt * 60) * 0.5) * 0.4, rng.uniform(0, 0.8))
    return y


def sfx_catch():
    d = 0.35
    t = t_(d)
    return bp(noise(d), 800, 6000) * np.sin(np.pi * t / d) ** 3 * 0.9 + np.sin(2 * np.pi * 220 * t) * np.exp(-np.maximum(0, t - 0.25) * 60) * (t > 0.25) * 0.5


def sfx_shimmer():
    d = 1.4
    y = np.zeros(int(d * SR))
    for _ in range(14):
        tt = t_(0.35)
        place(y, np.sin(2 * np.pi * rng.uniform(1800, 5200) * tt) * np.exp(-tt * 12) * rng.uniform(0.3, 1), rng.uniform(0, d - 0.35))
    return verb(y * 0.35)


def sfx_wrapper():
    y = np.zeros(int(0.6 * SR))
    for _ in range(40):
        st = int(rng.uniform(0, 0.5) * SR)
        n = int(0.006 * SR)
        y[st:st + n] += rng.standard_normal(n) * rng.uniform(0.2, 1)
    return hp(y, 2000) * 0.7


def sfx_dun():
    """Soft comedic 'dun-dun' on pizzicato strings."""
    y = np.zeros(int(1.2 * SR))
    for at, f in [(0, 196), (0.28, 185)]:
        tt = t_(0.6)
        place(y, sum(np.sin(2 * np.pi * f * k * tt) / k for k in range(1, 6)) * np.exp(-tt * 7) * 0.5, at)
    return y


def sfx_shutter():
    y = np.zeros(int(0.4 * SR))
    for at in [0, 0.09]:
        tt = t_(0.05)
        place(y, bp(rng.standard_normal(len(tt)), 1500, 7000) * np.exp(-tt * 80), at)
    return y


def sfx_frost():
    d = 1.6
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t) for f in [2637, 3136, 3951]) / 3 * np.exp(-t * 2) * 0.25
    return y + hp(noise(d), 5000) * np.exp(-t * 3) * 0.1


def sfx_slurp():
    d = 0.6
    t = t_(d)
    f = 300 + 500 * t / d
    return bp(noise(d), 300, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t)) * np.sin(np.pi * t / d) * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.05


def sfx_heartbeat():
    d = 3.2
    y = np.zeros(int(d * SR))
    at = 0.0
    while at < d - 0.4:
        for k, g in [(0, 1), (0.18, 0.7)]:
            tt = t_(0.25)
            place(y, np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 18) * g, at + k)
        at += 0.66
    return lp(y, 280) * 1.6


def sfx_dust():
    d = 1.0
    t = t_(d)
    return bp(noise(d), 400, 3000) * np.sin(np.pi * t / d) ** 2 * 0.6


def sfx_sting():
    """Gentle mysterious sting: low swell + celesta cluster (not a jump scare)."""
    d = 2.6
    t = t_(d)
    swell = lp(sum(np.sin(2 * np.pi * f * t) for f in [110, 116.5, 164.8]) / 3, 1200) * np.minimum(1, t / 0.4) * np.exp(-t * 0.9) * 0.6
    cel = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) for f in [880, 932, 1318]) / 3 * 0.25
    return verb(swell + cel)


def sfx_steps():
    y = np.zeros(int(2.4 * SR))
    for i in range(5):
        tt = t_(0.16)
        place(y, (np.sin(2 * np.pi * 100 * tt) * np.exp(-tt * 30) + bp(rng.standard_normal(len(tt)), 900, 4000) * np.exp(-tt * 45) * 0.4) * 0.5, 0.1 + i * 0.45)
    return verb(y)


def sfx_clang():
    d = 1.6
    t = t_(d)
    ring = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * g * np.exp(-t * dc) for f, g, dc in [(420, 1, 3), (980, 0.6, 4), (1530, 0.4, 5), (2410, 0.3, 7)])
    return verb(ring * 0.4 + lp(noise(d), 1500) * np.exp(-t * 30) * 0.8)


def sfx_reveal():
    """Rising eerie swell with whispering air — the vampire reveal."""
    d = 3.0
    t = t_(d)
    tone = sum(np.sin(2 * np.pi * f * t * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))) for f in [146.8, 155.6, 220, 293.7]) / 4
    y = lp(tone, 1600) * (t / d) ** 1.5 * np.exp(-np.maximum(0, t - 2.2) * 5)
    air = bp(noise(d), 1500, 6000) * (t / d) ** 2 * 0.25 * np.exp(-np.maximum(0, t - 2.2) * 5)
    return verb(y * 0.8 + air)


def sfx_boing():
    d = 0.7
    t = t_(d)
    f = 200 + 260 * np.exp(-t * 4) * (1 + 0.3 * np.sin(2 * np.pi * 14 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.6


def sfx_bong():
    """The clock tower bell striking midnight."""
    d = 4.0
    t = t_(d)
    y = sum(np.sin(2 * np.pi * 98 * r * t) * g * np.exp(-t * dc) for r, g, dc in [(0.5, 0.6, 0.6), (1, 1, 0.9), (1.19, 0.5, 1.3), (1.5, 0.4, 1.6), (2.0, 0.35, 2.0), (2.74, 0.2, 3)])
    return verb(y * 0.55, ((0.11, 0.35), (0.25, 0.22), (0.43, 0.12)))


def sfx_thwack():
    d = 0.8
    t = t_(d)
    zip_ = bp(noise(0.18), 2000, 9000) * np.linspace(0, 1, int(0.18 * SR)) * 0.6
    y = np.zeros_like(t)
    place(y, zip_, 0)
    place(y, (lp(noise(0.5), 1200) * np.exp(-t_(0.5) * 25) * 1.5 + np.sin(2 * np.pi * 140 * t_(0.5)) * np.exp(-t_(0.5) * 18)), 0.18)
    return np.tanh(y * 1.3)


def sfx_whoosh_big():
    d = 1.2
    t = t_(d)
    n = noise(d)
    y = lp(n, 2500) * np.sin(np.pi * t / d) ** 2
    return pan(y * 1.4, 0) + pan(bp(n, 1500, 7000) * np.sin(np.pi * t / d) ** 4 * 0.5, 0.5)


def sfx_clash():
    d = 0.9
    t = t_(d)
    return verb(np.tanh((lp(noise(d), 600) * np.exp(-t * 14) * 2 + sum(np.sin(2 * np.pi * f * t) for f in [660, 990]) * np.exp(-t * 6) * 0.3) * 1.2))


def sfx_spark():
    y = np.zeros(int(0.8 * SR))
    for _ in range(30):
        st = int(rng.uniform(0, 0.6) * SR)
        n = int(0.004 * SR)
        y[st:st + n] += rng.standard_normal(n)
    t = t_(0.8)
    return hp(y, 3000) * 0.6 + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 6) * 0.15


def sfx_sizzle():
    d = 1.6
    t = t_(d)
    return hp(noise(d), 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.exp(-t * 1.2) * 0.4


def sfx_buzz():
    d = 0.9
    t = t_(d)
    gate = ((t % 0.45) < 0.3)
    return np.sin(2 * np.pi * 160 * t) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 40 * t))) * gate * 0.35


def sfx_notify():
    y = np.zeros(int(1.0 * SR))
    for k, f in enumerate([1175, 988]):  # descending = ominous
        tt = t_(0.5)
        place(y, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 7) * 0.5, k * 0.16)
    return verb(y)


def sfx_curtain():
    d = 1.4
    t = t_(d)
    return bp(noise(d), 300, 2500) * np.sin(np.pi * t / d) ** 2 * 0.5


def sfx_chime():
    d = 3.0
    t = t_(d)
    y = np.zeros_like(t)
    for k, f in enumerate([1047, 1319, 1568, 2093]):
        place(y, np.sin(2 * np.pi * f * t_(2.5)) * np.exp(-t_(2.5) * 2) * 0.25, k * 0.14)
    return verb(y)


def sfx_pop():
    d = 0.2
    t = t_(d)
    return chirp(900, 300, d) * np.exp(-t * 24) * 0.7


AMB = {k[4:]: v for k, v in dict(globals()).items() if k.startswith("amb_") and callable(v)}
SFX = {k[4:]: v for k, v in dict(globals()).items() if k.startswith("sfx_") and callable(v)}

# ---------------------------------------------------------------- MUSIC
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


# A gentle minor lullaby used as the episode's theme (music box).
THEME = [76, 79, 81, 79, 76, 74, 72, 74, 76, 0, 71, 72, 74, 72, 69, 0]
AM = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 56, 59]]  # Am F C E


def section(mood, d):
    y = np.zeros((int(d * SR) + SR * 3, 2))
    if mood == "eerie":
        place(y, lowpad([45, 52, 57], d, 0.5), 0)
        for i, n in enumerate(THEME):
            if n and i * 0.55 < d:
                place(y, verb(musicbox(n + 12, 2.0, 0.5)), i * 0.55)
        for at in np.arange(0, d, 0.7):
            place(y, drum(0.25, 50), at) if int(at / 0.7) % 2 == 0 else None
    elif mood == "dreamy":
        beat = 60 / 84
        i = 0
        while i * beat < d:
            at = i * beat
            ch = AM[(i // 4) % 4]
            for k, n in enumerate([ch[0], ch[1] + 12, ch[2] + 12, ch[1] + 12]):
                place(y, piano(n, 1.6, 0.18), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.15, a=1.2), at)
            if THEME[i % 16] and i % 2 == 0:
                place(y, verb(musicbox(THEME[i % 16] + 12, 2.0, 0.35)), at)
            i += 1
    elif mood == "mystery":
        beat = 60 / 96
        i = 0
        while i * beat < d:
            at = i * beat
            ch = AM[(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.7), at)
            if i % 2:
                place(y, pizz(ch[2], 0.35), at)
            place(y, tick(0.15), at + beat / 2)
            if i % 4 == 0:
                place(y, lowpad([n for n in ch], beat * 4, 0.25), at)
            if THEME[(i * 3) % 16] and i % 3 == 0:
                place(y, verb(musicbox(THEME[(i * 3) % 16] + 12, 1.8, 0.3)), at)
            i += 1
    elif mood == "tower":
        place(y, lowpad([45, 52], d, 0.4), 0)
        for i, at in enumerate(np.arange(0, d, 1.0)):
            place(y, tick(0.2), at)
        # gentle romantic piano enters in the second half
        half = d * 0.55
        beat = 60 / 72
        i = 0
        while half + i * beat < d:
            at = half + i * beat
            ch = AM[(i // 4) % 4]
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12]):
                place(y, piano(n, 2.0, 0.2), at + k * beat / 3)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.16, a=1.4), at)
            i += 1
        for i, n in enumerate(THEME):
            if n and 2 + i * 0.7 < half:
                place(y, verb(musicbox(n + 12, 2.0, 0.3)), 2 + i * 0.7)
    elif mood == "danger":
        beat = 60 / 120
        i = 0
        while i * beat < d:
            at = i * beat
            ch = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]][(i // 8) % 4]
            place(y, drum(0.55 if i % 2 == 0 else 0.25, 55), at)
            place(y, pizz(ch[0] - 12, 0.6), at)
            place(y, pizz(ch[i % 3], 0.3), at + beat / 2)
            if i % 8 == 0:
                place(y, strings([n for n in ch] + [ch[0] + 12], beat * 8, 0.3, a=0.4, cut=1800), at)
            i += 1
    elif mood == "tender":
        beat = 60 / 70
        prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = prog[(i // 4) % 4]
            grow = min(1, at / max(1, d * 0.7))
            for k, n in enumerate([ch[0] - 12, ch[0], ch[2], ch[1] + 12]):
                place(y, piano(n, 2.2, 0.2), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.12 + 0.15 * grow, a=1.2), at)
            if THEME[i % 16] and i % 2 == 0:
                place(y, piano(THEME[i % 16] + 12, 2.0, 0.22), at)
            i += 1
    elif mood == "cliff":
        place(y, lowpad([45, 46, 52], d, 0.45), 0)
        for i, n in enumerate([76, 79, 81, 79, 76, 75]):
            place(y, verb(musicbox(n + 12, 2.4, 0.4)), 0.5 + i * 0.9)
        for at in np.arange(0, d, 0.66):
            place(y, drum(0.2, 48), at)
    elif mood == "outro":
        for i, n in enumerate(THEME):
            if n and i * 0.5 < d:
                place(y, verb(musicbox(n + 12, 2.0, 0.45)), i * 0.5)
        place(y, strings([57, 64, 69, 72], d, 0.22, a=0.8), 0)
        place(y, piano(45, d, 0.3), 0)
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
        if x["id"].startswith("amb_"):
            need[x["id"]] = max(need.get(x["id"], 0), x.get("len", 10))
    for k, d in need.items():
        write(f"sfx_{k}.wav", AMB[k[4:]](d + 0.6))
    for name in sorted({x["id"] for x in TL["sfx"] if not x["id"].startswith("amb_")}):
        write(f"sfx_{name}.wav", SFX[name]())
    print("sfx:", len(need), "ambiences +", len({x['id'] for x in TL['sfx']}) - len(need), "effects")
    write("music.wav", music())
    print("music done")
