"""Voice every line of src/script.json with Kokoro (open-weight TTS, Apache-2.0).

Usage: python3 tools/generate_voice.py <dir with kokoro.onnx + voices.bin>
Writes public/audio/vo_<lineId>.wav, src/voiceDurations.json and src/lipsync.json
(mouth-openness per video frame, derived from each line's loudness envelope).
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
CAST = {
    "noah": ("am_liam", 1.05),     # shy, awkward, kind
    "noah_vo": ("am_liam", 1.02),  # Noah narrating
    "emma": ("af_heart", 1.04),    # confident, playful, sweet
    "jake": ("am_puck", 1.1),      # the joker best friend
    "mia": ("af_bella", 1.12),     # energetic best friend
    "daniel": ("bm_george", 0.98), # arrogant ex
    "olivia": ("af_nicole", 1.0),  # calm, secretive
}


def clean(text):
    return re.sub(r"[*_]", "", text).replace("—", "...")


def trim(x, sr, thresh=0.008):
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    return x[max(0, idx[0] - int(0.02 * sr)): min(len(x), idx[-1] + int(0.08 * sr))]


def envelope(x, sr):
    hop = sr // FPS
    n = int(np.ceil(len(x) / hop))
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    rms = rms / (np.percentile(rms, 95) + 1e-9)
    return [round(float(min(1.0, v)), 3) for v in rms]


def main(model_dir):
    script = json.load(open(os.path.join(ROOT, "src", "script.json")))
    k = Kokoro(os.path.join(model_dir, "kokoro.onnx"), os.path.join(model_dir, "voices.bin"))
    durs, lips = {}, {}
    for scene in script["scenes"]:
        for line in scene["lines"]:
            voice, base_speed = CAST[line["who"]]
            speed = base_speed * line.get("speed", 1.0)
            s, sr = k.create(clean(line["text"]), voice=voice, speed=speed, lang="en-us" if not voice.startswith("b") else "en-gb")
            s = trim(np.asarray(s, dtype=np.float64), sr)
            if line["who"] == "noah_vo":
                # narration: a touch warmer and closer
                X = np.fft.rfft(s)
                f = np.fft.rfftfreq(len(s), 1 / sr)
                X *= 1 + 0.25 * np.exp(-((f - 180) / 120) ** 2)
                s = np.fft.irfft(X, len(s))
            s = s / (np.max(np.abs(s)) + 1e-9) * 0.93
            sf.write(os.path.join(ROOT, "public", "audio", f"vo_{line['id']}.wav"), s, sr)
            durs[line["id"]] = round(len(s) / sr, 3)
            lips[line["id"]] = envelope(s, sr)
            print(line["id"], line["who"], durs[line["id"]])
    json.dump(durs, open(os.path.join(ROOT, "src", "voiceDurations.json"), "w"), indent=1)
    json.dump(lips, open(os.path.join(ROOT, "src", "lipsync.json"), "w"))


if __name__ == "__main__":
    main(sys.argv[1])
