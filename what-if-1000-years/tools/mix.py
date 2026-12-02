#!/usr/bin/env python3
"""
Final soundtrack: voiceover + music (ducked under speech) + sound effects.
usage: python3 mix.py cues.json narration.wav out.wav
Re-uses the synth instruments from ../animation/tools/audio.py.
"""
import json, os, sys, wave
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'animation', 'tools'))
import audio as A
from audio import SR, tt, lp, hp, bp, noise, env, expdec, saw, sine, square, glide, midi, Track, pad, pluck, bell, flute, brass, strings_trem, bass, kick, snare, tick, timpani, voice, crowd, song, CH

RNG = np.random.default_rng(11)


def style(name, d):
    if name == 'mystery_soft':
        return song(d, 70, ['Am', 'F', 'C', 'E'], 4, [A.p_padchords(0.5, 1500)], A.MEL_MYSTERY, bell, 0.5)
    if name == 'sting_rise':
        tr = Track(d)
        f = glide(110, 440, min(d, 2.0), 1.2)
        tr.add(0, lp(saw(f, len(f) / SR), 2500) * env(len(f), 0.1, 0.3) * 0.3)
        tr.add(min(d, 2.0) - 0.05, A.style('sting', max(0.1, d - 1.95)), 0.8)
        return tr.buf[: int(d * SR)]
    if name == 'quirky':
        tr = Track(d); beat = 60 / 116
        mel = [72, None, 76, 74, None, 72, 67, None, 69, 71, 72, None, 74, None, 67, None]
        for i in range(int(d / beat * 2)):
            t0 = i * beat / 2; m = mel[i % len(mel)]
            if m: tr.add(t0, pluck(midi(m), 0.3, 2.0), 0.5, 0.2)
            if i % 2 == 0: tr.add(t0, bass(midi([48, 43, 45, 41][(i // 8) % 4]), beat * 0.45), 0.5)
            if i % 4 == 2: tr.add(t0, snare(0.08), 0.25)
        return tr.buf[: int(d * SR)]
    if name == 'wonder_soft':
        return song(d, 80, ['Cmaj7', 'Fmaj7'], 4, [A.p_padchords(0.45, 1800), A.p_arp16(0.12, 24, bell)])
    if name == 'somber':
        return song(d, 60, ['Am', 'Dm', 'Am', 'E'], 4, [A.p_padchords(0.6, 800), A.p_bass_root(0.4)])
    if name == 'reflect':
        return song(d, 76, ['C', 'G', 'Am', 'F'], 4, [A.p_padchords(0.45, 1500), A.p_lute_arp(0.4, 12), A.p_bass_root(0.35)], A.MEL_OUTRO, bell, 0.5)
    if name == 'sting_soft':
        x = np.zeros(int(d * SR)); y = A.sfx('sting_soft')[: len(x)]; x[: len(y)] = y
        return np.stack([x, x], 1)
    return A.style(name, d)


def sfx(name):
    if name == 'pop':
        d = 0.15; return sine(glide(300, 900, d), d) * env(int(d * SR), 0.003, 0.08) * 0.5
    if name == 'gong':
        d = 3.0; t = tt(d)
        return (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 163 * t) + 0.4 * np.sin(2 * np.pi * 247 * t)) * np.exp(-t * 1.2) * 0.4
    if name == 'splash':
        d = 0.9; return (bp(noise(d), 300, 3000) * expdec(int(d * SR), 0.15) + lp(noise(d), 300) * expdec(int(d * SR), 0.08)) * 0.9
    if name == 'crowd_murmur':
        return crowd(3.0, 'e', 160, 10, (1.0, 1.05, 0.95, 1.0), 0.25)
    if name == 'confused':
        d = 0.8; f = 300 + 120 * np.sin(2 * np.pi * 4 * tt(d)); return sine(f, d) * env(int(d * SR), 0.02, 0.2) * 0.3
    if name == 'growl':
        d = 1.4; return lp(saw(70 + 15 * np.sin(2 * np.pi * 3 * tt(d)), d), 300) * env(int(d * SR), 0.1, 0.4) * 0.9
    if name == 'buzzer':
        d = 0.45; return lp(square(110, d) + square(113, d), 1500) * env(int(d * SR), 0.005, 0.05) * 0.3
    if name == 'thud_soft':
        return kick(0.3) * 0.6
    if name == 'flies':
        d = 3.0; f = 210 + 30 * np.sin(2 * np.pi * 1.3 * tt(d)); return bp(saw(f, d), 150, 2000) * env(int(d * SR), 0.3, 0.6) * 0.12
    if name == 'oink':
        d = 0.35; return bp(saw(glide(260, 180, d), d), 300, 1500) * env(int(d * SR), 0.01, 0.1) * 0.8
    if name == 'whisper':
        d = 2.5; return bp(noise(d), 2000, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 3.3 * tt(d)))) * env(int(d * SR), 0.2, 0.5) * 0.3
    if name == 'rain':
        d = 8.0; return lp(hp(noise(d), 1500), 7000) * env(int(d * SR), 1.0, 2.0) * 0.18
    if name == 'bell':
        out = np.zeros(int(4 * SR))
        for i in range(3):
            t = tt(2.5); s = (np.sin(2 * np.pi * 330 * t) + 0.5 * np.sin(2 * np.pi * 330 * 2.4 * t) + 0.3 * np.sin(2 * np.pi * 330 * 3.9 * t)) * np.exp(-t * 1.6) * 0.35
            a = int(i * 0.9 * SR); out[a:a + len(s)] += s[: len(out) - a]
        return out
    if name == 'bubbling':
        out = np.zeros(int(3 * SR))
        for i in range(24):
            d = 0.06; s = sine(glide(300 + RNG.random() * 400, 900, d), d) * env(int(d * SR), 0.005, 0.03) * 0.25
            a = int(RNG.random() * 2.8 * SR); out[a:a + len(s)] += s
        return out
    if name == 'laugh':
        out = np.zeros(int(2.0 * SR))
        for i in range(7):
            v = crowd(0.16, 'aa', 230 - i * 6, 6, (1.1, 0.9), 0.5); a = int(i * 0.2 * SR); out[a:a + len(v)] += v
        return out
    if name == 'hammer':
        d = 0.2; return (bp(noise(d), 1500, 6000) * expdec(int(d * SR), 0.02) + sine(900, d) * expdec(int(d * SR), 0.04) * 0.3) * 0.8
    if name == 'boom_small':
        d = 1.5; return (lp(noise(d), 250, 4) * expdec(int(d * SR), 0.25) * 3 + kick(d) * 0.8)
    if name == 'scribble':
        d = 2.0; return bp(noise(d), 2500, 6000) * (np.sin(2 * np.pi * 7 * tt(d)) > 0.2) * env(int(d * SR), 0.05, 0.2) * 0.25
    if name == 'coins':
        out = np.zeros(int(1.5 * SR))
        for i in range(10):
            s = bell(midi(96 + int(RNG.integers(0, 6))), 0.3) * 0.8; a = int(i * 0.09 * SR); out[a:a + len(s)] += s
        return out
    if name == 'rooster':
        d = 1.6; f = np.concatenate([glide(500, 700, 0.3), glide(700, 900, 0.3), np.full(int(0.7 * SR), 880), glide(880, 500, 0.3)])
        return voice(f, len(f) / SR, 'aa', 8, 0.15) * 0.6
    if name == 'blink':
        return A.sfx('sparkle') * 0.6
    if name == 'yawn':
        return A.sfx('yawn')
    return A.sfx(name)


def main():
    cues = json.load(open(sys.argv[1]))
    total = cues['total']
    n = int(total * SR)
    # narration (24 kHz -> 44.1 kHz)
    vo, vsr = sf.read(sys.argv[2])
    vo = resample_poly(vo, 147, 80) if vsr == 24000 else vo
    vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
    vo = hp(vo, 70)
    # music
    mus = Track(total)
    ms = cues['music'] + [{'t': total, 'style': 'none'}]
    for a, b in zip(ms, ms[1:]):
        d = b['t'] - a['t']
        if d <= 0.05: continue
        x = style(a['style'], d + 0.5)
        m = len(x); fade = np.ones(m); fi, fo = int(0.08 * SR), int(0.5 * SR)
        fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
        mus.add(a['t'], x * fade[:, None])
    fx = Track(total)
    for c in cues['sfx']:
        fx.add(c['t'], sfx(c['name']), 1.0, RNG.uniform(-0.3, 0.3))
    # ducking envelope from the speech intervals
    duck = np.ones(n)
    for s0, s1 in cues['speech']:
        a, b = int(max(0, s0 - 0.15) * SR), int(min(total, s1 + 0.25) * SR)
        duck[a:b] = 0.13
    k = int(0.25 * SR); kern = np.ones(k) / k
    duck = np.convolve(duck, kern, mode='same')
    M = mus.buf[:n]; F = fx.buf[:n]
    M = M / (np.percentile(np.abs(M), 99.5) + 1e-9)
    F = F / (np.percentile(np.abs(F[np.abs(F) > 1e-4]), 99.5) + 1e-9)
    V = vo / (np.abs(vo).max() + 1e-9)
    v, m_, f_ = V[:, None] * 0.82, M * (0.26 * duck)[:, None], F * 0.36
    sp = duck < 0.6
    rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-12
    print('voice vs music during speech: %+.1f dB' % (20 * np.log10(rms(v[sp]) / rms(m_[sp]))))
    mix = v + m_ + f_
    # loudness normalisation (target ~ -16 dBFS RMS) with a soft limiter
    g = 10 ** (-16 / 20) / rms(mix)
    mix = np.tanh(mix * g) * 0.97
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(sys.argv[3], 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print('wrote', sys.argv[3], round(n / SR, 1), 's')


if __name__ == '__main__':
    main()
