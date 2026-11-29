"""Synthesizes the original soundtrack + sound effects for the short (numpy only).
Writes audio.wav (stereo, 44.1 kHz) matching the 45.5 s timeline in scene.html.
Usage: python3 audio.py [out.wav]
"""
import sys, wave
import numpy as np

SR = 44100
DUR = 45.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * l * 1.414
    R[i:i + len(sig)] += sig * gain * r * 1.414


def tt(d): return np.arange(int(d * SR)) / SR
def env_ad(d, a=0.01, decay=1.0):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / decay)
    return e
def fade(sig, fi=0.01, fo=0.05):
    n = len(sig); a = min(int(fi * SR), n); b = min(int(fo * SR), n)
    sig[:a] *= np.linspace(0, 1, a); sig[n - b:] *= np.linspace(1, 0, b); return sig
def bandpass(sig, lo, hi):
    S = np.fft.rfft(sig); f = np.fft.rfftfreq(len(sig), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    # soft edges
    m = np.convolve(m, np.ones(64) / 64, mode='same')
    return np.fft.irfft(S * m, len(sig))
def noise(d): return rng.standard_normal(int(d * SR))
def midi(n): return 440 * 2 ** ((n - 69) / 12)

# ---------------- instruments ----------------
def piano(note, d=1.6, vel=1.0):
    f = midi(note); t = tt(d)
    s = sum((0.6 ** k) * np.sin(2 * np.pi * f * (k + 1) * t * (1 + 0.0004 * k)) * np.exp(-t * (1.2 + k * 0.9)) for k in range(6))
    return fade(s * np.minimum(1, t / 0.004) * vel * 0.5, 0.002, 0.08)

def pad(notes, d, bright=0.5):
    t = tt(d); s = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            for k in range(1, 6):
                s += (bright ** (k - 1)) / k * np.sin(2 * np.pi * ff * k * t + k)
    e = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return s * e * 0.03

def bell(note, d=2.0, vel=1.0):
    f = midi(note); t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 7)
    return fade(s * vel * 0.35, 0.001, 0.1)

def kick(vel=1.0):
    t = tt(0.45); f = 50 + 120 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * vel

def snare(vel=1.0):
    t = tt(0.25)
    return (bandpass(noise(0.25), 1500, 9000) * 0.6 * np.exp(-t * 18) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5) * vel

def hat(vel=1.0):
    t = tt(0.06); return bandpass(noise(0.06), 7000, 16000) * np.exp(-t * 60) * vel * 0.5

def impact(d=2.5, vel=1.0):
    t = tt(d); f = 30 + 90 * np.exp(-t * 6)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    crack = bandpass(noise(d), 200, 6000) * np.exp(-t * 9) * 0.6
    return (boom + crack) * vel

def whoosh(d=0.7, up=True, vel=1.0):
    n = noise(d); t = tt(d)
    out = np.zeros_like(n); steps = 12
    for k in range(steps):
        a = k / steps; b = (k + 1) / steps
        lo = 300 + (a if up else 1 - a) * 3000
        seg_ = bandpass(n, lo, lo * 2.2)
        w = np.clip(1 - np.abs(t / d - (a + b) / 2) * steps, 0, 1)
        out += seg_ * w
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return out * e * vel

def riser(d=2.0, vel=1.0):
    t = tt(d); f = 200 * 2 ** (t / d * 3)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bandpass(noise(d), 2000, 9000) * 0.3
    return s * (t / d) ** 2 * vel

def laugh_voice(f0, d_ha=0.13, count=6, vel=1.0, rise=0.0):
    out = []
    for i in range(count):
        t = tt(d_ha); f = f0 * (1 + rise * i) * (1 - 0.25 * t / d_ha)
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = np.zeros_like(t)
        for k in range(1, 18):
            fk = f * k
            form = np.exp(-((fk - 850) / 260) ** 2) + 0.7 * np.exp(-((fk - 1250) / 300) ** 2) + 0.3 * np.exp(-((fk - 2800) / 500) ** 2)
            s += form * np.sin(k * ph) / k ** 0.3
        breath = bandpass(noise(d_ha), 1000, 5000) * 0.35 * np.exp(-t * 40)
        e = np.sin(np.pi * t / d_ha) ** 0.6
        out.append((s * 0.25 + breath) * e)
        out.append(np.zeros(int(0.045 * SR)))
    return np.concatenate(out) * vel

