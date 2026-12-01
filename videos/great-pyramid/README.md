# I Was Trapped Inside the Great Pyramid! (Remotion)

4:00, 1920×1080, 30 fps, English first-person narration with no on-screen text and no subtitles. The red-cap hero, in an
Egyptian tunic, belt and sandals, sneaks into the Great Pyramid around 2500 BC. A stone slab traps him. He finds a granite
sarcophagus and hears knocking from inside: it's a mouse. His torch goes out, and he escapes along a ray of sunlight into
the desert.

```bash
npm install
cd tools && STORY=story SPEED=0.86 GAP=0.42 python3 narrate.py <kokoro.onnx> <voices.bin> ../public/vo && cd ..
python3 tools/timeline.py   # scene lengths from the brief (25/30/18+22/40/28+27/22+28 s)
python3 tools/audio.py      # original suspense score + SFX
npm run render              # -> out/i-was-trapped-inside-the-great-pyramid.mp4
node tools/stills.mjs out/stills   # review contact sheets
```

| Path | What it is |
|---|---|
| `src/scenes.tsx` | The six scenes (9 shots) |
| `src/pyr.tsx` | Hero outfit, pyramids, Nile, workers and sledge, donkeys, stone and granite walls, torch light and darkness, the slab, treasures, sarcophagus, mouse |
| `src/Video.tsx` | Sequences, narration and the music bed (no subtitles) |
| `tools/story.py` | Narration |

Notes: the Great Pyramid was built for Khufu around 2560 BC with blocks averaging about 2.5 t. Its granite "King's
Chamber" holds an empty granite sarcophagus, and granite blocking slabs once sealed the passage before it. Donkeys
(not camels) carry loads, because camels were not used in Egypt at the time. The treasure hall, the mouse and the
escape tunnel are fiction. Voice, music and SFX are synthesised.
