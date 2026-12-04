"""Synthesize all sound effects and the full original score for the episode.

Everything is generated from scratch with numpy — no samples, no existing
music. The score follows each scene's mood from src/timeline.json.
Usage: python3 tools/generate_audio.py
"""
import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "audio")
SR = 44100
rng = np.random.default_rng(2026)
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
    f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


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


def stereo_pan(y, pan):
    return np.stack([y * (1 - pan) / 2 * 1.4, y * (1 + pan) / 2 * 1.4], 1)


# ---------------------------------------------------------- ambiences
def crowd_murmur(d, n=40, lo=110, hi=260, vol=0.3):
    t = t_(d)
    y = np.zeros_like(t)
    for _ in range(n):
        st = rng.uniform(0, max(0.1, d - 1.5))
        ln = rng.uniform(0.5, 1.4)
        m = (t >= st) & (t < st + ln)
        tt = t[m] - st
        f = rng.uniform(lo, hi) * (1 + 0.12 * np.sin(2 * np.pi * rng.uniform(1, 3) * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR
        y[m] += sum(np.sin(k * ph) / k for k in range(1, 9)) * np.sin(np.pi * tt / ln) * rng.uniform(0.3, 1)
    y = bp(y, 300, 1800) + bp(noise(d), 200, 1500) * 0.12
    return y * vol


def loop_amb(fn, d):
    """Generate a 12 s ambience and tile it with crossfades to length d."""
    seg = fn(12.0)
    out = np.zeros(int(d * SR) + SR)
    step = int(11.0 * SR)
    fade = np.linspace(0, 1, SR)
    pos = 0
    while pos < len(out):
        s = seg.copy()
        s[:SR] *= fade
        s[-SR:] *= fade[::-1]
        end = min(len(out), pos + len(s))
        out[pos:end] += s[: end - pos]
        pos += step
    return out[: int(d * SR)] * env(d, 0.4, 0.6)


def amb_cafe(d):
    def seg(dd):
        y = crowd_murmur(dd, 30, vol=0.25)
        for _ in range(10):  # cups and spoons
            tt = t_(0.2)
            place(y, np.sin(2 * np.pi * rng.uniform(2500, 4200) * tt) * np.exp(-tt * 30) * 0.15, rng.uniform(0, dd - 0.3))
        return y
    return loop_amb(seg, d)


def amb_school(d):
    def seg(dd):
        y = crowd_murmur(dd, 70, 150, 320, 0.35)
        for _ in range(14):  # footsteps
            tt = t_(0.1)
            place(y, bp(rng.standard_normal(len(tt)), 600, 3000) * np.exp(-tt * 40) * 0.2, rng.uniform(0, dd - 0.2))
        for _ in range(3):  # locker slams
            tt = t_(0.4)
            place(y, (lp(rng.standard_normal(len(tt)), 800) * 0.6 + np.sin(2 * np.pi * 320 * tt) * 0.3) * np.exp(-tt * 18) * 0.4, rng.uniform(0, dd - 0.5))
        return y
    return loop_amb(seg, d)


def amb_city(d):
    def seg(dd):
        t = t_(dd)
        y = lp(noise(dd), 400) * 0.5 + crowd_murmur(dd, 12, vol=0.12)
        for _ in range(3):  # cars passing
            st = rng.uniform(0, dd - 3)
            car = lp(rng.standard_normal(int(3 * SR)), 600) * np.sin(np.pi * t_(3) / 3) ** 2 * 0.6
            place(y, car, st)
        for _ in range(4):  # birds
            tt = t_(0.25)
            place(y, np.sin(2 * np.pi * np.cumsum(3000 + 800 * np.sin(2 * np.pi * 14 * tt)) / SR) * np.sin(np.pi * tt / 0.25) * 0.08, rng.uniform(0, dd - 0.3))
        return y
    return loop_amb(seg, d)


def amb_mall(d):
    def seg(dd):
        y = crowd_murmur(dd, 50, vol=0.3)
        y += lp(noise(dd), 300) * 0.3
        return y
    return loop_amb(seg, d)


def amb_party(d):
    def seg(dd):
        y = crowd_murmur(dd, 60, vol=0.28)
        for _ in range(6):  # glasses clinking
            tt = t_(0.5)
            f = rng.uniform(2800, 4200)
            place(y, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.7 * tt)) * np.exp(-tt * 9) * 0.12, rng.uniform(0, dd - 0.6))
        return y
    return loop_amb(seg, d)