def gasp_crowd(d=1.4, vel=1.0):
    t = tt(d); s = np.zeros_like(t)
    for v in range(7):
        f0 = 180 + v * 37 + rng.uniform(-10, 10)
        f = f0 * (1 + 0.15 * np.sin(np.pi * t / d))
        ph = 2 * np.pi * np.cumsum(f) / SR + v
        for k in range(1, 12):
            fk = f0 * k
            form = np.exp(-((fk - 450) / 200) ** 2) + 0.5 * np.exp(-((fk - 900) / 250) ** 2)
            s += form * np.sin(k * ph) * 0.05
    s += bandpass(noise(d), 600, 4000) * 0.25
    e = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.3) * 2.2)
    return s * e * vel

def paper(d=0.7, vel=1.0):
    n = bandpass(noise(d), 2500, 12000); t = tt(d)
    crackle = (rng.random(len(t)) < 0.004).astype(float)
    crackle = np.convolve(crackle, np.exp(-np.arange(300) / 40), mode='same')
    e = np.sin(np.pi * t / d)
    return (n * 0.25 * (0.4 + 0.6 * np.abs(np.sin(t * 40))) + bandpass(crackle * rng.standard_normal(len(t)), 2000, 10000) * 2) * e * vel

def engine(d=2.2, vel=1.0):
    t = tt(d); f = 55 * (1.25 - 0.35 * t / d)  # doppler-ish drop / slowing
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 8)) * 0.4 + bandpass(noise(d), 60, 400) * 0.6
    e = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 0.4)
    return s * e * vel

def screech(d=1.0, vel=1.0):
    t = tt(d); f = 2400 + 300 * np.sin(2 * np.pi * 9 * t) - 600 * t / d
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bandpass(noise(d), 1500, 6000) * 0.4
    e = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.3)
    return s * e * vel

def door(vel=1.0):
    t = tt(0.35)
    return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18) + bandpass(noise(0.35), 300, 3000) * np.exp(-t * 30) * 0.5) * vel

def shutter(vel=1.0):
    out = np.zeros(int(0.25 * SR))
    for o in (0.0, 0.07):
        i = int(o * SR); t = tt(0.05)
        out[i:i + len(t)] += bandpass(noise(0.05), 1500, 9000) * np.exp(-t * 90)
    return out * vel

def tick(vel=1.0):
    t = tt(0.03); return bandpass(noise(0.03), 3000, 9000) * np.exp(-t * 200) * vel

def chaching(vel=1.0):
    s = np.zeros(int(1.5 * SR))
    for k, n in enumerate([88, 93, 96, 100]):
        b = bell(n, 1.2, 0.7); i = int(k * 0.05 * SR); s[i:i + len(b)] += b
    s[:int(0.1 * SR)] += bandpass(noise(0.1), 3000, 12000) * np.exp(-tt(0.1) * 40) * 0.5
    return s * vel

def sparkle_run(start_note=84, n=8, step=0.06, vel=0.6):
    s = np.zeros(int((n * step + 1.5) * SR))
    scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    for k in range(n):
        b = bell(start_note + scale[k % len(scale)], 1.2, vel); i = int(k * step * SR); s[i:i + len(b)] += b
    return s

def sob(vel=1.0):
    out = []
    for i in range(3):
        t = tt(0.22); f = 420 * (1 - 0.3 * t / 0.22) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = sum(np.exp(-((f.mean() * k - 600) / 300) ** 2) * np.sin(k * ph) for k in range(1, 10)) * 0.2
        s += bandpass(noise(0.22), 800, 4000) * 0.2
        out.append(s * np.sin(np.pi * t / 0.22)); out.append(np.zeros(int(0.12 * SR)))
    return np.concatenate(out) * vel

