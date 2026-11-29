# Red Cap History — I Accidentally Witnessed the Destruction of Pompeii! (Remotion)

About 6:52, 1920×1080, 30 fps, English narration with burned-in subtitles. The red-cap hero's time machine misfires to
Pompeii in 79 AD. He sees the city, the eruption, the ashfall and the surges (shown respectfully), then wakes up in modern
excavations, finds his time machine waiting in the old bakery, and its screen lights up: **PARIS — 1789**.

```bash
npm install
cd tools && STORY=story SPEED=0.9 GAP=0.32 python3 narrate.py <kokoro.onnx> <voices.bin> ../public/vo && cd ..
python3 tools/timeline.py   # -> src/timeline.json (+ mp3 narration)
python3 tools/audio.py      # -> public/audio/bed.mp3 (original score + SFX, ducked)
npm run render              # -> out/i-accidentally-witnessed-the-destruction-of-pompeii.mp4 (-14 LUFS)
node tools/stills.mjs out/stills [shot ...]   # review contact sheets
```

| Path | What it is |
|---|---|
| `src/scenes1.tsx` | Scenes 1–3: hook, title, welcome to Pompeii (market, bakery, villa), something is wrong (tremor, eruption, Pliny, the date) |
| `src/scenes2.tsx` | Scenes 4–7: the sky turns black, nowhere to hide, a city frozen in time, the biggest twist (discoveries) |
| `src/scenes3.tsx` | Scene 8: the time machine is found, PARIS 1789, cliffhanger, Red Cap History outro and end card; plus the shot registry |
| `src/pompeii.tsx` | Reusable set pieces: Vesuvius, eruption column, ash, pyroclastic surge, Roman houses, streets, bakery, thermopolium, frescoes, CAVE CANEM, Romans, archaeologists, the Red Cap History logo |
| `src/common.tsx` | Camera keyframes, bubbles, location and year cards |
| `src/Video.tsx`, `src/Subtitles.tsx` | Sequences, audio mix, synced subtitles (key words in yellow) |
| `tools/story.py`, `script.md` | Narration and fact check |
| `subtitles_en.srt` | English captions |

Voice (Kokoro TTS), music and sound effects are all synthesised. No samples or copyrighted material are used.
