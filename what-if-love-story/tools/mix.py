#!/usr/bin/env python3
"""
Romantic score + sound effects + dialogue mix for the WHAT IF love story.
usage: python3 mix.py cues.json voices.wav out.wav
Instruments come from ../animation/tools/audio.py; generic SFX from ../what-if-1000-years/tools/mix.py.
"""
import json, os, sys, wave
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'animation', 'tools'))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'what-if-1000-years', 'tools'))
import audio as A
import mix as M1
from audio import SR, tt, lp, hp, bp, noise, env, expdec, saw, sine, glide, midi, Track, pad, pluck, bell, bass, kick, snare, hat, tick, timpani, voice, crowd, song

RNG = np.random.default_rng(23)
A.CH.update({'D': [50, 54, 57], 'A': [45, 49, 52], 'Bm': [47, 50, 54], 'F#m': [42, 45, 49], 'Dm': [50, 53, 57], 'E': [52, 56, 59], 'Gm': [43, 46, 50], 'Bb': [46, 50, 53],
             'Cadd9': [48, 52, 55, 62], 'Am7': [45, 48, 52, 55], 'Fmaj7': [53, 57, 60, 64], 'G6': [43, 47, 50, 52], 'Dm7': [50, 53, 57, 60], 'G7': [43, 47, 50, 53]})


# ---------------- instruments ----------------
def piano(f, d=2.5, vel=1.0):
    t = tt(d)
    o = np.zeros_like(t)
    for k, a in enumerate([1.0, 0.55, 0.28, 0.16, 0.08, 0.05], 1):
        fk = f * k * (1 + 0.0004 * k * k)
        o += a * np.sin(2 * np.pi * fk * t) * np.exp(-t * (0.9 + k * 0.7) * (1 + f / 1500))
    o += lp(noise(d), 3000) * np.exp(-t * 60) * 0.04
    return o * env(len(t), 0.004, 0.25) * 0.32 * vel


def violin(f, d=1.0, vib=5.5):
    t = tt(d)
    v = 1 + 0.008 * np.sin(2 * np.pi * vib * t) * np.clip(t * 3, 0, 1)
    o = lp(saw(f * v, d) + saw(f * v * 1.003, d) * 0.6, 3200)
    return o * env(len(t), min(0.18, d * 0.3), min(0.3, d * 0.4)) * 0.16


def cello(f, d=1.5):
    t = tt(d)
    v = 1 + 0.01 * np.sin(2 * np.pi * 5 * t) * np.clip(t * 2, 0, 1)
    o = lp(saw(f * v, d) + saw(f * v * 1.004, d) * 0.5, 1400)
    return o * env(len(t), min(0.25, d * 0.3), min(0.4, d * 0.4)) * 0.22


def strings(freqs, d, cut=2400, att=0.6):
    o = np.zeros(int(d * SR))
    for f in freqs:
        for det in (-0.005, 0, 0.005):
            v = 1 + 0.006 * np.sin(2 * np.pi * (5 + RNG.random()) * tt(d) + RNG.random() * 6)
            o += saw(f * (1 + det) * v, d, RNG.random())
    o = lp(o, cut) / (len(freqs) * 3)
    return o * env(len(o), min(att, d * 0.4), min(0.9, d * 0.4)) * 0.45


def choir(freqs, d):
    o = np.zeros(int(d * SR))
    for f in freqs:
        o += voice(np.full(int(d * SR), f), d, 'aa', 4.5, 0.2)
    return o / len(freqs) * env(int(d * SR), min(0.8, d * 0.4), min(0.8, d * 0.4)) * 0.5


def guitar(f, d=1.2):
    return pluck(f, d, 0.8) * 0.9