def amb_night(d):
    def seg(dd):
        t = t_(dd)
        y = lp(noise(dd), 500) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.1 * t))  # breeze
        y += lp(noise(dd), 900) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.37 * t))  # water lapping
        gate = ((t * 2.6) % 1 < 0.18) * (np.sin(2 * np.pi * 45 * t) > 0)
        y += np.sin(2 * np.pi * 4400 * t) * gate * 0.025  # crickets
        return y
    return loop_amb(seg, d)


def amb_birds(d):
    def seg(dd):
        y = lp(noise(dd), 300) * 0.08
        for _ in range(14):
            tt = t_(0.3)
            f0 = rng.uniform(2500, 4200)
            place(y, np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(2 * np.pi * rng.uniform(8, 18) * tt)) / SR) * np.sin(np.pi * tt / 0.3) * 0.12, rng.uniform(0, dd - 0.4))
        return y
    return loop_amb(seg, d)


# ------------------------------------------------------------- one-shots
def sfx_whoosh():
    d = 0.55
    t = t_(d)
    y = bp(noise(d), 400, 5000) * np.sin(np.pi * t / d) ** 2
    return stereo_pan(y, np.linspace(-0.9, 0.9, len(t))) * 1.5


def sfx_whooshheart():
    d = 1.2
    t = t_(d)
    y = bp(noise(d), 600, 6000) * np.sin(np.pi * t / d) ** 2 * 0.8
    y += sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - 0.3) * 3) * (t > 0.3) for f in [1047, 1319, 1568, 2093]) * 0.15
    return y


def sfx_slam():
    d = 0.7
    t = t_(d)
    return np.tanh((lp(noise(d), 350) * np.exp(-t * 18) * 3 + np.sin(2 * np.pi * 130 * t) * np.exp(-t * 20)) * 1.3)


def sfx_money():
    y = np.zeros(int(0.6 * SR))
    for _ in range(30):
        st = int(rng.uniform(0, 0.4) * SR)
        n = int(0.008 * SR)
        y[st:st + n] += rng.standard_normal(n) * rng.uniform(0.2, 1)
    return hp(y, 1500) * 0.8


def sfx_zoom():
    d = 0.5
    t = t_(d)
    return (chirp(250, 2400, d) * 0.4 + bp(noise(d), 1500, 7000) * (t / d) * 0.5) * env(d, 0.01, 0.05)


def sfx_surprise():
    """Cartoon surprise 'boing-zing'."""
    d = 0.6
    t = t_(d)
    f = 400 + 900 * (1 - np.exp(-t * 12)) + 60 * np.sin(2 * np.pi * 18 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.6


def sfx_scratch():
    d = 0.6
    t = t_(d)
    n = noise(d)
    seg = int(0.03 * SR)
    y = np.zeros_like(n)
    for i in range(0, len(n), seg):
        c = 500 + 3000 * abs(np.sin(2 * np.pi * 2.4 * i / SR))
        y[i:i + seg] = bp(n[i:i + seg], c * 0.5, c * 1.5) if len(n[i:i + seg]) > 10 else 0
    return (y * 1.5 + chirp(1600, 140, d) * 0.4) * np.exp(-t * 2.5)


def sfx_rewind():
    d = 0.9
    t = t_(d)
    f = 300 + 2800 * (t / d) ** 2 + 300 * np.sin(2 * np.pi * 26 * t)
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.2 + bp(noise(d), 2000, 8000) * 0.3) * env(d, 0.02, 0.1)