# ---------------- MUSIC ----------------
BEAT = 60 / 76  # sad tempo
# Am  F  C  G (A minor) — sad piano arpeggios
prog_sad = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [55, 60, 64]), (55, [55, 59, 62])]
def sad_section(t0, t1, vel=1.0, darker=False):
    t = t0; i = 0
    while t < t1 - 0.2:
        root, chord = prog_sad[i % 4]
        bar = BEAT * 4
        dur = min(bar, t1 - t)
        add(pad([n + 12 for n in chord] + [root - 12], dur + 0.4, 0.35 if darker else 0.45), t, 0.9 * vel)
        add(piano(root - 12, 3.0, 0.7), t, vel)
        arp = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12, chord[2] + 12, chord[0] + 24, chord[2] + 12, chord[1] + 12]
        for k, n in enumerate(arp):
            tk = t + k * BEAT / 2
            if tk < t1 - 0.1: add(piano(n, 1.8, 0.45 + 0.1 * (k == 0)), tk, vel, pan=-0.3 + 0.6 * (k % 2))
        # melody on bars
        if not darker:
            mel = {0: [(76, 0), (74, 1.5), (72, 2)], 1: [(72, 0), (69, 2)], 2: [(67, 0), (72, 1), (71, 2)], 3: [(71, 0), (74, 2)]}[i % 4]
            for n, b in mel:
                if t + b * BEAT < t1 - 0.3: add(piano(n, 2.2, 0.5), t + b * BEAT, vel * 0.9, pan=0.1)
        t += bar; i += 1

# Hook: big bright hits
add(impact(2.0, 0.9), 0.0)
add(chaching(1.0), 0.05)
for tt0, ch in [(0.0, [60, 64, 67, 72]), (0.35, [62, 65, 69, 74]), (0.6, [64, 67, 71, 76])]:
    for n in ch: add(piano(n, 1.5, 0.8), tt0)
    add(kick(0.9), tt0)
add(pad([60, 64, 67, 72, 48], 2.4, 0.6), 0.6, 1.2)
add(sparkle_run(84, 10, 0.05, 0.5), 0.65)
add(impact(1.5, 0.6), 0.62)
for k in range(8): add(hat(0.6), 1.3 + k * 0.12, pan=0.3 if k % 2 else -0.3)
# rewind
rw = whoosh(0.95, up=False, vel=1.2)
add(rw[::-1].copy(), 2.25, 0.9)
add(riser(0.9, 0.5)[::-1].copy(), 2.3)

# Scene 1-2 sad music
sad_section(3.2, 16.6, 1.0)
add(whoosh(0.5, True, 0.8), 3.0)
add(bandpass(noise(5.0), 200, 1200) * 0.05 * np.sin(np.pi * tt(5.0) / 5.0), 3.3)  # wind
add(impact(2.0, 0.35), 5.0)  # zoom boom (soft)
add(riser(1.5, 0.25), 3.6)
# Scene 2 sfx
add(tick(0.6), 8.9); add(tick(0.6), 9.4); add(tick(0.6), 9.9)  # footsteps
add(laugh_voice(330, count=7, vel=0.9), 10.6, pan=0.35)
add(laugh_voice(290, count=6, vel=0.8, rise=0.01), 10.75, pan=0.6)
add(laugh_voice(250, count=4, vel=0.35), 10.9, pan=-0.7)
add(impact(2.2, 0.8), 12.2)
add(whoosh(0.4, True, 0.6), 12.0)
add(sob(0.5), 15.1)
add(piano(45, 4.0, 0.9), 15.0)

