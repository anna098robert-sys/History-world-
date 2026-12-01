#!/usr/bin/env bash
# Rebuilds "What If You Travelled 1000 Years Into the Past?":
# voiceover (Kokoro TTS) -> timing/subtitles -> soundtrack mix -> 1080p MP4
set -euo pipefail
cd "$(dirname "$0")"
WORK=${WORK:-$(mktemp -d)}
MODELS=${MODELS:-$WORK/kokoro}
mkdir -p "$MODELS"
REL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f "$MODELS/kokoro-v1.0.onnx" ] || curl -sL -o "$MODELS/kokoro-v1.0.onnx" "$REL/kokoro-v1.0.onnx"
[ -f "$MODELS/voices-v1.0.bin" ]  || curl -sL -o "$MODELS/voices-v1.0.bin"  "$REL/voices-v1.0.bin"
python3 tools/tts.py "$MODELS" "$WORK/vo"            # -> narration.wav, timing.js, subtitles.srt
node tools/cues.js "$WORK/cues.json"
python3 tools/mix.py "$WORK/cues.json" "$WORK/vo/narration.wav" "$WORK/mix.wav"
PAGE="$PWD/index.html" node ../animation/tools/render.js ../videos/what-if-1000-years-into-the-past.mp4 "${WORKERS:-4}" "$WORK/mix.wav"
cp subtitles.srt ../videos/what-if-1000-years-into-the-past.en.srt
