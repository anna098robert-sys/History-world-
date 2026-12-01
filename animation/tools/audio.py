#!/usr/bin/env python3
"""
Procedural soundtrack for "What If You Travelled 1000 Years Into The Past With A Smartphone?"
Reads the cue sheet (tools/cues.js output) and synthesizes music + sound effects to a WAV.
usage: python3 audio.py cues.json out.wav
"""
import json, sys, wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
RNG = np.random.default_rng(7)


# ------------------------------------------------------------------ basics
def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def lp(x, fc, order=2):
    b, a = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low')
    return lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), 'high')
    return lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band')
    return lfilter(b, a, x)


def noise(d):
    return RNG.uniform(-1, 1, int(d * SR))


def env(n, a=0.005, r=0.05, hold=None):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)[:n]
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def expdec(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def saw(f, d, phase=0.0):
    t = tt(d)
    if np.isscalar(f):
        ph = f * t + phase
    else:
        ph = np.cumsum(f) / SR + phase
    return 2 * (ph % 1.0) - 1


def sine(f, d):
    t = tt(d)
    if np.isscalar(f):
        return np.sin(2 * np.pi * f * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def square(f, d, duty=0.5):
    t = tt(d)
    ph = (f * t) % 1.0 if np.isscalar(f) else (np.cumsum(f) / SR) % 1.0
    return np.where(ph < duty, 1.0, -1.0)


def glide(f0, f1, d, curve=1.0):
    n = int(d * SR)
    k = np.linspace(0, 1, n) ** curve
    return f0 * (f1 / f0) ** k


class Track:
    def __init__(self, dur):
        self.n = int(dur * SR) + SR
        self.buf = np.zeros((self.n, 2))

    def add(self, t, sig, gain=1.0, pan=0.0):
        if sig.ndim == 1:
            l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
            sig = np.stack([sig * l, sig * r], 1) * 1.414
        i = int(t * SR)
        if i >= self.n or i + len(sig) <= 0:
            return
        if i < 0:
            sig, i = sig[-i:], 0
        j = min(self.n, i + len(sig))
        self.buf[i:j] += sig[: j - i] * gain


# ------------------------------------------------------------------ instruments
def pluck(f, d=0.9, bright=1.0):
    t = tt(d)
    out = np.zeros_like(t)
    for k in range(1, 9):
        out += (1 / k ** (1.2 / bright)) * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (2.5 + k * 1.6))
    out += noise(d) * np.exp(-t * 80) * 0.15
    return out * env(len(t), 0.002, 0.03) * 0.5


def epiano(f, d=1.6):
    t = tt(d)
    o = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)
    o += 0.25 * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t * 18)
    o *= np.exp(-t * 1.6) * (1 + 0.08 * np.sin(2 * np.pi * 4.5 * t))
    return o * env(len(t), 0.004, 0.2) * 0.35


def bell(f, d=1.4):
    t = tt(d)
    o = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 8)
    return o * np.exp(-t * 2.5) * env(len(t), 0.002, 0.1) * 0.3


def flute(f, d=0.5):
    t = tt(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.12) * 5, 0, 1)
    fr = f * vib
    o = sine(fr, d) + 0.22 * sine(fr * 2, d) + 0.06 * sine(fr * 3, d)
    o += bp(noise(d), f * 1.5, f * 3) * 0.12
    return o * env(len(t), 0.05, min(0.12, d * 0.4)) * 0.3


def pad(freqs, d, cutoff=1400, det=0.004):
    o = np.zeros(int(d * SR))
    for f in freqs:
        for dd in (-det, 0, det):
            o += saw(f * (1 + dd), d, RNG.random())
    o = lp(o, cutoff, 2) / (len(freqs) * 3)
    return o * env(len(o), min(0.6, d * 0.3), min(0.8, d * 0.3)) * 0.5


def brass(f, d=0.6, cut=2200):
    t = tt(d)
    o = saw(f, d) + saw(f * 1.003, d) * 0.7
    o = lp(o, cut, 2)
    return o * env(len(t), 0.06, 0.12) * 0.28


def strings_trem(freqs, d, rate=12):
    o = np.zeros(int(d * SR))
    for f in freqs:
        o += saw(f, d, RNG.random()) + saw(f * 1.005, d, RNG.random())
    o = lp(o, 2600) / (len(freqs) * 2)
    t = tt(d)
    return o * (0.6 + 0.4 * np.sin(2 * np.pi * rate * t)) * env(len(t), 0.1, 0.3) * 0.5


def bass(f, d=0.4):
    t = tt(d)
    o = np.sin(2 * np.pi * f * t) + 0.3 * lp(saw(f, d), 600)
    return o * env(len(t), 0.005, 0.06) * np.exp(-t * 1.5) * 0.5


def synth_stab(freqs, d=0.25, cut=3500):
    o = np.zeros(int(d * SR))
    for f in freqs:
        o += saw(f, d) + saw(f * 1.007, d)
    t = tt(d)
    return lp(o, cut) / (len(freqs) * 2) * np.exp(-t * 9) * env(len(t), 0.003, 0.03) * 0.6


def kick(d=0.35):
    t = tt(d)
    f = 50 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.9


def snare(d=0.22):
    t = tt(d)
    return (bp(noise(d), 1200, 8000) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 18) * 0.6