# Scene 3 (darker, rain)
rain_d = 5.6
add(bandpass(noise(rain_d), 1500, 9000) * 0.06 * np.minimum(1, tt(rain_d) / 0.5) * np.minimum(1, (rain_d - tt(rain_d)) / 0.4), 16.6)
sad_section(16.6, 22.0, 0.8, darker=True)
add(sob(0.45), 17.2)
add(sparkle_run(79, 6, 0.09, 0.4), 18.8)
add(impact(1.2, 0.45), 19.5)
add(paper(0.8, 0.7), 20.4); add(paper(0.6, 0.6), 21.2)
# letter: tension drone + mysterious bells
t0 = 22.0; d = 3.6
dr = tt(d)
drone = (np.sin(2 * np.pi * 55 * dr) + 0.5 * np.sin(2 * np.pi * 82.4 * dr) + 0.3 * np.sin(2 * np.pi * 110 * dr * (1 + 0.02 * dr / d))) * 0.12 * np.minimum(1, dr / 0.8)
add(drone, t0)
add(pad([57, 60, 64, 69], d, 0.3), t0, 1.0)
for k, n in enumerate([81, 76, 72, 69, 76, 81]): add(bell(n, 2.0, 0.35), t0 + 0.3 + k * 0.55, pan=(-1) ** k * 0.4)
for k in range(28): add(tick(0.15), 22.6 + k * 0.072)  # pen scratching as letter writes itself
add(riser(1.4, 0.5), 24.2)
add(impact(2.0, 0.8), 25.6)

# Scene 4 car
add(engine(2.4, 0.9), 25.4, pan=0.5)
add(screech(1.1, 0.6), 26.9, pan=0.2)
add(door(1.0), 27.6, pan=0.2)
# hopeful turn
t = 28.0
prog_hope = [[53, 57, 60, 65], [55, 59, 62, 67], [57, 60, 64, 69], [60, 64, 67, 72]]  # F G Am C
for k, ch in enumerate(prog_hope):
    tb = t + k * 1.4
    add(pad(ch + [ch[0] - 12], 1.8, 0.5), tb, 1.1)
    for j, n in enumerate(ch): add(piano(n + 12, 1.6, 0.45), tb + j * 0.18, pan=-0.3 + 0.2 * j)
add(sparkle_run(84, 10, 0.06, 0.55), 32.2)
add(chaching(0.6), 32.3)
add(whoosh(0.7, True, 0.9), 33.0)
add(riser(1.0, 0.4), 32.6)

# Scene 5 triumphant
t5 = 33.6; BT = 60 / 112
prog_win = [[48, [60, 64, 67]], [43, [59, 62, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]]]  # C G Am F
add(impact(2.0, 0.8), 33.6)
k = 0; tb = t5
while tb < 41.6 - 0.05:
    root, ch = prog_win[(k // 4) % 4]
    beat = k % 4
    add(kick(0.8 if beat in (0, 2) else 0.4), tb)
    if beat in (1, 3): add(snare(0.45), tb)
    add(hat(0.5), tb + BT / 2, pan=0.4)
    if beat == 0:
        add(pad(ch + [root], BT * 4 + 0.3, 0.6), tb, 1.1)
        add(piano(root, 2.0, 0.8), tb)
    for n in ch: add(piano(n + 12, 0.5, 0.25), tb + BT / 2, pan=-0.2)
    tb += BT; k += 1
# lead melody (bright)
mel = [(72, 0), (74, 1), (76, 2), (79, 3), (77, 4), (76, 5), (74, 6), (72, 7), (74, 8), (76, 9), (79, 10), (84, 12)]
for n, b in mel: add(bell(n, 1.2, 0.35), t5 + 0.8 + b * BT, pan=0.15)
add(gasp_crowd(1.6, 0.9), 34.8)
add(impact(1.6, 0.6), 36.2)
add(whoosh(0.4, True, 0.7), 36.0)
add(sparkle_run(86, 8, 0.05, 0.45), 37.8)
add(riser(1.6, 0.6), 40.0)

# Ending
add(impact(2.5, 1.0), 41.6)
add(gasp_crowd(1.0, 0.5), 41.7)
add(shutter(1.0), 42.55)
add(impact(3.0, 1.1), 42.65)
add(pad([57, 60, 64, 69, 45], 3.0, 0.4), 42.65, 1.4)
for n in [69, 72, 76, 81]: add(piano(n, 3.0, 0.6), 42.75)
add(bell(93, 2.5, 0.5), 43.3)

# ---------------- mixdown ----------------
mix = np.stack([L, R], 1)
# gentle soft clip + normalize
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89
fo = int(0.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
out = sys.argv[1] if len(sys.argv) > 1 else 'audio.wav'
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', out, DUR, 's')
