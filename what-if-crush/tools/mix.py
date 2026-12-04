#!/usr/bin/env python3
"""
Score + SFX + dialogue mix for "WHAT IF… My Crush Likes Me Back?"
Re-uses the romantic instruments of ../what-if-love-story/tools/mix.py.
usage: python3 mix.py cues.json voices.wav out.wav
"""
import importlib.util, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('lovemix', os.path.join(HERE, '..', '..', 'what-if-love-story', 'tools', 'mix.py'))
LM = importlib.util.module_from_spec(spec); spec.loader.exec_module(LM)
A, M1 = LM.A, LM.M1
_lstyle, _lsfx = LM.style, LM.sfx  # originals (LM's own names get re-pointed at the end)
from audio import SR, tt, lp, bp, noise, env, expdec, sine, glide, midi, Track, bell, kick

CRUSH_MEL = [(0, 79, 0.5), (0.5, 76, 0.5), (1, 77, 0.5), (1.5, 79, 0.5), (2, 81, 1), (3, 79, 1), (4, 76, 0.5), (4.5, 77, 0.5), (5, 76, 0.5), (5.5, 74, 0.5), (6, 72, 2),
             (8, 74, 0.5), (8.5, 76, 0.5), (9, 77, 1), (10, 79, 0.5), (10.5, 77, 0.5), (11, 76, 1), (12, 74, 1), (13, 72, 1), (14, 74, 2)]


def celesta_piano(f, d):
    x = LM.piano(f, d + 0.6); b = bell(f * 2, 0.8) * 0.25
    x[: len(b)] += b[: len(x)]
    return x


def style(name, d):
    if name == 'crush_pizz': return _lstyle('pizzicato', d) * 0.9
    if name == 'crush_lofi': return _lstyle('lofi_love', d)
    if name in ('crush_theme', 'crush_finale'):
        layers = [LM.L_piano_arp(0.3, 0), LM.L_strings(0.35 if name == 'crush_theme' else 0.5, 2600), LM.L_bass(0.35), LM.L_lofi(0.25 if name == 'crush_theme' else 0.35)]
        return LM.arrange(d, 92, ['C', 'Am', 'F', 'G'], 4, layers, CRUSH_MEL, celesta_piano, 1.0)
    if name == 'crush_theme_soft': return _lstyle('piano_soft', d)
    if name == 'sad_piano': return _lstyle('piano_sad', d)
    if name == 'build': return _lstyle('proposal_swell', d) * 0.8
    if name == 'reveal': return _lstyle('piano_curious', d) * 0.8
    if name == 'mystery_soft': return M1.style('mystery_soft', d)
    if name == 'crush_end': return _lstyle('end_piano', d)
    if name == 'heartbeat_pad':
        tr = Track(d); tr.add(0, LM.strings([midi(60), midi(64), midi(67)], d, 1400, 0.6), 0.6)
        for i in range(int(d / 0.8) + 1): tr.add(i * 0.8, _lsfx('heartbeat')[: int(0.5 * SR)] * 0.8, 1.0)
        return tr.buf[: int(d * SR)]
    return _lstyle(name, d)


def sfx(name):
    if name == 'school_bell':
        d = 2.0; t = tt(d); return (np.sign(np.sin(2 * np.pi * 880 * t)) * 0.15 + np.sin(2 * np.pi * 1320 * t) * 0.2) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t)) * env(int(d * SR), 0.02, 0.4) * 0.6
    if name == 'pencil_tap':
        out = np.zeros(int(1.2 * SR))
        for i in range(4): s = bp(noise(0.03), 1500, 6000) * expdec(int(0.03 * SR), 0.005) * 0.8; a = int(i * 0.22 * SR); out[a:a + len(s)] += s
        return out
    if name == 'detective':
        tr = Track(1.6)
        for i, m in enumerate([57, 60, 59, 56]): tr.add(i * 0.3, LM.pluck(midi(m), 0.4, 1.2), 0.8)
        return tr.buf[:, 0]
    if name == 'relief':
        d = 1.0; return sine(glide(700, 380, d), d) * env(int(d * SR), 0.05, 0.3) * 0.25
    if name == 'pen_write': return _lsfx('pen')
    return _lsfx(name)


LM.style, LM.sfx = style, sfx  # route LM.main() through the crush score

if __name__ == '__main__':
    LM.main()
