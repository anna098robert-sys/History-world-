"""Sound design + original score for "What If You and Your Crush Found a Secret Room at School?".

Cozy -> mysterious -> suspense (spooky, never too scary) -> sweet ending: piano, music box, soft strings, plucks.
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
rng = np.random.default_rng(2027)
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



# ------------------------------------------------------------ house ambiences
def amb_school(d):
    def seg(dd):
        t = t_(dd)
        y = np.zeros_like(t)
        for _ in range(40):
            st = rng.uniform(0, dd - 1.2)
            ln = rng.uniform(0.4, 1.0)
            m = (t >= st) & (t < st + ln)
            tt = t[m] - st
            ph = 2 * np.pi * np.cumsum(rng.uniform(150, 320) * (1 + 0.1 * np.sin(2 * np.pi * 3 * tt))) / SR
            y[m] += sum(np.sin(k * ph) / k for k in range(1, 8)) * np.sin(np.pi * tt / ln)
        return bp(y, 300, 1800) * 0.25 + bp(noise(dd), 200, 1500) * 0.08
    return tile(seg, d)


def amb_rain(d):
    def seg(dd):
        y = bp(noise(dd), 800, 6000) * 0.25 + lp(noise(dd), 300) * 0.15
        for _ in range(int(dd * 25)):
            tt = t_(0.02)
            place(y, bp(rng.standard_normal(len(tt)), 2000, 8000) * np.exp(-tt * 200) * rng.uniform(0.1, 0.4), rng.uniform(0, dd - 0.05))
        return y
    return tile(seg, d)


def amb_rain_heavy(d):
    return tile(lambda dd: bp(noise(dd), 500, 6000) * 0.5 + lp(noise(dd), 250) * 0.3, d)


def amb_kitchen(d):
    return tile(lambda dd: lp(noise(dd), 180) * 0.12 + np.sin(2 * np.pi * 60 * t_(dd)) * 0.01, d)


def amb_night_porch(d):
    def seg(dd):
        y = wind(dd, 0.3) * 0.2 + crickets(dd, 0.03)
        for _ in range(8):  # dripping after the rain
            tt = t_(0.15)
            place(y, np.sin(2 * np.pi * np.cumsum(1200 * (1 + 2 * np.exp(-tt * 40))) / SR) * np.exp(-tt * 30) * 0.12, rng.uniform(0, dd - 0.2))
        return y
    return tile(seg, d)


# ------------------------------------------------------------ comedy / romance one-shots
def sfx_alarm():
    d = 5.2
    t = t_(d)
    gate = ((t * 3) % 1) < 0.5
    return np.sign(np.sin(2 * np.pi * 3100 * t)) * gate * 0.12 * env(d, 0.01, 0.1)


def sfx_boil():
    d = 6.0
    y = lp(noise(d), 500) * 0.3
    for _ in range(int(d * 18)):
        tt = t_(0.06)
        place(y, np.sin(2 * np.pi * np.cumsum(np.full(len(tt), rng.uniform(300, 900)) * (1 + 3 * tt)) / SR) * np.exp(-tt * 50) * 0.3, rng.uniform(0, d - 0.1))
    return y * env(d, 0.3, 0.3)


def sfx_extinguisher():
    d = 1.4
    t = t_(d)
    return hp(noise(d), 1200) * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.3, 0, 1) * 0.6 + lp(noise(d), 300) * np.exp(-t * 6) * 0.4


def sfx_ghost():
    d = 1.4
    t = t_(d)
    f = 400 + 300 * np.sin(2 * np.pi * 2 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.25 + bp(noise(d), 800, 3000) * np.sin(np.pi * t / d) * 0.1


def sfx_whoosh():
    d = 0.5
    t = t_(d)
    return pan(bp(noise(d), 500, 5000) * np.sin(np.pi * t / d) ** 2 * 1.4, 0)


def sfx_closet():
    d = 1.2
    y = np.zeros(int(d * SR))
    for at in [0, 0.25, 0.5, 0.9]:
        tt = t_(0.2)
        place(y, (lp(rng.standard_normal(len(tt)), 600) * np.exp(-tt * 25) + np.sin(2 * np.pi * 160 * tt) * np.exp(-tt * 30) * 0.5), at)
    return y


def sfx_spray():
    d = 1.0
    t = t_(d)
    return hp(noise(d), 3000) * env(d, 0.03, 0.2) * 0.5


def sfx_doorbell():
    y = np.zeros(int(2.0 * SR))
    for at, f in [(0, 659), (0.45, 523)]:
        tt = t_(1.4)
        place(y, (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 2.5) * 0.45, at)
    return verb(y)


def sfx_door():
    d = 1.0
    t = t_(d)
    f = 120 + 40 * np.sin(2 * np.pi * 1.2 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return bp(2 * ((ph / (2 * np.pi)) % 1) - 1, 400, 2400) * env(d, 0.05, 0.3) * 0.25 + bp(noise(d), 300, 3000) * np.exp(-t * 4) * 0.2


def sfx_roar():
    """Tiny cartoon dinosaur 'rawr'."""
    d = 0.7
    t = t_(d)
    f = 220 - 80 * t / d
    ph = 2 * np.pi * np.cumsum(f) / SR
    return bp(sum(np.sin(k * ph) / k for k in range(1, 12)), 300, 2500) * env(d, 0.05, 0.2) * 0.6


def sfx_tick():
    d = 3.0
    y = np.zeros(int(d * SR))
    for i in range(int(d / 0.6)):
        tt = t_(0.05)
        place(y, bp(rng.standard_normal(len(tt)), 2000, 7000) * np.exp(-tt * 90) * (0.6 if i % 2 else 0.4), i * 0.6)
    return y


def sfx_gulp():
    d = 0.4
    t = t_(d)
    f = 260 * np.exp(-((t - 0.12) ** 2) / 0.002) + 120
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - 0.13) ** 2) / 0.004), 900) * 1.2


def sfx_laugh_hit():
    d = 1.2
    t = t_(d)
    return sum(np.sin(2 * np.pi * f * t) for f in [523, 659, 784]) / 3 * np.exp(-t * 2.5) * 0.4


def sfx_snap():
    y = np.zeros(int(0.6 * SR))
    for i in range(5):
        tt = t_(0.03)
        place(y, bp(rng.standard_normal(len(tt)), 2000, 8000) * np.exp(-tt * 150), i * 0.08)
    return y


def sfx_flour():
    d = 0.5
    t = t_(d)
    return bp(noise(d), 800, 5000) * np.exp(-t * 8) * 0.6


def sfx_sparkle():
    return sfx_shimmer()


def sfx_sad():
    """One sad violin note."""
    d = 2.4
    t = t_(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.5)
    ph = 2 * np.pi * np.cumsum(440 * vib) / SR
    y = lp(sum(np.sin(k * ph) / k for k in range(1, 10)), 2500) * env(d, 0.3, 0.8) * 0.3
    return verb(y)


def sfx_pour():
    d = 1.2
    t = t_(d)
    return bp(noise(d), 400, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)) * env(d, 0.05, 0.2) * 0.5


def sfx_eruption():
    d = 1.8
    t = t_(d)
    return np.tanh((lp(noise(d), 700) * np.exp(-t * 2.5) * 1.6 + bp(noise(d), 1500, 6000) * np.exp(-t * 3) * 0.6 + chirp(80, 200, d) * np.exp(-t * 3) * 0.6) * 1.2)


def sfx_drip():
    y = np.zeros(int(1.4 * SR))
    for at in [0, 0.45, 0.8, 1.1]:
        tt = t_(0.15)
        place(y, np.sin(2 * np.pi * np.cumsum(900 * (1 + 2 * np.exp(-tt * 40))) / SR) * np.exp(-tt * 30) * 0.5, at)
    return y


def sfx_crickets():
    return crickets(2.4, 0.12) * env(2.4, 0.1, 0.4)


def sfx_thunder():
    d = 3.5
    t = t_(d)
    crack = bp(noise(d), 200, 4000) * np.exp(-t * 6) * 1.2
    rumble = lp(noise(d), 120) * (np.exp(-t * 0.9)) * 2.2
    return np.tanh((crack + rumble) * 1.2)


def sfx_powerdown():
    d = 1.0
    t = t_(d)
    return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 2.5)) / SR) * np.exp(-t * 2) * 0.4


def sfx_powerup():
    d = 0.8
    t = t_(d)
    return (np.sin(2 * np.pi * np.cumsum(60 + 200 * t / d) / SR) * 0.3 + bp(noise(d), 2000, 7000) * np.exp(-t * 10) * 0.3) * env(d, 0.01, 0.1)


def sfx_fairy():
    y = np.zeros(int(1.6 * SR))
    for i, f in enumerate([1568, 1760, 2093, 2349, 2637]):
        tt = t_(0.8)
        place(y, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5) * 0.25, i * 0.12)
    return verb(y)


def sfx_freeze():
    d = 0.6
    t = t_(d)
    return chirp(1500, 300, d) * np.exp(-t * 4) * 0.3 + hp(noise(d), 4000) * np.exp(-t * 8) * 0.2


def sfx_unfreeze():
    d = 0.5
    t = t_(d)
    return chirp(300, 1500, d) * env(d, 0.05, 0.1) * 0.25


def sfx_tada():
    y = np.zeros(int(1.6 * SR))
    for at, notes in [(0, [523, 659]), (0.18, [784, 1047, 1319])]:
        tt = t_(1.2)
        place(y, sum(np.sign(np.sin(2 * np.pi * f * tt)) for f in notes) / len(notes) * np.exp(-tt * 3) * 0.2, at)
    return lp(y, 3000)


def sfx_tv():
    d = 2.5
    t = t_(d)
    return bp(noise(d), 300, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * t)) * 0.3 + np.sin(2 * np.pi * 440 * t) * (np.sin(2 * np.pi * 2 * t) > 0) * 0.08


def sfx_ringtone():
    y = np.zeros(int(2.4 * SR))
    for r in range(2):
        for i, f in enumerate([1319, 1568, 1319, 1760]):
            tt = t_(0.14)
            place(y, np.sin(2 * np.pi * f * tt) * env(0.14, 0.01, 0.04) * 0.3, r * 1.0 + i * 0.15)
    return y


def sfx_crash():
    d = 1.6
    t = t_(d)
    thud = lp(noise(d), 250) * np.exp(-t * 7) * 2
    soft = bp(noise(d), 300, 2000) * np.exp(-t * 3) * 0.6  # pillows + blankets
    return np.tanh((thud + soft) * 1.2)


def sfx_kiss():
    d = 0.35
    t = t_(d)
    return bp(noise(d), 1500, 6000) * np.exp(-((t - 0.08) ** 2) / 0.0008) * 0.6 + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 30) * 0.1


def sfx_buzz():
    d = 0.8
    t = t_(d)
    gate = ((t % 0.4) < 0.25)
    return np.sin(2 * np.pi * 170 * t) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 40 * t))) * gate * 0.3


# ------------------------------------------------------------ this episode
def amb_silence_room(d):
    return tile(lambda dd: lp(noise(dd), 180) * 0.12 + np.sin(2 * np.pi * 60 * t_(dd)) * 0.004, d)


def amb_wind(d):
    return tile(lambda dd: wind(dd, 0.9) * 0.8, d)


def amb_store(d):
    def f(dd):
        t = t_(dd)
        hum = (np.sin(2 * np.pi * 120 * t) * 0.02 + np.sin(2 * np.pi * 240 * t) * 0.008) * (1 + 0.2 * np.sin(2 * np.pi * 0.3 * t))
        return hum + lp(noise(dd), 300) * 0.06
    return tile(f, d)


def amb_leaves(d):
    def f(dd):
        y = wind(dd, 0.6) * 0.5
        r = bp(noise(dd), 2500, 7000) * 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.2 * t_(dd)) ** 2)
        y += r
        for k in range(14):
            place_mono(y, bp(noise(0.12), 1500, 5000) * env(0.12, 0.01, 0.1) * 0.12, rng.uniform(0, dd - 0.2))
        return y
    return tile(f, d)


def place_mono(buf, x, at):
    st = int(at * SR)
    x = x[: max(0, len(buf) - st)]
    buf[st:st + len(x)] += x


def amb_city_empty(d):
    def f(dd):
        y = wind(dd, 0.7) * 0.6
        t = t_(dd)
        y += np.sin(2 * np.pi * 880 * t) * ((t % 4) < 0.08) * 0.03  # far-off crossing beep
        return y
    return tile(f, d)


def amb_roof_wind(d):
    return tile(lambda dd: wind(dd, 0.8) * 0.7 + bp(noise(dd), 300, 900) * 0.03, d)


def amb_night_stars(d):
    return tile(lambda dd: wind(dd, 0.4) * 0.35 + crickets(dd, 0.016), d)


def amb_city_busy(d):
    def f(dd):
        y = lp(noise(dd), 700) * 0.18 + bp(noise(dd), 300, 2500) * 0.06
        t = t_(dd)
        for k in range(5):
            at = rng.uniform(0, dd - 2)
            m = (t > at) & (t < at + 1.6)
            y += np.sin(2 * np.pi * (rng.uniform(380, 520)) * t) * m * 0.05 * np.clip(1 - np.abs(t - at - 0.8) / 0.8, 0, 1)
        for k in range(8):
            place_mono(y, bp(noise(0.06), 800, 3000) * env(0.06, 0.003, 0.05) * 0.25, rng.uniform(0, dd - 0.1))
        return y
    return tile(f, d)


def amb_hallway(d):
    def f(dd):
        y = bp(noise(dd), 250, 2500) * 0.12 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t_(dd)))
        for k in range(30):
            place_mono(y, bp(noise(0.05), 600, 3000) * env(0.05, 0.002, 0.045) * 0.18, rng.uniform(0, dd - 0.1))
        return y
    return tile(f, d)


def sfx_bell():
    t = t_(2.4)
    y = sum(np.sin(2 * np.pi * 1320 * r * t) * g * np.exp(-t * dc) for r, g, dc in [(1, 1, 2.5), (2.76, 0.4, 4), (5.4, 0.2, 7)])
    return verb(y * 0.4)


def sfx_boop():
    return np.concatenate([chirp(500, 900, 0.12) * env(0.12, 0.005, 0.05), np.zeros(1000)]) * 0.35


def sfx_cart():
    d = 6.0
    t = t_(d)
    rattle = bp(noise(d), 800, 4000) * (0.5 + 0.5 * (np.sin(2 * np.pi * 14 * t) > 0.3))
    rumble = lp(noise(d), 200) * 0.8
    grow = np.minimum(1, t / 3)
    return (rattle * 0.25 + rumble * 0.5) * grow * env(d, 0.1, 0.8)


def sfx_crunch():
    y = np.zeros(int(2.6 * SR))
    for k in range(3):
        place_mono(y, bp(noise(0.22), 900, 6000) * env(0.22, 0.005, 0.18) * (rng.uniform(0.6, 1.0, int(0.22 * SR)) > 0.5) * 0.6, k * 0.8)
    return y


def sfx_door_open():
    d = 1.4
    t = t_(d)
    creak = np.sin(2 * np.pi * np.cumsum(300 + 80 * np.sin(2 * np.pi * 3 * t)) / SR) * 0.1 * env(d, 0.1, 0.4)
    return creak + lp(noise(d), 400) * 0.15 * env(d, 0.3, 0.8)


def sfx_glitch():
    d = 0.8
    y = np.zeros(int(d * SR))
    for k in range(10):
        seg = np.sign(np.sin(2 * np.pi * rng.uniform(80, 1200) * t_(0.05))) * 0.3
        place_mono(y, seg, rng.uniform(0, d - 0.06))
    return y + bp(noise(d), 2000, 8000) * 0.1 * env(d, 0.01, 0.3)


def sfx_paper():
    d = 0.9
    return bp(noise(d), 1500, 8000) * env(d, 0.02, 0.3) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t_(d)))) * 0.35


def sfx_record():
    d = 0.9
    return np.sin(2 * np.pi * np.cumsum(np.linspace(900, 60, int(d * SR))) / SR) * env(d, 0.01, 0.2) * 0.3 + bp(noise(d), 1000, 5000) * 0.06


def sfx_rise():
    d = 3.0
    t = t_(d)
    y = sum(np.sin(2 * np.pi * nf(n) * t * (1 + t * 0.15)) for n in (72, 76, 79, 84)) / 4
    return verb(y * env(d, 2.0, 0.6) * 0.35 + musicbox(96, 3.0, 0.3))


def sfx_run_steps():
    y = np.zeros(int(3 * SR))
    for k in range(12):
        place_mono(y, lp(noise(0.06), 900) * env(0.06, 0.002, 0.05) * 0.5, k * 0.22)
    return y


def sfx_shooting_star():
    d = 2.0
    t = t_(d)
    sh = bp(noise(d), 3000, 10000) * env(d, 0.4, 1.0) * 0.12
    tw = sum(musicbox(n, 2.0, 0.4) for n in (91, 95, 98))
    return verb(sh + tw[: len(sh)])


def sfx_sliding_door():
    d = 1.2
    return bp(noise(d), 200, 1500) * env(d, 0.15, 0.4) * 0.3


def sfx_spill():
    y = np.zeros(int(1.6 * SR))
    for k in range(40):
        place_mono(y, bp(noise(0.03), 2000, 7000) * env(0.03, 0.001, 0.025) * rng.uniform(0.1, 0.4), rng.uniform(0, 1.2) ** 1.5)
    return y


def sfx_stairs():
    y = np.zeros(int(4.5 * SR))
    for k in range(16):
        place_mono(y, lp(noise(0.08), 600) * env(0.08, 0.002, 0.07) * 0.6, k * 0.26)
    return verb(y)


def sfx_static():
    d = 1.4
    return bp(noise(d), 1000, 8000) * env(d, 0.01, 0.4) * 0.18


def sfx_swell():
    d = 3.0
    return strings([60, 64, 67, 72], d, 0.5, a=2.2, cut=2400)


def sfx_swing():
    d = 1.2
    return musicbox(84, d, 0.4)[: int(d * SR)] + chirp(400, 800, d) * env(d, 0.3, 0.6) * 0.05


def sfx_whiteout():
    d = 3.0
    t = t_(d)
    y = sum(np.sin(2 * np.pi * nf(n) * t) for n in (84, 88, 91, 96)) / 4 * env(d, 1.5, 1.2) * 0.3
    return verb(y + bp(noise(d), 4000, 12000) * env(d, 1.5, 1.2) * 0.05)


# ------------------------------------------------------------ secret-room episode
def amb_hall_night(d):
    def f(dd):
        t = t_(dd)
        hum = np.sin(2 * np.pi * 60 * t) * 0.012 + np.sin(2 * np.pi * 120 * t) * 0.006
        return hum + lp(noise(dd), 220) * 0.08 + wind(dd, 0.3) * 0.15
    return tile(f, d)


def amb_classroom(d):
    def f(dd):
        t = t_(dd)
        y = lp(noise(dd), 400) * 0.05
        y += (np.sin(2 * np.pi * 1.0 * t) > 0.995) * 0  # quiet room
        for k in range(int(dd)):
            place_mono(y, bp(noise(0.02), 2000, 6000) * env(0.02, 0.001, 0.018) * 0.12, k + 0.5)  # wall clock tick
        y += crickets(dd, 0.004)
        return y
    return tile(f, d)


def amb_secret_room(d):
    def f(dd):
        t = t_(dd)
        y = lp(noise(dd), 160) * 0.14 + np.sin(2 * np.pi * 55 * t) * 0.02 * (1 + 0.5 * np.sin(2 * np.pi * 0.1 * t))
        for k in range(3):
            place_mono(y, bp(noise(0.3), 300, 1200) * env(0.3, 0.05, 0.2) * 0.05, rng.uniform(0, dd - 0.4))
        return y
    return tile(f, d)


def amb_hallway_day(d):
    return amb_hallway(d)


def sfx_alarm_low():
    d = 3.0
    t = t_(d)
    return np.sin(2 * np.pi * (220 + 40 * np.sin(2 * np.pi * 1.2 * t)) * t) * env(d, 0.3, 1.0) * 0.25


def sfx_bang():
    d = 1.6
    t = t_(d)
    return verb((lp(noise(d), 500) * 0.9 + chirp(120, 40, d) * 0.8) * np.exp(-t * 5))


def sfx_slam():
    return sfx_bang() * 1.1


def sfx_beep():
    y = np.zeros(int(0.7 * SR))
    for k in range(2):
        b = np.sin(2 * np.pi * 1200 * t_(0.12)) * env(0.12, 0.005, 0.03) * 0.35
        place_mono(y, b, k * 0.22)
    return y


def sfx_boot():
    d = 2.2
    t = t_(d)
    whine = np.sin(2 * np.pi * np.cumsum(np.linspace(200, 9000, int(d * SR))) / SR) * 0.03
    hum = np.sin(2 * np.pi * 60 * t) * 0.1 + bp(noise(d), 100, 800) * 0.08
    base = (whine + hum) * env(d, 0.2, 0.5)
    bb = np.concatenate([np.zeros(int(1.5 * SR)), sfx_beep(), np.zeros(SR)])[: len(base)]
    return base + bb


def sfx_click():
    t = t_(0.1)
    return bp(noise(0.1), 1500, 6000) * np.exp(-t * 80) * 0.6


def sfx_clock():
    y = np.zeros(int(2.5 * SR))
    for k in range(4):
        place_mono(y, bp(noise(0.05), 1200 if k % 2 else 1800, 6000) * env(0.05, 0.001, 0.045) * 0.6, k * 0.5)
    return verb(y)


def sfx_ticking():
    d = 14.0
    y = np.zeros(int(d * SR))
    for k in range(int(d * 2)):
        place_mono(y, bp(noise(0.04), 1500 if k % 2 else 2200, 6000) * env(0.04, 0.001, 0.035) * 0.5, k * 0.5)
    return y


def sfx_creak():
    d = 2.4
    t = t_(d)
    f0 = 180 + 120 * np.sin(2 * np.pi * 0.6 * t) + 30 * np.sin(2 * np.pi * 7 * t)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f0 * 2) / SR) * 0.3
    return verb(lp(y, 1600) * env(d, 0.3, 0.6) * 0.18)


def sfx_drawer():
    d = 1.0
    a = bp(noise(d), 300, 2500) * env(d, 0.05, 0.3) * 0.35
    b = np.concatenate([np.zeros(int(0.8 * SR)), lp(noise(0.2), 500) * env(0.2, 0.002, 0.15) * 0.5, np.zeros(SR)])[: len(a)]
    return a + b


def sfx_drone():
    d = 6.0
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) for f in (55, 58.3, 82.4)) / 3
    return y * env(d, 1.5, 1.5) * 0.4 + lp(noise(d), 120) * 0.1 * env(d, 1.5, 1.5)


def sfx_flicker():
    d = 1.4
    y = np.zeros(int(d * SR))
    for k in range(6):
        place_mono(y, (np.sin(2 * np.pi * 120 * t_(0.08)) * 0.15 + bp(noise(0.08), 3000, 8000) * 0.1) * env(0.08, 0.005, 0.05), rng.uniform(0, d - 0.1))
    return y


def sfx_light():
    d = 3.0
    t = t_(d)
    y = sum(np.sin(2 * np.pi * nf(n) * t) for n in (72, 76, 79, 84)) / 4
    return verb(y * env(d, 0.05, 2.0) * 0.4 + bp(noise(d), 3000, 10000) * env(d, 0.01, 1.0) * 0.08)


def sfx_locker():
    d = 0.8
    t = t_(d)
    return (bp(noise(d), 400, 3000) * 0.4 + np.sin(2 * np.pi * 320 * t) * 0.2) * np.exp(-t * 9)


def sfx_pencil():
    d = 2.0
    return bp(noise(d), 2500, 8000) * env(d, 0.05, 0.3) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * t_(d)))) * 0.15


def sfx_rumble():
    d = 3.5
    t = t_(d)
    return lp(noise(d), 120) * env(d, 0.4, 1.0) * 0.9 * (1 + 0.4 * np.sin(2 * np.pi * 6 * t))


def sfx_scrape():
    d = 2.2
    t = t_(d)
    return bp(noise(d), 200, 1500) * env(d, 0.2, 0.4) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))


AMB = {"school": amb_school, "rain": amb_rain, "rain_heavy": amb_rain_heavy, "kitchen": amb_kitchen, "night": amb_night_stars, "silence_room": amb_silence_room, "wind": amb_wind, "store": amb_store, "leaves": amb_leaves, "city_empty": amb_city_empty, "roof_wind": amb_roof_wind, "city_busy": amb_city_busy, "hallway": amb_hallway, "hall_night": amb_hall_night, "classroom": amb_classroom, "secret_room": amb_secret_room, "hallway_day": amb_hallway_day}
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



C_PROG = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]]  # C G Am F
LOVE = [76, 79, 81, 79, 76, 74, 72, 74, 76, 0, 79, 77, 76, 74, 72, 0]


def bassoon(n, d, vol=1.0):
    t = t_(d)
    ph = 2 * np.pi * nf(n) * t
    y = lp(np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.3, 1200)
    return y * env(d, 0.03, 0.08) * vol


def section(mood, d):
    y = np.zeros((int(d * SR) + SR * 3, 2))
    if mood in ("chaos", "panic"):
        bpm = 150 if mood == "chaos" else 138
        beat = 60 / bpm
        mel = [76, 74, 72, 74, 76, 79, 76, 72, 74, 71, 72, 74, 76, 74, 72, 67]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.7), at)
            place(y, pizz(ch[1], 0.4), at + beat / 2)
            place(y, pizz(mel[i % 16], 0.45), at)
            place(y, tick(0.25), at + beat / 2)
            if i % 2 == 0:
                place(y, drum(0.3, 70), at)
            i += 1
    elif mood == "awkward":
        beat = 60 / 92
        mel = [60, 0, 64, 0, 62, 0, 59, 0, 60, 62, 64, 0, 67, 0, 65, 64]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.5), at)
            if mel[i % 16]:
                place(y, bassoon(mel[i % 16] - 12, beat * 0.8, 0.22), at)
            if i % 2:
                place(y, pizz(ch[2], 0.3), at)
            i += 1
    elif mood == "sad_comic":
        beat = 60 / 76
        i = 0
        while i * beat < d:
            at = i * beat
            ch = [[45, 48, 52], [41, 45, 48], [43, 47, 50], [40, 44, 47]][(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.5), at)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.18, a=0.8), at)
            if i % 2 == 0:
                place(y, pizz([69, 67, 64, 62][(i // 2) % 4], 0.3), at)
            i += 1
    elif mood in ("cozy", "tender"):
        beat = 60 / (78 if mood == "cozy" else 70)
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.6, 0.17), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.12, a=1.2), at)
            if LOVE[i % 16] and i % 2 == 0:
                place(y, verb(musicbox(LOVE[i % 16] + 12, 2.0, 0.3)), at)
            i += 1
    elif mood == "twist":
        # playful "ta-da" groove, then tender piano for the confession, then chaos
        beat = 60 / 72
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            grow = min(1, at / max(1, d * 0.75))
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.8, 0.18), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch] + [ch[0] + 24], beat * 4, 0.1 + 0.16 * grow, a=1.0), at)
            if LOVE[i % 16] and i % 2 == 0:
                place(y, piano(LOVE[i % 16] + 12, 2.0, 0.2), at)
            i += 1
    elif mood in ("mystery", "eerie"):
        # sparse music box + low pad: lonely, a little uncanny, never scary
        beat = 60 / 60
        prog = [[45, 52, 57], [41, 48, 53], [43, 50, 55], [40, 47, 52]]
        mel = [81, 0, 76, 0, 79, 0, 74, 0, 76, 0, 72, 0, 74, 0, 0, 0]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = prog[(i // 4) % 4]
            if i % 4 == 0:
                place(y, lowpad(ch, beat * 4.2, 0.2 if mood == "mystery" else 0.26), at)
            if mel[i % 16]:
                place(y, pan(verb(musicbox(mel[i % 16], 2.4, 0.32))[: int(3 * SR)], 0.3 * np.sin(i)), at)
            i += 1
    elif mood in ("comic", "playful"):
        bpm = 104 if mood == "comic" else 124
        beat = 60 / bpm
        mel = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 81, 79, 77, 76]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            place(y, pizz(ch[0] - 12, 0.6), at)
            place(y, pizz(ch[2], 0.35), at + beat / 2)
            if mood == "playful" or i % 2 == 0:
                place(y, pizz(mel[i % 16], 0.4), at)
            if mood == "playful":
                place(y, tick(0.2), at + beat / 2)
                if i % 2 == 0:
                    place(y, drum(0.25, 70), at)
            i += 1
    elif mood == "rain":
        beat = 60 / 66
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.8, 0.13), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.14, a=1.6), at)
            i += 1
    elif mood == "sad":
        beat = 60 / 62
        prog = [[45, 48, 52], [41, 45, 48], [43, 47, 50], [40, 44, 47]]
        mel = [76, 0, 74, 72, 71, 0, 72, 0, 69, 0, 71, 72, 74, 0, 0, 0]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = prog[(i // 4) % 4]
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch], beat * 4, 0.18, a=1.4), at)
            place(y, piano(ch[0] if i % 2 == 0 else ch[2] + 12, 1.8, 0.12), at)
            if mel[i % 16]:
                place(y, piano(mel[i % 16] + 12, 2.0, 0.16), at)
            i += 1
    elif mood in ("romantic", "ending"):
        beat = 60 / (68 if mood == "romantic" else 80)
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            grow = min(1, at / max(1, d * 0.6))
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.8, 0.16), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch] + [ch[0] + 24], beat * 4, 0.12 + 0.14 * grow, a=1.2), at)
            if LOVE[i % 16] and i % 2 == 0:
                place(y, verb(musicbox(LOVE[i % 16] + 12, 2.0, 0.28)), at)
            i += 1
    elif mood in ("suspense", "dread"):
        # low pulse + minor music box: spooky but gentle
        beat = 60 / (72 if mood == "suspense" else 58)
        prog = [[45, 52], [46, 53], [45, 52], [44, 51]]
        theme = [81, 0, 80, 0, 76, 0, 0, 0, 77, 0, 76, 0, 72, 0, 0, 0]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = prog[(i // 4) % 4]
            if i % 4 == 0:
                place(y, lowpad(ch, beat * 4.2, 0.32), at)
            if i % 2 == 0:
                place(y, drum(0.28 if mood == "suspense" else 0.35, 46), at)
            if theme[i % 16]:
                place(y, pan(verb(musicbox(theme[i % 16], 2.4, 0.3))[: int(3 * SR)], 0.4 * np.sin(i * 1.7)), at)
            i += 1
    elif mood == "danger":
        beat = 60 / 132
        i = 0
        while i * beat < d:
            at = i * beat
            ch = [[45, 48, 52], [46, 50, 53], [45, 48, 52], [44, 47, 52]][(i // 8) % 4]
            place(y, drum(0.45 if i % 2 == 0 else 0.2, 52), at)
            place(y, pizz(ch[0] - 12, 0.55), at)
            place(y, pizz(ch[i % 3] + 12, 0.25), at + beat / 2)
            place(y, tick(0.18), at + beat / 2)
            if i % 8 == 0:
                place(y, strings([n for n in ch] + [ch[0] + 12], beat * 8, 0.24, a=0.3, cut=1800), at)
            i += 1
    elif mood == "escape":
        # tension for the first third, then a bright release into the sunlight
        cut = d * 0.35
        beat = 60 / 132
        i = 0
        while i * beat < cut:
            at = i * beat
            place(y, drum(0.45 if i % 2 == 0 else 0.2, 52), at)
            place(y, pizz(45 - 12 if i % 4 < 2 else 46 - 12, 0.5), at)
            i += 1
        place(y, strings([60, 64, 67, 72], d - cut, 0.3, a=0.2, cut=2600), cut)
        beat = 60 / 96
        i = 0
        while cut + i * beat < d:
            at = cut + i * beat
            ch = C_PROG[(i // 4) % 4]
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.4, 0.18), at + k * beat / 4)
            if LOVE[i % 16]:
                place(y, piano(LOVE[i % 16] + 12, 1.4, 0.22), at)
            i += 1
    elif mood in ("warm", "outro"):
        beat = 60 / 84
        i = 0
        while i * beat < d:
            at = i * beat
            ch = C_PROG[(i // 4) % 4]
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.4, 0.18), at + k * beat / 4)
            if i % 4 == 0:
                place(y, strings([n + 12 for n in ch] + [ch[0] + 24], beat * 4, 0.22, a=0.8), at)
            if LOVE[i % 16]:
                place(y, piano(LOVE[i % 16] + 12, 1.4, 0.24), at)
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
    for k, d in need.items():
        write(f"sfx_{k}.wav", AMB[k](d + 0.6))
    for name in sorted({x["id"] for x in TL["sfx"] if x["id"] not in AMB}):
        write(f"sfx_{name}.wav", SFX[name]())
    print("ambiences", len(need), "effects", len({x['id'] for x in TL['sfx']}) - len(need))
    write("music.wav", music())
    print("music done")