def sfx_sparkle():
    d = 1.4
    y = np.zeros(int(d * SR))
    for _ in range(16):
        tt = t_(0.3)
        place(y, np.sin(2 * np.pi * rng.uniform(2200, 6000) * tt) * np.exp(-tt * 16) * rng.uniform(0.3, 1), rng.uniform(0, d - 0.3))
    return y * 0.45


def sfx_pop():
    d = 0.2
    t = t_(d)
    return chirp(900, 300, d) * np.exp(-t * 24)


def sfx_ding():
    d = 1.0
    t = t_(d)
    return (np.sin(2 * np.pi * 1760 * t) + 0.4 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 4) * 0.5


def sfx_heartbeat():
    d = 3.2
    y = np.zeros(int(d * SR))
    at = 0.0
    while at < d - 0.4:
        for k, g in [(0, 1), (0.18, 0.7)]:
            tt = t_(0.25)
            place(y, np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 18) * g, at + k)
        at += 0.62
    return lp(y, 300) * 1.5


def sfx_boing():
    d = 0.7
    t = t_(d)
    f = 200 + 260 * np.exp(-t * 4) * (1 + 0.3 * np.sin(2 * np.pi * 14 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4)


def sfx_curtain():
    d = 0.6
    t = t_(d)
    rings = np.zeros_like(t)
    for at in np.linspace(0, 0.4, 8):
        k = int(at * SR)
        n = int(0.05 * SR)
        rings[k:k + n] += np.sin(2 * np.pi * rng.uniform(2500, 3500) * t[:n]) * np.exp(-t[:n] * 60) * 0.3
    return bp(noise(d), 800, 5000) * np.sin(np.pi * t / d) * 0.5 + rings


def sfx_buzzer():
    d = 0.5
    t = t_(d)
    return lp(np.sign(np.sin(2 * np.pi * 110 * t)) + np.sign(np.sin(2 * np.pi * 116 * t)), 1800) * 0.25 * env(d, 0.01, 0.05)


def sfx_typing():
    y = np.zeros(int(1.2 * SR))
    for i in range(10):
        tt = t_(0.03)
        place(y, bp(rng.standard_normal(len(tt)), 2000, 7000) * np.exp(-tt * 120) * 0.5, i * 0.11 + rng.uniform(0, 0.03))
    return y


def sfx_notify():
    y = np.zeros(int(0.8 * SR))
    for k, f in enumerate([1319, 1760]):
        tt = t_(0.4)
        place(y, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 9) * 0.5, k * 0.12)
    return y


def sfx_doors():
    d = 1.4
    t = t_(d)
    f = 70 + 25 * np.sin(2 * np.pi * 0.9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    creak = bp(2 * ((ph / (2 * np.pi)) % 1) - 1, 300, 2400) * env(d, 0.1, 0.4) * 0.4
    boom = lp(noise(d), 200) * np.exp(-t * 5) * 1.2
    return creak + boom


def sfx_door():
    d = 0.8
    t = t_(d)
    return lp(noise(d), 400) * np.exp(-t * 12) * 1.5 + np.sin(2 * np.pi * 160 * t) * np.exp(-t * 14) * 0.5


def sfx_dramatic():
    """'Dun dun DUN' jealousy sting."""
    y = np.zeros(int(2.2 * SR))
    for at, root, d in [(0, 146.8, 0.28), (0.32, 138.6, 0.28), (0.64, 110, 1.4)]:
        t = t_(d)
        ch = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in [root, root * 1.189, root * 1.498]) / 3
        place(y, lp(ch, 2000) * np.exp(-t * (1.3 if d > 1 else 4)) * 0.6 + chirp(80, 40, d) * np.exp(-t * 3) * 0.6, at)
    return np.tanh(y * 1.3)


def sfx_sting():
    d = 1.6
    t = t_(d)
    cl = sum(np.sin(2 * np.pi * f * t) for f in [220, 233.1, 311.1]) / 3
    return lp(cl, 2400) * np.exp(-t * 1.6) * 0.6 + chirp(70, 40, d) * np.exp(-t * 2) * 0.5


