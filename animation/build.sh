#!/usr/bin/env bash
# Rebuilds the full video: cue sheet -> soundtrack -> frames -> MP4
set -euo pipefail
cd "$(dirname "$0")"
OUT=${1:-../videos/what-if-smartphone-1026.mp4}
TMP=$(mktemp -d)
node tools/cues.js "$TMP/cues.json"
python3 tools/audio.py "$TMP/cues.json" "$TMP/soundtrack.wav"
mkdir -p "$(dirname "$OUT")"
node tools/render.js "$OUT" "${WORKERS:-4}" "$TMP/soundtrack.wav"
rm -rf "$TMP"