# ---------------- arrangement helpers ----------------
def arrange(d, bpm, chords, bpc, layers, mel=None, mel_inst=None, mel_gain=1.0, mel_oct=0):
    tr = Track(d)
    beat = 60 / bpm
    nb = int(d / beat) + 1
    for b in range(nb):
        ch = A.CH[chords[(b // bpc) % len(chords)]]
        for lay in layers:
            lay(tr, b * beat, b, b % bpc, ch, beat)
    if mel:
        mlen = max(m[0] + m[2] for m in mel)
        loop = 0
        while loop * mlen * beat < d:
            for st, m, ln in mel:
                t0 = (loop * mlen + st) * beat
                if m and t0 < d:
                    tr.add(t0, mel_inst(midi(m + mel_oct), ln * beat * 1.05), mel_gain, 0.1)
            loop += 1
    return tr.buf[: int(d * SR)]


def L_piano_chord(g=0.6, oct_=12, every=None):
    def f(tr, t0, b, cb, ch, beat):
        if cb == 0:
            for i, n in enumerate(ch):
                tr.add(t0 + i * 0.03, piano(midi(n + oct_), beat * 4), g * 0.6, -0.2)
    return f


def L_piano_arp(g=0.5, oct_=12, pattern=(0, 1, 2, 1)):
    def f(tr, t0, b, cb, ch, beat):
        for i in range(2):
            n = ch[pattern[(b * 2 + i) % len(pattern)] % len(ch)] + oct_
            tr.add(t0 + i * beat / 2, piano(midi(n), beat * 2, 0.8), g, 0.2 * (1 if i else -1))
    return f


def L_strings(g=0.5, cut=2200, oct_=0):
    def f(tr, t0, b, cb, ch, beat):
        if cb == 0:
            tr.add(t0, strings([midi(n + oct_) for n in ch], beat * 4 + 0.6, cut), g)
    return f


def L_cello_bass(g=0.6):
    def f(tr, t0, b, cb, ch, beat):
        if cb == 0:
            tr.add(t0, cello(midi(ch[0] - 12), beat * 4), g)
    return f


def L_bass(g=0.5, pat='1'):
    def f(tr, t0, b, cb, ch, beat):
        if pat == 'walk':
            tr.add(t0, bass(midi(ch[(b % 4) % len(ch)] - 12), beat * 0.9), g)
        elif cb == 0:
            tr.add(t0, bass(midi(ch[0] - 12), beat * 3.5), g)
    return f


def L_lofi(g=0.5):
    def f(tr, t0, b, cb, ch, beat):
        if b % 4 == 0: tr.add(t0, kick(), g)
        if b % 4 == 2: tr.add(t0 + beat / 2, kick(), g * 0.7)
        if b % 2 == 1: tr.add(t0, snare(0.18), g * 0.35)
        for i in range(2): tr.add(t0 + i * beat / 2 + (0.03 if i else 0), hat(), g * 0.25, 0.3)
    return f


def L_brush(g=0.35):
    def f(tr, t0, b, cb, ch, beat):
        tr.add(t0, bp(noise(0.25), 2000, 8000) * expdec(int(0.25 * SR), 0.08) * 0.4, g)
        tr.add(t0 + beat * 0.66, hat(), g * 0.4)
    return f


def L_vinyl(g=0.12):
    def f(tr, t0, b, cb, ch, beat):
        n = int(beat * SR); crack = np.zeros(n); idx = RNG.integers(0, n, 5); crack[idx] = RNG.uniform(-1, 1, 5)
        tr.add(t0, lp(crack, 4000) + lp(noise(beat), 1200) * 0.05, g)
    return f


def L_guitar(g=0.5):
    def f(tr, t0, b, cb, ch, beat):
        for i in range(2):
            n = ch[(b * 2 + i) % len(ch)] + 12
            tr.add(t0 + i * beat / 2, guitar(midi(n), 1.0), g, -0.3)
    return f


JUNE_MEL = [(0, 76, 1), (1, 74, 1), (2, 72, 1), (3, 67, 1), (4, 69, 1), (5, 72, 1), (6, 74, 1), (7, 76, 1),
            (8, 77, 1), (9, 76, 1), (10, 74, 1), (11, 72, 1), (12, 74, 3), (15, None, 1),
            (16, 76, 1), (17, 74, 1), (18, 72, 1), (19, 67, 1), (20, 69, 1), (21, 72, 1), (22, 74, 1), (23, 79, 1),
            (24, 77, 1), (25, 76, 1), (26, 74, 1), (27, 76, 1), (28, 72, 4)]
JUNE_CH = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'C']
CANON_CH = ['D', 'A', 'Bm', 'F#m', 'G', 'D', 'G', 'A']
CANON_MEL = [(0, 78, 2), (2, 76, 2), (4, 74, 2), (6, 73, 2), (8, 71, 2), (10, 69, 2), (12, 71, 2), (14, 73, 2)]
LONELY_MEL = [(0, 64, 2), (2, 62, 1), (3, 60, 1), (4, 59, 3), (7, None, 1), (8, 60, 2), (10, 62, 1), (11, 64, 1), (12, 57, 4)]


def style(name, d):
    if name == 'none' or d <= 0.05:
        return np.zeros((int(max(d, 0.01) * SR), 2))
    if name == 'quartet':
        return arrange(d, 64, CANON_CH, 2, [L_strings(0.55, 2600), L_cello_bass(0.7)], CANON_MEL, violin, 1.0)
    if name == 'title_piano':
        tr = Track(d); tr.add(0, piano(midi(36), 4.0, 1.2), 1.0); tr.add(0, piano(midi(48), 4.0), 0.6); tr.add(0.4, strings([midi(60), midi(64), midi(67)], d, 1800, 1.2), 0.5)
        return tr.buf[: int(d * SR)]
    if name == 'piano_curious':
        mel = [(0, 72, 0.5), (0.5, 76, 0.5), (1, 79, 1), (2, 77, 0.5), (2.5, 76, 0.5), (3, 74, 1), (4, 72, 0.5), (4.5, 74, 0.5), (5, 76, 1), (6, 74, 2)]
        return arrange(d, 84, ['C', 'Am', 'F', 'G'], 4, [L_piano_arp(0.35, 0), L_bass(0.35)], mel, piano, 0.9)
    if name == 'lofi_love':
        return arrange(d, 80, ['Fmaj7', 'Am7', 'Dm7', 'G7'], 4, [L_guitar(0.45), L_lofi(0.45), L_bass(0.4), L_vinyl(0.12)])
    if name == 'piano_soft':
        return arrange(d, 66, ['C', 'Am', 'F', 'G'], 4, [L_piano_chord(0.55), L_strings(0.25, 1600)])
    if name in ('june_theme', 'finale'):
        layers = [L_piano_arp(0.3, 0), L_strings(0.4 if name == 'june_theme' else 0.6, 2400), L_bass(0.35)]
        if name == 'finale':
            layers.append(lambda tr, t0, b, cb, ch, beat: tr.add(t0, choir([midi(n + 12) for n in ch], beat * 4 + 0.5), 0.25) if cb == 0 else None)
        return arrange(d, 72, JUNE_CH, 4, layers, JUNE_MEL, piano, 1.0 if name == 'june_theme' else 1.2)
    if name == 'pizzicato':
        mel = [(0, 72, 0.5), (0.5, 76, 0.5), (1, 74, 0.5), (1.5, 72, 0.5), (2, 67, 0.5), (3, 69, 0.5), (3.5, 71, 0.5)]
        return arrange(d, 120, ['C', 'G', 'Am', 'G'], 4, [lambda tr, t0, b, cb, ch, beat: tr.add(t0, pluck(midi(ch[0] - 12), 0.3, 1.5), 0.6)], mel, lambda f, dd: pluck(f, 0.3, 2.0), 0.7)
    if name == 'mystery_hit':
        tr = Track(d); tr.add(0, A.sfx('sting_soft'), 0.8); tr.add(0, strings([midi(40), midi(46)], d, 900, 0.3), 0.6)
        return tr.buf[: int(d * SR)]
    if name == 'cello_lonely':
        return arrange(d, 62, ['Am', 'F', 'C', 'G'], 4, [L_strings(0.3, 1400, -12)], LONELY_MEL, cello, 1.2)
    if name == 'jazz_cafe':
        x = arrange(d, 104, ['Dm7', 'G7', 'Cadd9', 'Am7'], 4, [L_piano_chord(0.35, 12), L_bass(0.45, 'walk'), L_brush(0.4)])
        return x * 0.6
    if name == 'reveal_drone':
        tr = Track(d); tr.add(0, strings([midi(38), midi(45)], d, 700, 1.0), 0.8); tr.add(0, A.strings_trem([midi(81), midi(82)], d, 9), 0.25)
        return tr.buf[: int(d * SR)]
    if name == 'piano_sad':
        return arrange(d, 58, ['Am', 'F', 'C', 'E'], 4, [L_piano_chord(0.55), L_strings(0.3, 1400)])
    if name == 'indie_uneasy':
        return arrange(d, 90, ['Am', 'Am', 'F', 'E'], 4, [L_guitar(0.4), L_bass(0.35), lambda tr, t0, b, cb, ch, beat: tr.add(t0, tick(), 0.25)])
    if name == 'party_muffled':
        x = A.style('party', d)
        return np.stack([lp(x[:, 0], 380), lp(x[:, 1], 380)], 1) * 0.7
    if name == 'rain_strings':
        return arrange(d, 56, ['Am', 'F', 'Dm', 'E'], 4, [L_strings(0.5, 1500), L_cello_bass(0.4)])
    if name == 'proposal_swell':
        tr = Track(d)
        tr.add(0, strings([midi(n) for n in [53, 57, 60, 64]], d, 2600, d * 0.5), 0.8)
        tr.add(0, cello(midi(41), d), 0.6)
        for i in range(int(d / 0.83)):
            tr.add(i * 0.83, piano(midi([72, 76, 79, 77][i % 4]), 1.6, 0.6 + 0.4 * i / (d / 0.83)), 0.5)
        return tr.buf[: int(d * SR)] * np.linspace(0.5, 1.2, int(d * SR))[:, None]
    if name == 'piano_sparse':
        tr = Track(d)
        for i, (t0, m) in enumerate([(0, 64), (2.4, 60), (4.8, 62), (7.6, 57), (10.4, 64), (13.0, 59)]):
            if t0 < d: tr.add(t0, piano(midi(m), 3.5), 0.8)
        tr.add(0, strings([midi(45), midi(52)], d, 900, 1.2), 0.35)
        return tr.buf[: int(d * SR)]
    if name == 'confession':
        return arrange(d, 60, ['Am', 'F', 'C', 'G'], 4, [L_piano_chord(0.4), L_cello_bass(0.55), L_strings(0.25, 1300)])
    if name == 'walkout_swell':
        tr = Track(d)
        tr.add(0, strings([midi(n) for n in [45, 52, 57, 60, 64]], d, 3000, d * 0.45), 0.9)
        tr.add(0, timpani(55, 3.0), 0.7); tr.add(d * 0.55, timpani(55, 3.0), 0.9)
        tr.add(0, choir([midi(69), midi(72), midi(76)], d), 0.35)
        return tr.buf[: int(d * SR)] * np.linspace(0.6, 1.2, int(d * SR))[:, None]
    if name == 'piano_waiting':
        return arrange(d, 70, ['F', 'C', 'Dm', 'Bb'], 4, [L_piano_arp(0.4, 0), L_strings(0.2, 1400)])
    if name == 'end_piano':
        tr = Track(d)
        for i, m in enumerate([72, 76, 79, 84]): tr.add(i * 0.5, piano(midi(m), 4.0), 0.7)
        tr.add(2.0, strings([midi(48), midi(55), midi(64), midi(67)], d - 2.0, 2000, 1.0), 0.5)
        return tr.buf[: int(d * SR)]
    return A.style(name, d)


# ---------------- SFX ----------------
def sfx(name):
    if name == 'heartbeat':
        out = np.zeros(int(2.0 * SR))
        for i in range(2):
            for k, off in enumerate((0, 0.24)):
                s = kick(0.3) * (0.9 if k == 0 else 0.6); a = int((i * 0.9 + off) * SR); out[a:a + len(s)] += s
        return lp(out, 200) * 1.6
    if name == 'heartbeat_soft':
        return sfx('heartbeat') * 0.5
    if name == 'whoosh_rev':
        return A.sfx('whoosh')[::-1] * 0.9
    if name == 'wind':
        d = 1.6; return bp(noise(d), 300, 1800) * np.sin(np.linspace(0, np.pi, int(d * SR))) * 0.6
    if name in ('umbrella', 'umbrella_far'):
        d = 0.35; s = bp(noise(d), 500, 4000) * expdec(int(d * SR), 0.05) * 0.8 + lp(noise(d), 300) * expdec(int(d * SR), 0.04)
        return s * (0.4 if name == 'umbrella_far' else 1.0)
    if name == 'laugh_f':
        out = np.zeros(int(1.4 * SR))
        for i in range(5):
            v = voice(np.full(int(0.14 * SR), 330 - i * 12), 0.14, 'aa', 6, 0.3) * 0.5; a = int(i * 0.17 * SR); out[a:a + len(v)] += v
        return out
    if name == 'sizzle_soft':
        return A.sfx('sizzle') * 0.4
    if name == 'tram':
        d = 3.0; t = tt(d)
        bellv = (np.sin(2 * np.pi * 1200 * t) + 0.5 * np.sin(2 * np.pi * 1850 * t)) * np.exp(-t * 4) * 0.25
        rumble = lp(noise(d), 160, 4) * np.linspace(1, 0.1, len(t)) * 2.5
        return bellv + rumble
    if name == 'dryers':
        d = 9.0; return (lp(noise(d), 200) * 0.6 + np.sin(2 * np.pi * 100 * tt(d)) * 0.05) * env(int(d * SR), 0.8, 1.5)
    if name in ('pencil', 'pen'):
        d = 1.6; return bp(noise(d), 3000, 8000) * (np.sin(2 * np.pi * 6 * tt(d)) > 0) * env(int(d * SR), 0.05, 0.2) * 0.18
    if name in ('birds', 'birds_evening'):
        out = np.zeros(int(4 * SR))
        for i in range(8):
            d = 0.12; s = sine(glide(2800 + RNG.random() * 800, 3600, d), d) * env(int(d * SR), 0.01, 0.04) * 0.15; a = int(RNG.random() * 3.6 * SR); out[a:a + len(s)] += s
        return out
    if name == 'steps_soft':
        return A.sfx('steps') * 0.6
    if name == 'zipper':
        d = 0.6; return bp(noise(d), 2000, 6000) * (np.sin(2 * np.pi * 60 * tt(d)) > 0) * env(int(d * SR), 0.01, 0.1) * 0.4
    if name == 'washer':
        d = 2.5; return lp(noise(d), 300) * env(int(d * SR), 0.3, 0.6) * 0.6
    if name == 'paper':
        d = 0.5; return bp(noise(d), 1500, 6000) * env(int(d * SR), 0.01, 0.3) * 0.35
    if name == 'plane':
        d = 4.0; return lp(noise(d), 600) * env(int(d * SR), 1.0, 1.5) * 1.2
    if name == 'buzz':
        d = 0.8; return lp(A.square(150, d), 600) * ((tt(d) % 0.4) < 0.25) * 0.25
    if name == 'restaurant':
        return crowd(6.0, 'e', 180, 12, (1.0, 1.05, 0.95, 1.0), 0.12)
    if name == 'glass':
        d = 1.2; t = tt(d); return (np.sin(2 * np.pi * 2600 * t) + 0.5 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 5) * 0.35
    if name == 'laugh_group':
        return M1.sfx('laugh') * 0.7
    if name == 'fridge':
        d = 0.3; return lp(noise(d), 800) * expdec(int(d * SR), 0.03) * 0.6
    if name == 'crowd_run':
        return A.sfx('steps_fast') * 0.7 + np.pad(crowd(1.5, 'aa', 220, 6, (1.2, 1.0), 0.2), (0, max(0, len(A.sfx('steps_fast')) - int(1.5 * SR))))[: len(A.sfx('steps_fast'))]
    if name == 'sparkler':
        d = 4.0; return hp(noise(d), 4000) * (RNG.random(int(d * SR)) > 0.7) * env(int(d * SR), 0.1, 0.5) * 0.25
    if name == 'ringbox':
        d = 0.25; return lp(noise(d), 1500) * expdec(int(d * SR), 0.02) * 0.6
    if name == 'rain_window':
        return M1.sfx('rain') * 1.2
    if name == 'book_close':
        d = 0.4; return lp(noise(d), 900) * expdec(int(d * SR), 0.03) * 0.9
    if name == 'gasp_crowd':
        return A.sfx('gasp') * 1.0
    if name == 'veil':
        d = 1.0; return bp(noise(d), 2000, 7000) * env(int(d * SR), 0.2, 0.5) * 0.15
    if name == 'chime':
        return bell(midi(84), 2.0) * 1.2 + np.pad(bell(midi(91), 1.6), (0, int(0.4 * SR))) * 0.6
    return M1.sfx(name)


SFX_GAIN = {'rain': 0.8, 'rain_window': 0.7, 'restaurant': 0.8, 'dryers': 0.8, 'thunder_far': 0.7}


def main():
    cues = json.load(open(sys.argv[1]))
    total = cues['total']; n = int(total * SR)
    vo, vsr = sf.read(sys.argv[2])
    vo = resample_poly(vo, 147, 80) if vsr == 24000 else vo
    vo = hp(np.pad(vo, (0, max(0, n - len(vo))))[:n], 70)
    mus = Track(total)
    ms = cues['music'] + [{'t': total, 'style': 'none'}]
    for a, b in zip(ms, ms[1:]):
        d = b['t'] - a['t']
        if d <= 0.05: continue
        x = style(a['style'], d + 0.6)
        m = len(x); fade = np.ones(m); fi, fo = int(0.15 * SR), int(0.6 * SR)
        fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
        mus.add(a['t'], x * fade[:, None])
        print('music', a['style'], round(a['t'], 1), round(d, 1))
    fx = Track(total)
    for c in cues['sfx']:
        fx.add(c['t'], sfx(c['name']), SFX_GAIN.get(c['name'], 1.0), RNG.uniform(-0.3, 0.3))
    duck = np.ones(n)
    for s0, s1 in cues['speech']:
        a, b = int(max(0, s0 - 0.15) * SR), int(min(total, s1 + 0.3) * SR); duck[a:b] = 0.12
    k = int(0.3 * SR); duck = np.convolve(duck, np.ones(k) / k, mode='same')
    # dramatic music drops (silence before a reveal), if the cue sheet asks for them
    mdrop = np.ones(n)
    for d0, d1 in cues.get('drops', []):
        mdrop[int(max(0, d0) * SR):int(min(total, d1) * SR)] = 0.06
    kd = int(0.12 * SR); mdrop = np.convolve(mdrop, np.ones(kd) / kd, mode='same')
    M = mus.buf[:n]; F = fx.buf[:n]
    M = M / (np.percentile(np.abs(M), 99.5) + 1e-9)
    F = F / (np.percentile(np.abs(F[np.abs(F) > 1e-4]), 99.5) + 1e-9)
    V = vo / (np.abs(vo).max() + 1e-9)
    v, m_, f_ = V[:, None] * 0.85, M * (0.34 * duck * mdrop)[:, None], F * 0.3 * duck[:, None] ** 0.5
    sp = duck < 0.5
    rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-12
    print('voice vs music during speech: %+.1f dB' % (20 * np.log10(rms(v[sp]) / rms(m_[sp]))))
    mix = v + m_ + f_
    g = 10 ** (-16 / 20) / rms(mix)
    mix = np.tanh(mix * g) * 0.97
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(sys.argv[3], 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('wrote', sys.argv[3], round(n / SR, 1), 's  peak', round(float(np.abs(mix).max()), 2))


if __name__ == '__main__':
    main()
