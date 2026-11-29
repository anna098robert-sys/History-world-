# Red Cap History — I Accidentally Witnessed the Fall of Constantinople! (Remotion)

About 7:10, 1920×1080, 30 fps, English narration with burned-in subtitles. The red-cap hero's broken time machine drops him in
Constantinople in 1453. He follows the siege from Mehmed II's cannons and the ships dragged over land to the fall of the city
on 29 May, Hagia Sophia's conversion, and the birth of Ottoman Istanbul. Then the machine flashes **FRANCE — 1789**.

```bash
npm install
cd tools && STORY=story SPEED=0.9 GAP=0.32 python3 narrate.py <kokoro.onnx> <voices.bin> ../public/vo && cd ..
python3 tools/timeline.py   # -> src/timeline.json (+ mp3 narration)
python3 tools/audio.py      # -> public/audio/bed.mp3 (original score + SFX, ducked)
npm run render              # -> out/i-accidentally-witnessed-the-fall-of-constantinople.mp4 (-14 LUFS)
node tools/stills.mjs out/stills [shot ...]   # review contact sheets
```

| Path | What it is |
|---|---|
| `src/scenes1.tsx` | Scenes 1–2: hook, title, the city that seemed impossible to conquer |
| `src/scenes2.tsx` | Scenes 3–5: the young sultan, the cannons begin, the impossible plan |
| `src/scenes3.tsx` | Scenes 6–8: the final attack, the end of an empire, the cliffhanger (FRANCE 1789), Red Cap History outro; plus the shot registry |
| `src/byz.tsx` | Reusable set pieces: Theodosian Walls (with breaches and repairs), Orban's bombard, impacts and smoke, Hagia Sophia (church → mosque), galleys, the chain, the camp, map, Mehmed II, Constantine XI, Giustiniani, Orban, defenders, Ottoman soldiers and Janissaries, the Red Cap History logo |
| `src/common.tsx` | Camera keyframes, bubbles, location and year cards |
| `src/Video.tsx`, `src/Subtitles.tsx` | Sequences, audio mix, synced subtitles (key words in yellow) |
| `tools/story.py`, `script.md` | Narration and fact check |
| `subtitles_en.srt` | English captions |

Voice (Kokoro TTS), music and sound effects are all synthesised. No samples or copyrighted material are used.