def clap(d=0.25):
    t = tt(d)
    e = np.exp(-t * 25) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 30) * (t > 0.012)
    return bp(noise(d), 900, 5000) * e * 0.5


def hat(d=0.05, open_=False):
    d = 0.25 if open_ else d
    t = tt(d)
    return hp(noise(d), 7000) * np.exp(-t * (12 if open_ else 70)) * 0.3


def tamb(d=0.12):
    t = tt(d)
    return bp(noise(d), 6000, 12000) * np.exp(-t * 30) * (1 + 0.5 * np.sin(2 * np.pi * 60 * t)) * 0.35


def timpani(f=65, d=1.2):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 3) * 0.7 + lp(noise(d), 300) * np.exp(-t * 20) * 0.4


def tick(d=0.03):
    t = tt(d)
    return bp(noise(d), 2500, 6000) * np.exp(-t * 200) * 0.5


# ------------------------------------------------------------------ music styles
CH = {  # chord tones (midi)
    'Am': [57, 60, 64], 'F': [53, 57, 60], 'C': [48, 52, 55], 'G': [55, 59, 62], 'Dm': [50, 53, 57], 'Em': [52, 55, 59], 'E': [52, 56, 59],
    'Fmaj7': [53, 57, 60, 64], 'Em7': [52, 55, 59, 62], 'Dm7': [50, 53, 57, 60], 'Cmaj7': [48, 52, 55, 59], 'D': [50, 54, 57], 'Bb': [46, 50, 53],
}