def sfx_paper():
    d = 0.8
    y = np.zeros(int(d * SR))
    for _ in range(60):
        st = int(rng.uniform(0, d - 0.02) * SR)
        n = int(0.007 * SR)
        y[st:st + n] += rng.standard_normal(n) * rng.uniform(0.2, 1)
    return hp(y, 1500) * 0.8


def sfx_mystery():
    """Celesta-like mysterious phrase."""
    y = np.zeros(int(2.6 * SR))
    for i, f in enumerate([659, 622, 587, 784, 740]):
        tt = t_(1.2)
        place(y, sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.5 for k in range(1, 5)) * np.exp(-tt * 3.5) * 0.3, i * 0.32)
    return y


def sfx_firework():
    d = 2.0
    t = t_(d)
    whistle = chirp(600, 2200, 0.6) * env(0.6, 0.02, 0.1) * 0.15
    y = np.zeros_like(t)
    place(y, whistle, 0)
    boom = lp(noise(1.4), 500) * np.exp(-t_(1.4) * 4) * 1.4
    place(y, boom, 0.6)
    crackle = np.zeros(int(1.2 * SR))
    for _ in range(40):
        st = int(rng.uniform(0, 1.1) * SR)
        n = int(0.004 * SR)
        crackle[st:st + n] += rng.standard_normal(n)
    place(y, hp(crackle, 2000) * 0.5, 0.75)
    return y


def sfx_thud():
    d = 0.8
    t = t_(d)
    return np.tanh((lp(noise(d), 200) * np.exp(-t * 10) * 3 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 8)) * 1.2)


AMB = {"cafe": amb_cafe, "school": amb_school, "city": amb_city, "mall": amb_mall, "party": amb_party, "night": amb_night, "birds": amb_birds}
SFX = {k[4:]: v for k, v in dict(globals()).items() if k.startswith("sfx_") and callable(v)}

# ---------------------------------------------------------------- MUSIC
A4 = 440.0


def nf(n):  # MIDI note → Hz
    return A4 * 2 ** ((n - 69) / 12)


def piano(n, d, vol=1.0):
    f = nf(n)
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * (1 / k ** 1.2) * np.exp(-t * (1.6 + k * 0.6)) for k in range(1, 9))
    return y * np.minimum(1, t / 0.004) * np.clip((d - t) / 0.08, 0, 1) * vol * 0.5


def pluck(n, d, vol=1.0, bright=1.0):
    f = nf(n)
    t = t_(d)
    y = sum(np.sin(2 * np.pi * f * k * t) * (1 / k) * np.exp(-t * (5 + k * 3 / bright)) for k in range(1, 7))
    return y * np.minimum(1, t / 0.002) * vol * 0.5


def bell(n, d, vol=1.0):
    f = nf(n)
    t = t_(d)
    return sum(np.sin(2 * np.pi * f * r * t) * g * np.exp(-t * dc) for r, g, dc in [(1, 1, 2.2), (2.76, 0.4, 4), (5.4, 0.2, 6)]) * vol * 0.35


def pad(notes, d, vol=1.0, a=0.8, cut=1400):
    t = t_(d)
    y = np.zeros_like(t)
    for n in notes:
        for det in (0.996, 1.0, 1.004):
            ph = 2 * np.pi * nf(n) * det * t
            y += 2 * ((ph / (2 * np.pi)) % 1) - 1
    return lp(y, cut) / (3 * len(notes)) * env(d, a, 0.6) * vol


def bass(n, d, vol=1.0):
    t = t_(d)
    f = nf(n)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 2.5) * env(d, 0.005, 0.05) * vol * 0.6


def kick(vol=1.0):
    t = t_(0.35)
    return chirp(120, 45, 0.35) * np.exp(-t * 10) * vol


def clap(vol=1.0):
    t = t_(0.2)
    return bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 22) * vol * 0.6


def shaker(vol=1.0):
    t = t_(0.08)
    return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 50) * vol * 0.3


def timpani(n, vol=1.0):
    t = t_(1.4)
    return (np.sin(2 * np.pi * nf(n) * t) + lp(rng.standard_normal(len(t)), 300) * 0.4) * np.exp(-t * 3) * vol