def song(dur, bpm, chords, beats_per_chord, parts, melody=None, mel_inst=flute, mel_gain=1.0, swing=0.0):
    tr = Track(dur)
    beat = 60.0 / bpm
    nbeats = int(dur / beat) + 1
    for b in range(nbeats):
        t0 = b * beat
        ch = CH[chords[(b // beats_per_chord) % len(chords)]]
        bin_bar = b % 4
        cb = b % beats_per_chord
        for p in parts:
            p(tr, t0, b, bin_bar, cb, ch, beat)
    if melody:
        mlen = max(m[0] + m[2] for m in melody)
        loop = 0
        while loop * mlen * beat < dur:
            for (st, m, ln) in melody:
                t0 = (loop * mlen + st) * beat
                if t0 < dur and m:
                    tr.add(t0, mel_inst(midi(m), ln * beat * 0.95), 0.9 * mel_gain, 0.15)
            loop += 1
    return tr.buf[: int(dur * SR)]


# parts
def p_drone(notes, gain=0.5):
    def f(tr, t0, b, bb, cb, ch, beat):
        if b % 8 == 0:
            tr.add(t0, pad([midi(n) for n in notes], beat * 8 + 0.6, 900), gain)
    return f


def p_padchords(gain=0.5, cutoff=1400, octave=0):
    def f(tr, t0, b, bb, cb, ch, beat):
        if cb == 0:
            tr.add(t0, pad([midi(n + octave) for n in ch], beat * 4 + 0.4, cutoff), gain)
    return f


def p_lute_arp(gain=0.6, octave=0, pattern=(0, 1, 2, 1)):
    def f(tr, t0, b, bb, cb, ch, beat):
        for i in range(2):
            n = ch[pattern[(b * 2 + i) % len(pattern)] % len(ch)] + octave
            tr.add(t0 + i * beat / 2, pluck(midi(n), 0.8), gain, -0.3)
    return f


def p_tamb(gain=0.5, eighths=True):
    def f(tr, t0, b, bb, cb, ch, beat):
        tr.add(t0, tamb(), gain * (1 if bb % 2 else 0.5), 0.4)
        if eighths:
            tr.add(t0 + beat / 2, tamb(), gain * 0.4, 0.4)
    return f


def p_drum_frame(gain=0.6):  # medieval frame drum
    def f(tr, t0, b, bb, cb, ch, beat):
        if bb in (0, 2):
            tr.add(t0, timpani(90, 0.4), gain * 0.6)
        if bb == 3:
            tr.add(t0 + beat / 2, timpani(110, 0.3), gain * 0.4)
    return f


def p_bass_root(gain=0.7, pattern='1'):
    def f(tr, t0, b, bb, cb, ch, beat):
        r = ch[0] - 12
        if pattern == '1':
            if cb == 0 or bb == 2:
                tr.add(t0, bass(midi(r), beat * 1.8), gain)
        elif pattern == 'off':
            tr.add(t0 + beat / 2, bass(midi(r), beat * 0.45), gain)
        elif pattern == '8':
            tr.add(t0, bass(midi(r), beat * 0.45), gain)
            tr.add(t0 + beat / 2, bass(midi(r + (12 if b % 2 else 0)), beat * 0.45), gain * 0.8)
    return f


def p_lofi_drums(gain=0.6):
    def f(tr, t0, b, bb, cb, ch, beat):
        if bb == 0:
            tr.add(t0, kick(), gain)
        if bb == 2:
            tr.add(t0 + beat / 2, kick(), gain * 0.8)
        if bb in (1, 3):
            tr.add(t0, snare(), gain * 0.55)
        for i in range(2):
            tr.add(t0 + i * beat / 2 + (0.03 if i else 0), hat(), gain * 0.35, 0.3)
    return f


def p_epiano(gain=0.6):
    def f(tr, t0, b, bb, cb, ch, beat):
        if cb == 0:
            for i, n in enumerate(ch):
                tr.add(t0 + i * 0.012, epiano(midi(n + 12), beat * 3), gain * 0.5, -0.2)
        if cb == 2:
            for i, n in enumerate(ch):
                tr.add(t0 + beat / 2 + i * 0.012, epiano(midi(n + 12), beat * 1.5), gain * 0.35, -0.2)
    return f


def p_vinyl(gain=0.15):
    def f(tr, t0, b, bb, cb, ch, beat):
        n = int(beat * SR)
        crack = np.zeros(n)
        idx = RNG.integers(0, n, 6)
        crack[idx] = RNG.uniform(-1, 1, 6)
        tr.add(t0, lp(crack, 4000) + lp(noise(beat), 1200) * 0.05, gain)
    return f


def p_house(gain=0.7):
    def f(tr, t0, b, bb, cb, ch, beat):
        tr.add(t0, kick(), gain)
        if bb in (1, 3):
            tr.add(t0, clap(), gain * 0.6)
        tr.add(t0 + beat / 2, hat(open_=True), gain * 0.35, 0.2)
        for i in range(4):
            tr.add(t0 + i * beat / 4, hat(), gain * 0.18, -0.2)
        tr.add(t0 + beat / 2, synth_stab([midi(n + 12) for n in ch], 0.18), gain * 0.5)
    return f


def p_arp16(gain=0.4, octave=24, inst=None):
    def f(tr, t0, b, bb, cb, ch, beat):
        seq = ch + [ch[1] + 12]
        for i in range(4):
            n = seq[(b * 4 + i) % len(seq)] + octave
            sig = synth_stab([midi(n)], beat / 4, 5000) if inst is None else inst(midi(n), beat / 4 * 1.5)
            tr.add(t0 + i * beat / 4, sig, gain, 0.3 * (1 if i % 2 else -1))
    return f


def p_chase_drums(gain=0.7):
    def f(tr, t0, b, bb, cb, ch, beat):
        tr.add(t0, kick(), gain)
        if bb in (1, 3):
            tr.add(t0, snare(), gain * 0.8)
        tr.add(t0 + beat / 2, timpani(140, 0.2), gain * 0.4)
        for i in range(2):
            tr.add(t0 + i * beat / 2, hat(), gain * 0.3)
    return f


def p_pizz_ost(notes, gain=0.6):
    def f(tr, t0, b, bb, cb, ch, beat):
        for i in range(2):
            tr.add(t0 + i * beat / 2, pluck(midi(notes[(b * 2 + i) % len(notes)]), 0.35, 1.5), gain, -0.2)
    return f


def p_brass_hits(gain=0.5, every=8):
    def f(tr, t0, b, bb, cb, ch, beat):
        if b % every == 0:
            for n in ch:
                tr.add(t0, brass(midi(n - 12), beat * 1.5, 1500), gain * 0.5)
    return f


def p_fanfare(gain=0.7):
    def f(tr, t0, b, bb, cb, ch, beat):
        if cb == 0:
            for n in ch:
                tr.add(t0, brass(midi(n), beat * 3.6, 2600), gain * 0.5)
            tr.add(t0, timpani(midi(ch[0] - 24), 1.5), gain)
        if cb == 3:
            for i in range(4):
                tr.add(t0 + i * beat / 4, timpani(midi(ch[0] - 24), 0.3), gain * 0.3)
    return f


def p_ticks(gain=0.4):
    def f(tr, t0, b, bb, cb, ch, beat):
        tr.add(t0, tick(), gain)
        tr.add(t0 + beat / 2, tick(), gain * 0.6)
    return f


def p_pulse(note, gain=0.5):
    def f(tr, t0, b, bb, cb, ch, beat):
        for i in range(2):
            tr.add(t0 + i * beat / 2, bass(midi(note), beat * 0.4), gain)
    return f


def p_crickets(gain=0.2):
    def f(tr, t0, b, bb, cb, ch, beat):
        for k in range(2):
            st = t0 + RNG.random() * beat
            d = 0.25
            t = tt(d)
            c = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0) * env(len(t), 0.01, 0.05)
            tr.add(st, c, gain * 0.25, RNG.uniform(-0.8, 0.8))
    return f


def silence(d):
    return np.zeros((int(d * SR), 2))


MEL_MEDIEVAL = [(0, 74, 1), (1, 76, 1), (2, 77, 1), (3, 79, 1), (4, 81, 1.5), (5.5, 79, 0.5), (6, 77, 1), (7, 76, 1),
                (8, 74, 1), (9, 72, 1), (10, 74, 0.5), (10.5, 76, 0.5), (11, 77, 1), (12, 76, 1.5), (13.5, 72, 0.5), (14, 74, 2)]
MEL_PASTORAL = [(0, 79, 1.5), (1.5, 81, 0.5), (2, 83, 1), (3, 79, 1), (4, 78, 2), (6, 74, 2),
                (8, 76, 1), (9, 79, 1), (10, 83, 1), (11, 81, 1), (12, 79, 3), (15, None, 1)]
MEL_NIGHT = [(0, 72, 2), (2, 76, 2), (4, 79, 3), (7, None, 1), (8, 77, 2), (10, 74, 2), (12, 72, 4)]
MEL_MYSTERY = [(0, 81, 1), (1, 84, 1), (2, 88, 2), (4, 77, 1), (5, 81, 1), (6, 84, 2), (8, 74, 1), (9, 77, 1), (10, 81, 2), (12, 80, 1), (13, 83, 1), (14, 88, 2)]
MEL_OUTRO = [(0, 72, 0.5), (0.5, 76, 0.5), (1, 79, 1), (2, 81, 0.5), (2.5, 79, 0.5), (3, 76, 1), (4, 77, 1), (5, 76, 0.5), (5.5, 74, 0.5), (6, 72, 2)]


def style(name, d):
    if name == 'none' or d <= 0:
        return silence(d)
    if name == 'intro':
        tr = Track(d)
        tr.add(0, pad([midi(n) for n in [45, 52, 57, 60, 64]], d, 1800), 0.8)
        for i in range(int(d * 4)):
            n = [69, 72, 76, 79, 81, 84, 88][i % 7]
            tr.add(i * 0.25, bell(midi(n), 1.0), 0.35 * (i / (d * 4)) + 0.1, 0.5 * np.sin(i))
        tr.add(0, timpani(55, 3), 0.6)
        return tr.buf[: int(d * SR)]
    if name == 'chill':
        return song(d, 82, ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'], 4, [p_epiano(0.9), p_lofi_drums(0.55), p_bass_root(0.55), p_vinyl(0.2)])
    if name == 'tension':
        tr = Track(d)
        tr.add(0, pad([midi(38), midi(45), midi(51)], d, 700), 0.9)
        beat = 60 / 120
        for i in range(int(d / beat * 2)):
            tr.add(i * beat / 2, bass(midi(38), beat * 0.4), 0.4 + 0.4 * i / (d / beat * 2))
            tr.add(i * beat / 2, tick(), 0.3)
        return tr.buf[: int(d * SR)]
    if name == 'vortex':
        tr = Track(d)
        f = glide(80, 900, d, 1.5)
        tr.add(0, lp(saw(f, d) + saw(f * 1.5, d), 3000) * env(int(d * SR), 0.2, 0.3) * 0.25, 1.0)
        tr.add(0, bp(noise(d), 400, 4000) * np.linspace(0.1, 0.6, int(d * SR)), 0.5)
        return tr.buf[: int(d * SR)]
    if name == 'pastoral':
        return song(d, 100, ['G', 'D', 'Em', 'C'], 4, [p_lute_arp(0.55, 12), p_bass_root(0.4), p_drone([43, 50], 0.25)], MEL_PASTORAL, flute, 0.9)
    if name == 'dramatic':
        tr = Track(d)
        tr.add(0, strings_trem([midi(n) for n in [40, 46, 52, 58]], d, 14), 1.0)
        for n in [40, 47, 52, 55]:
            tr.add(0, brass(midi(n), 1.2, 1800), 0.8)
        tr.add(0, timpani(55, 2), 1.0)
        return tr.buf[: int(d * SR)]
    if name in ('medieval', 'medieval_slow', 'chase_light'):
        bpm = {'medieval': 112, 'medieval_slow': 92, 'chase_light': 144}[name]
        parts = [p_lute_arp(0.55, 12), p_drone([38, 45], 0.3), p_bass_root(0.35)]
        if name != 'medieval_slow':
            parts += [p_tamb(0.45), p_drum_frame(0.6)]
        return song(d, bpm, ['Dm', 'G', 'Dm', 'C'], 4, parts, MEL_MEDIEVAL, flute, 0.9 if name != 'medieval_slow' else 0.6)
    if name == 'night':
        return song(d, 70, ['C', 'Am', 'F', 'G'], 4, [p_padchords(0.35, 900), p_crickets(0.6)], MEL_NIGHT, flute, 0.6)
    if name == 'wonder':
        return song(d, 90, ['Cmaj7', 'Fmaj7'], 4, [p_padchords(0.5, 2000), p_arp16(0.25, 24, bell), p_crickets(0.4)])
    if name == 'party':
        return song(d, 128, ['Am', 'F', 'C', 'G'], 4, [p_house(0.8), p_bass_root(0.75, 'off'), p_arp16(0.22, 24)])
    if name == 'alarm':
        tr = Track(d)
        tr.add(0, pad([midi(36), midi(42)], d, 500), 0.8)
        for i in range(int(d * 8)):
            tr.add(i / 8, tick(), 0.4)
        return tr.buf[: int(d * SR)]
    if name == 'panic':
        tr = Track(d)
        beat = 60 / 168
        run = [60, 61, 62, 63, 64, 63, 62, 61, 67, 66, 65, 64, 63, 64, 65, 66]
        for i in range(int(d / beat * 2)):
            tr.add(i * beat / 2, pluck(midi(run[i % len(run)] + 12), 0.25, 2.0), 0.55, 0.3)
            tr.add(i * beat / 2, snare(0.1), 0.25 if i % 2 else 0.12)
            if i % 4 == 0:
                tr.add(i * beat / 2, kick(), 0.6)
            if i % 8 == 0:
                tr.add(i * beat / 2, bass(midi(36 + (i // 8 % 2) * 6), beat * 3), 0.6)
        return tr.buf[: int(d * SR)]
    if name == 'royal':
        return song(d, 76, ['C', 'F', 'G', 'C'], 4, [p_fanfare(0.8), p_padchords(0.3, 1200, -12)])
    if name == 'suspense':
        tr = Track(d)
        beat = 60 / 96
        tr.add(0, strings_trem([midi(80), midi(81)], d, 0.5), 0.35)
        for i in range(int(d / beat)):
            tr.add(i * beat, pluck(midi([36, 36, 39, 36][i % 4]), 0.5, 0.6), 0.9)
            tr.add(i * beat, tick(), 0.45)
        return tr.buf[: int(d * SR)]
    if name == 'horror':
        tr = Track(d)
        tr.add(0, strings_trem([midi(n) for n in [64, 65, 70, 71]], d, 16), 0.9)
        tr.add(0, timpani(45, 2.5), 1.0)
        return tr.buf[: int(d * SR)]
    if name == 'sting':
        tr = Track(d)
        for n in [36, 43, 48, 51, 55]:
            tr.add(0, brass(midi(n), min(d, 2.4), 1600), 0.7)
        tr.add(0, timpani(50, 2.5), 1.2)
        tr.add(0, hp(noise(2.0), 4000) * expdec(int(2.0 * SR), 0.6) * 0.3, 1.0)
        return tr.buf[: int(d * SR)]
    if name == 'chase':
        return song(d, 150, ['Em', 'Em', 'C', 'D'], 4, [p_chase_drums(0.8), p_pizz_ost([64, 64, 67, 64, 69, 64, 71, 64], 0.5), p_brass_hits(0.7, 8), p_bass_root(0.5, '8')])
    if name == 'heartbeat':
        tr = Track(d)
        tr.add(0, pad([midi(33), midi(40)], d, 400), 0.7)
        beat = 60 / 66
        for i in range(int(d / beat) + 1):
            tr.add(i * beat, kick(0.3), 0.9)
            tr.add(i * beat + 0.22, kick(0.3), 0.6)
        return tr.buf[: int(d * SR)]
    if name == 'mystery':
        return song(d, 70, ['Am', 'F', 'Dm', 'E'], 4, [p_padchords(0.55, 1200), p_bass_root(0.4)], MEL_MYSTERY, bell, 0.8)
    if name == 'outro':
        return song(d, 100, ['C', 'Am', 'F', 'G'], 4, [p_lute_arp(0.5, 12), p_lofi_drums(0.45), p_bass_root(0.45)], MEL_OUTRO, bell, 0.8)
    print('unknown style', name)
    return silence(d)


# ------------------------------------------------------------------ voices (formant synthesis)
VOWELS = {'a': (800, 1200, 2500), 'o': (450, 800, 2800), 'u': (325, 700, 2500), 'i': (300, 2300, 3000), 'e': (500, 1800, 2500), 'aa': (750, 1100, 2600)}


def voice(f0, d, vowel='a', vib=5.5, breath=0.05):
    n = int(d * SR)
    t = tt(d)
    f = (f0 if not np.isscalar(f0) else np.full(n, f0)) * (1 + 0.02 * np.sin(2 * np.pi * vib * t))
    src = saw(f, d) + breath * noise(d)
    F = VOWELS[vowel]
    o = bp(src, F[0] * 0.8, F[0] * 1.2) * 1.0 + bp(src, F[1] * 0.85, F[1] * 1.15) * 0.6 + bp(src, F[2] * 0.9, F[2] * 1.1) * 0.25
    return o * env(n, 0.03, 0.12)


def crowd(d, vowel='o', base=180, n=7, contour=(1.0, 1.25, 1.0), gain=0.4):
    out = np.zeros(int(d * SR))
    for k in range(n):
        f0 = base * (0.7 + RNG.random() * 0.9)
        c = np.interp(np.linspace(0, 1, int(d * SR)), np.linspace(0, 1, len(contour)), contour)
        dd = d * (0.85 + RNG.random() * 0.15)
        v = voice(f0 * c[: int(dd * SR)], dd, vowel, 4 + RNG.random() * 3, 0.15)
        st = int(RNG.random() * 0.1 * SR)
        out[st: st + len(v)] += v[: len(out) - st]
    return out / n * gain * 3


def gibberish(n_syl=None, pitch=1.0):
    n_syl = n_syl or int(RNG.integers(6, 11))
    out = []
    for i in range(n_syl):
        d = 0.05 + RNG.random() * 0.04
        f = 420 * pitch * (0.8 + RNG.random() * 0.5)
        t = tt(d)
        s = square(f, d, 0.3) * 0.3 + np.sin(2 * np.pi * f * 2 * t) * 0.2
        out.append(lp(s, 3000) * env(len(t), 0.004, 0.02))
        out.append(np.zeros(int(0.015 * SR)))
    return np.concatenate(out) * 0.35


# ------------------------------------------------------------------ SFX
def sfx(name):
    if name == 'blip':
        return gibberish()
    if name == 'whoosh':
        d = 0.7
        n = int(d * SR)
        x = noise(d)
        sweep = np.linspace(300, 3000, n)
        y = np.zeros(n)
        for k in range(0, n, 2205):
            seg_ = x[k:k + 2205]
            y[k:k + len(seg_)] = bp(seg_, sweep[k] * 0.7, sweep[k] * 1.3)
        return y * np.sin(np.linspace(0, np.pi, n)) * 0.8
    if name == 'whoosh_long':
        d = 2.4
        f = glide(200, 2500, d, 0.8)
        return (bp(noise(d), 300, 4000) * 0.6 + lp(saw(f * 0.5, d), 1500) * 0.15) * np.sin(np.linspace(0, np.pi, int(d * SR))) * 0.9
    if name == 'sparkle':
        out = np.zeros(int(1.2 * SR))
        for i in range(10):
            b = bell(midi(84 + int(RNG.integers(0, 12))), 0.6)
            st = int(i * 0.08 * SR)
            out[st:st + len(b)] += b[: len(out) - st]
        return out * 0.7
    if name in ('portal_small', 'portal_open', 'vortex'):
        d = {'portal_small': 1.2, 'portal_open': 2.4, 'vortex': 4.4}[name]
        f = glide(110, 660, d, 0.7) * (1 + 0.05 * np.sin(2 * np.pi * 7 * tt(d)))
        o = lp(saw(f, d) + saw(f * 1.01, d) + square(f / 2, d) * 0.4, 2500) * 0.25 + bp(noise(d), 800, 5000) * 0.2
        return o * env(int(d * SR), 0.1, 0.4) * 0.8
    if name == 'glitch':
        out = np.zeros(int(0.6 * SR))
        for i in range(8):
            st = int(RNG.random() * 0.5 * SR)
            d = 0.03 + RNG.random() * 0.05
            s = square(200 + RNG.random() * 2000, d) * 0.4
            out[st:st + len(s)] += s[: len(out) - st]
        return lp(out, 6000) * 0.6
    if name == 'rumble':
        d = 4.5
        return lp(noise(d), 120, 4) * env(int(d * SR), 0.5, 1.0) * 3.0
    if name in ('scream', 'scream_long'):
        d = 1.6 if name == 'scream' else 2.2
        f = np.concatenate([glide(420, 620, 0.25), np.full(int((d - 0.25) * SR) + 10, 620) * np.linspace(1, 0.85, int((d - 0.25) * SR) + 10)])
        return voice(f[: int(d * SR)], d, 'aa', 7, 0.1) * 0.9
    if name == 'scream_prince':
        d = 1.6
        f = np.concatenate([glide(200, 330, 0.2), np.full(int(1.4 * SR) + 10, 330) * np.linspace(1, 1.2, int(1.4 * SR) + 10)])
        return voice(f[: int(d * SR)], d, 'aa', 8, 0.1) * 0.9
    if name == 'flash':
        d = 0.9
        return (hp(noise(d), 3000) * expdec(int(d * SR), 0.25) * 0.5 + sine(glide(2000, 6000, d), d) * expdec(int(d * SR), 0.2) * 0.15)
    if name == 'fall':
        d = 0.5
        return sine(glide(1400, 300, d), d) * env(int(d * SR), 0.01, 0.05) * 0.35
    if name == 'thud':
        d = 0.6
        return (kick(d) * 1.4 + lp(noise(d), 400) * expdec(int(d * SR), 0.06) * 0.8)
    if name == 'tweet':
        out = np.zeros(int(1.5 * SR))
        for i in range(5):
            d = 0.12
            s = sine(glide(2400, 3600, d), d) * env(int(d * SR), 0.01, 0.03) * 0.3
            st = int(i * 0.25 * SR)
            out[st:st + len(s)] += s
        return out
    if name == 'moo':
        d = 1.3
        f = glide(150, 105, d, 0.6)
        return voice(f, d, 'u', 3, 0.08) * 1.2 + voice(f, d, 'o', 3, 0.05) * 0.4
    if name == 'boing':
        d = 0.6
        f = 200 + 300 * np.exp(-tt(d) * 5) * (1 + 0.5 * np.sin(2 * np.pi * 14 * tt(d)))
        return sine(f, d) * expdec(int(d * SR), 0.25) * 0.5
    if name == 'error':
        d = 0.35
        return (square(180, d) * 0.3 + square(186, d) * 0.3) * env(int(d * SR), 0.005, 0.05) * 0.5
    if name == 'stamp':
        o = kick(0.4) * 1.2
        o[: int(0.3 * SR)] += bp(noise(0.3), 200, 2000) * expdec(int(0.3 * SR), 0.04)
        return o
    if name in ('steps', 'steps_fast'):
        n, gap = (8, 0.3) if name == 'steps' else (14, 0.14)
        out = np.zeros(int(n * gap * SR + SR * 0.2))
        for i in range(n):
            s = lp(noise(0.08), 900) * expdec(int(0.08 * SR), 0.015) * 0.8
            st = int(i * gap * SR)
            out[st:st + len(s)] += s
        return out
    if name == 'gasp':
        d = 0.8
        return crowd(d, 'a', 220, 8, (0.9, 1.3, 1.1), 0.25) + bp(noise(d), 1000, 4000) * env(int(d * SR), 0.05, 0.4) * 0.25
    if name == 'crowd_ooh':
        return crowd(2.4, 'o', 170, 9, (1.0, 1.35, 0.95), 0.5)
    if name == 'crowd_cheer':
        d = 2.5
        return crowd(d, 'e', 230, 10, (1.0, 1.3, 1.2, 1.0), 0.45) + bp(noise(d), 800, 6000) * env(int(d * SR), 0.1, 0.8) * 0.15
    if name == 'chant':
        beat = 60 / 128
        out = np.zeros(int(beat * 16 * SR))
        for r in range(8):
            for k, (v, p) in enumerate((('i', 1.15), ('aa', 0.95))):
                c = crowd(beat * 0.9, v, 200 * p, 8, (1.0, 1.0), 0.45)
                st = int((r * 2 + k) * beat * SR)
                out[st:st + len(c)] += c[: len(out) - st]
        return out
    if name == 'kneel':
        out = np.zeros(int(1.0 * SR))
        for i in range(7):
            s = lp(noise(0.1), 600) * expdec(int(0.1 * SR), 0.02)
            st = int(i * 0.12 * SR)
            out[st:st + len(s)] += s
        return out * 0.9
    if name == 'facepalm':
        return bp(noise(0.15), 800, 3000) * expdec(int(0.15 * SR), 0.02) * 1.0
    if name == 'crickets':
        out = np.zeros(int(3 * SR))
        for i in range(12):
            d = 0.2
            t = tt(d)
            c = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0) * env(len(t), 0.01, 0.05) * 0.15
            st = int(i * 0.24 * SR)
            out[st:st + len(c)] += c
        return out
    if name in ('click', 'tap', 'key'):
        d = 0.04
        return bp(noise(d), 2000, 8000) * expdec(int(d * SR), 0.004) * (0.8 if name != 'key' else 0.5)
    if name == 'light_on':
        d = 1.0
        rise = np.concatenate([sine(glide(400, 1600, 0.4), 0.4) * 0.2, np.zeros(int(0.6 * SR))])
        return rise + pad([midi(72), midi(76), midi(79)], d, 4000)[: len(rise)] * 0.6
    if name == 'record':
        d = 0.5
        return sine(glide(60, 400, d), d) * 0.3 * env(int(d * SR), 0.01, 0.1)
    if name == 'record_scratch':
        d = 0.5
        f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3 * tt(d)))
        return bp(saw(f, d) + noise(d) * 0.5, 300, 3000) * env(int(d * SR), 0.01, 0.1) * 0.8
    if name == 'groan':
        d = 1.0
        return voice(glide(180, 120, d), d, 'u', 4, 0.1) * 0.8
    if name == 'ding':
        o = bell(midi(88), 1.2) * 1.4
        o[: int(1.0 * SR)] += bell(midi(95), 1.0) * 0.6
        return o
    if name == 'scroll':
        d = 0.6
        return bp(noise(d), 1500, 6000) * env(int(d * SR), 0.01, 0.3) * 0.35
    if name == 'beep':
        d = 0.18
        return square(1760, d, 0.5) * env(int(d * SR), 0.005, 0.03) * 0.18
    if name == 'alarm':
        out = np.zeros(int(1.0 * SR))
        for i in range(4):
            s = square(1760 if i % 2 else 1320, 0.2) * env(int(0.2 * SR), 0.005, 0.02) * 0.2
            st = int(i * 0.24 * SR)
            out[st:st + len(s)] += s
        return out
    if name == 'fire':
        d = 5.0
        n = int(d * SR)
        c = np.zeros(n)
        idx = RNG.integers(0, n, 140)
        c[idx] = RNG.uniform(-1, 1, 140)
        return (lp(c, 5000) * 1.0 + lp(noise(d), 500) * 0.25) * env(n, 0.5, 0.8) * 0.8
    if name == 'sizzle':
        d = 1.2
        return hp(noise(d), 3000) * env(int(d * SR), 0.05, 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 20 * tt(d))) * 0.5
    if name == 'ouch':
        d = 0.8
        return voice(glide(500, 700, d, 0.3) * np.linspace(1, 0.8, int(d * SR)), d, 'o', 9, 0.1) * 0.8
    if name in ('thunder', 'thunder_far'):
        d = 3.5
        n = int(d * SR)
        crack = hp(noise(0.3), 1500) * expdec(int(0.3 * SR), 0.05) if name == 'thunder' else np.zeros(1)
        rum = lp(noise(d), 180 if name == 'thunder' else 120, 4) * expdec(n, 1.0) * (6 if name == 'thunder' else 3)
        rum[: len(crack)] += crack * 0.9
        return rum
    if name == 'zap':
        d = 0.8
        return (square(glide(1200, 80, d), d) * 0.3 + hp(noise(d), 2000) * 0.4) * expdec(int(d * SR), 0.25)
    if name == 'purr':
        d = 1.6
        return lp(noise(d), 300) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * tt(d))) * env(int(d * SR), 0.1, 0.3) * 1.5
    if name == 'hiss':
        d = 1.2
        return hp(noise(d), 3500) * env(int(d * SR), 0.02, 0.5) * 0.8
    if name == 'scratch':
        out = np.zeros(int(0.7 * SR))
        for i in range(3):
            s = bp(noise(0.12), 1500, 6000) * env(int(0.12 * SR), 0.005, 0.05) * 0.9
            st = int(i * 0.15 * SR)
            out[st:st + len(s)] += s
        return out
    if name == 'sad_trombone':
        out = np.zeros(int(3.0 * SR))
        for i, (m, d) in enumerate([(58, 0.45), (57, 0.45), (56, 0.45), (55, 1.4)]):
            f = midi(m - 12) * (1 + (0.02 * np.sin(2 * np.pi * 6 * tt(d)) if d > 1 else 0))
            s = lp(saw(f, d), 1200) * env(int(d * SR), 0.03, 0.1) * 0.35
            st = int(i * 0.5 * SR)
            out[st:st + len(s)] += s
        return out
    if name == 'trumpet':
        out = np.zeros(int(1.8 * SR))
        for i, (m, d) in enumerate([(67, 0.18), (67, 0.18), (72, 0.9)]):
            s = brass(midi(m), d, 3500) * 1.2
            st = int([0, 0.22, 0.44][i] * SR)
            out[st:st + len(s)] += s
        return out
    if name == 'spears':
        d = 0.6
        return (sine(2400, d) * 0.2 + sine(3170, d) * 0.15 + hp(noise(d), 4000) * 0.2) * expdec(int(d * SR), 0.15)
    if name == 'gulp':
        d = 0.3
        return sine(glide(300, 120, d), d) * env(int(d * SR), 0.01, 0.08) * 0.6
    if name == 'shutter':
        out = np.zeros(int(0.3 * SR))
        for st in (0, 0.09):
            s = bp(noise(0.05), 2000, 8000) * expdec(int(0.05 * SR), 0.008)
            out[int(st * SR):int(st * SR) + len(s)] += s
        return out
    if name == 'powerdown':
        d = 1.4
        return (sine(glide(900, 40, d, 0.6), d) * 0.4 + lp(saw(glide(300, 20, d), d), 800) * 0.2) * env(int(d * SR), 0.01, 0.3)
    if name == 'thunk':
        d = 0.5
        return kick(d) * 0.8 + bp(noise(d), 300, 1500) * expdec(int(d * SR), 0.04) * 0.8 + sine(180, d) * expdec(int(d * SR), 0.1) * 0.3 * np.sin(2 * np.pi * 30 * tt(d))
    if name == 'hay':
        d = 1.0
        o = bp(noise(d), 1000, 7000) * env(int(d * SR), 0.01, 0.6) * 0.5
        o[: int(0.4 * SR)] += kick(0.4) * 0.6
        return o
    if name == 'door':
        d = 0.8
        return kick(d) * 1.0 + lp(noise(d), 600) * expdec(int(d * SR), 0.1) * 0.6
    if name == 'yawn':
        d = 1.4
        return voice(glide(260, 160, d, 0.7), d, 'aa', 3, 0.2) * env(int(d * SR), 0.2, 0.5) * 0.5
    if name in ('sting_soft', 'boom'):
        d = 2.5
        o = timpani(45, d) * 1.2 + lp(noise(d), 200, 4) * expdec(int(d * SR), 0.5) * (2 if name == 'boom' else 0.6)
        if name == 'sting_soft':
            o += strings_trem([midi(75), midi(76)], d, 0.5) * 0.4
        return o
    if name == 'sting':
        return style('sting', 2.5)[:, 0]
    print('unknown sfx', name)
    return np.zeros(100)


SFX_GAIN = {'blip': 0.55, 'rumble': 0.8, 'fire': 0.6, 'crickets': 0.6, 'vortex': 0.6, 'beep': 1.0, 'chant': 0.9, 'steps': 0.6, 'steps_fast': 0.6}


def main():
    cues = json.load(open(sys.argv[1]))
    total = cues['total']
    mus = Track(total)
    ms = cues['music'] + [{'t': total, 'style': 'none'}]
    for a, b in zip(ms, ms[1:]):
        d = b['t'] - a['t']
        if d <= 0:
            continue
        x = style(a['style'], d + 0.4)
        n = len(x)
        fade = np.ones(n)
        fi = int(0.04 * SR)
        fo = int(0.4 * SR)
        fade[:fi] = np.linspace(0, 1, fi)
        fade[-fo:] = np.linspace(1, 0, fo)
        mus.add(a['t'], x * fade[:, None], 1.0)
        print('music', a['style'], round(a['t'], 2), round(d, 2))
    fx = Track(total)
    for c in cues['sfx']:
        s = sfx(c['name'])
        fx.add(c['t'], s, SFX_GAIN.get(c['name'], 1.0), RNG.uniform(-0.25, 0.25))
    # normalise stems then mix
    m = mus.buf / (np.percentile(np.abs(mus.buf), 99.5) + 1e-9)
    f = fx.buf / (np.percentile(np.abs(fx.buf[np.abs(fx.buf) > 1e-4]), 99.5) + 1e-9)
    mix = m * 0.42 + f * 0.62
    # soft clip / limiter
    mix = np.tanh(mix * 1.1) * 0.84
    mix = mix[: int(total * SR)]
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(sys.argv[2], 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('wrote', sys.argv[2], round(len(mix) / SR, 2), 's')


if __name__ == '__main__':
    main()