CHORDS = {
    "C": [48, 52, 55], "G": [43, 47, 50], "Am": [45, 48, 52], "F": [41, 45, 48], "Em": [40, 43, 47], "Dm": [38, 41, 45],
    "Bb": [46, 50, 53], "Gm": [43, 46, 50], "A": [45, 49, 52], "D": [38, 42, 45], "E": [40, 44, 47], "Eb": [39, 43, 46],
}


def section(mood, d):
    y = np.zeros((int(d * SR) + SR * 3, 2))
    if mood == "playful":
        bpm = 118
        beat = 60 / bpm
        prog = ["C", "G", "Am", "F"]
        mel = [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81, 79, 76, 74, 72]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = CHORDS[prog[(i // 4) % 4]]
            place(y, bass(ch[0] - 12, beat * 0.9, 0.9), at)
            place(y, kick(0.5 if i % 2 == 0 else 0.0), at)
            if i % 2 == 1:
                place(y, clap(0.5), at)
            place(y, shaker(0.7), at + beat / 2)
            for k, n in enumerate(ch):
                place(y, pluck(n + 12, 0.4, 0.25), at + beat / 2 + k * 0.01)
            place(y, pluck(mel[i % 16], 0.5, 0.4, 1.5), at)
            i += 1
    elif mood == "curious":
        beat = 60 / 100
        prog = ["F", "G", "Em", "Am"]
        mel = [72, 0, 76, 0, 74, 0, 71, 72, 69, 0, 72, 0, 74, 76, 0, 0]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = CHORDS[prog[(i // 4) % 4]]
            place(y, pluck(ch[0] - 12, 0.3, 0.6), at)
            place(y, pluck(ch[(i % 3)] + 12, 0.25, 0.25), at + beat / 2)
            if mel[i % 16]:
                place(y, bell(mel[i % 16], 1.0, 0.35), at)
            if i % 4 == 0:
                place(y, pad([n + 12 for n in ch], beat * 4, 0.12), at)
            i += 1
    elif mood == "wedding":
        # waltz in F major, 3/4
        beat = 60 / 132
        prog = ["F", "C", "Dm", "Bb"]
        mel = [72, 77, 76, 74, 72, 69, 70, 74, 72, 70, 69, 67]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = CHORDS[prog[(i // 3) % 4]]
            if i % 3 == 0:
                place(y, bass(ch[0] - 12, beat * 2, 0.8), at)
                place(y, pad([n + 12 for n in ch] + [ch[0] + 24], beat * 3, 0.18), at)
            else:
                for n in ch:
                    place(y, piano(n + 12, beat * 0.8, 0.22), at)
            place(y, piano(mel[i % 12] + 12, beat * 1.4, 0.35), at)
            i += 1
    elif mood == "jealous":
        beat = 60 / 90
        prog = ["Dm", "Bb", "Gm", "A"]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = CHORDS[prog[(i // 4) % 4]]
            if i % 4 == 0:
                place(y, pad([n + 12 for n in ch] + [ch[0]], beat * 4, 0.35, a=0.2, cut=1800), at)
                place(y, timpani(ch[0] - 12, 0.9), at)
            place(y, pluck(ch[0], 0.25, 0.5, 0.6), at)
            place(y, pluck(ch[0], 0.2, 0.3, 0.6), at + beat / 2)
            i += 1
    elif mood == "suspense":
        place(y, pad([40, 47, 52], d, 0.25, a=1.5, cut=900), 0)
        for i, at in enumerate(np.arange(0.5, d, 1.6)):
            place(y, bell([76, 75, 74, 79][i % 4], 1.6, 0.3), at)
            place(y, bell([64, 63, 62, 67][i % 4], 1.6, 0.15), at + 0.8)
        for at in np.arange(0, d, 0.8):
            place(y, pluck(40, 0.4, 0.25, 0.5), at)
    elif mood == "romantic":
        beat = 60 / 72
        prog = ["G", "D", "Em", "C"]
        mel = [74, 0, 71, 0, 76, 74, 0, 71, 72, 0, 74, 0, 71, 0, 67, 0]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = CHORDS[prog[(i // 4) % 4]]
            arp = [ch[0], ch[1] + 12, ch[2] + 12, ch[1] + 12]
            for k, n in enumerate(arp):
                place(y, piano(n, 1.6, 0.22), at + k * beat / 4)
            if i % 4 == 0:
                place(y, piano(ch[0] - 12, beat * 4, 0.35), at)
                place(y, pad([n + 12 for n in ch], beat * 4, 0.12, a=1.0), at)
            if mel[i % 16]:
                place(y, piano(mel[i % 16] + 12, 1.8, 0.32), at)
            i += 1
    elif mood in ("warm", "ending"):
        beat = 60 / 84
        prog = ["C", "Am", "F", "G"] if mood == "warm" else ["F", "C", "Dm", "Bb"]
        tr = 0 if mood == "warm" else 5
        mel = [76, 77, 79, 0, 81, 79, 77, 76, 74, 76, 77, 0, 79, 77, 76, 72]
        i = 0
        while i * beat < d:
            at = i * beat
            ch = CHORDS[prog[(i // 4) % 4]]
            grow = min(1.0, at / max(1.0, d * 0.6))
            for k, n in enumerate([ch[0], ch[2] + 12, ch[1] + 12, ch[2] + 12]):
                place(y, piano(n, 1.4, 0.2), at + k * beat / 4)
            if i % 4 == 0:
                place(y, bass(ch[0] - 12, beat * 4, 0.6), at)
                place(y, pad([n + 12 for n in ch] + [ch[0] + 24], beat * 4, 0.12 + 0.18 * grow, a=0.8), at)
            if mel[i % 16]:
                place(y, piano(mel[i % 16] + 12 + (tr if mood == 'ending' else 0) - (7 if mood == 'ending' else 0), 1.6, 0.3), at)
            if mood == "ending" and i % 2 == 0:
                place(y, bell(ch[2] + 36, 1.2, 0.12), at)
            i += 1
    return y[: int(d * SR)]


def music():
    total = TL["durationSec"] + 0.5
    L = np.zeros((int(total * SR), 2))
    for sc in TL["scenes"]:
        s, e = sc["start"], sc["end"]
        d = e - s + 0.6
        y = section(sc["mood"], d)
        fade = np.ones(len(y))
        n_in = int(0.4 * SR)
        n_out = int(0.6 * SR)
        fade[:n_in] = np.linspace(0, 1, n_in)
        fade[-n_out:] = np.linspace(1, 0, n_out)
        place(L, y * fade[:, None], max(0, s - 0.2))
    # final logo chord
    end = TL["scenes"][-1]["end"]
    place(L, pad([53, 57, 60, 65, 69], 4.5, 0.4, a=0.3), end - 4.6)
    for k, n in enumerate([77, 81, 84, 89]):
        place(L, bell(n, 3.0, 0.3), end - 4.6 + k * 0.12)
    fe = int(TL["durationSec"] * SR)
    fs = int((TL["durationSec"] - 1.5) * SR)
    L[fs:fe] *= np.linspace(1, 0, fe - fs)[:, None]
    L[fe:] = 0
    L[:, 1] = np.roll(L[:, 1], int(0.011 * SR))
    for dl, g in [(0.12, 0.22), (0.29, 0.12)]:
        k = int(dl * SR)
        L[k:] += L[:-k] * g
    return np.tanh(L * 1.1) * 0.85


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    needed = {}
    for x in TL["sfx"]:
        if x["id"] in AMB:
            needed[x["id"]] = max(needed.get(x["id"], 0), x.get("len", 10))
    for k, d in needed.items():
        write(f"sfx_{k}.wav", AMB[k](d + 0.5))
        print("ambience", k, round(d, 1))
    for name in sorted({x["id"] for x in TL["sfx"]} - set(AMB)):
        write(f"sfx_{name}.wav", SFX[name]())
    print("sfx done")
    write("music.wav", music())
    print("music done")
