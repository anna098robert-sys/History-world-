# What If You Travelled 1000 Years Into The Past With A Smartphone?

A 2D cartoon (16:9, 1920×1080, 24 fps, about 3:40) drawn entirely in code on an HTML canvas, with a synthesized soundtrack.

**Finished video:** [`../videos/what-if-smartphone-1026.mp4`](../videos/what-if-smartphone-1026.mp4)

## Main character (locked design)
The same `drawHero()` function draws him in every shot, so he can't drift between scenes:
large round matte-black head, messy thick spiky black hair (fixed spike layout), two big glowing white eyes,
no nose or mouth, bright red hoodie with a glowing white "?", black body and limbs, bold black outlines, no cap.
He shows emotion only through his eye shapes (wide, happy, worried, tiny, angry, spiral, ×) and body language.

## Story / timeline
| Time | Scene |
|---|---|
| 0:00 | Title card |
| 0:06 | **1 · Time travel**: scrolling on the sofa, the phone glows, a blue portal sucks him in |
| 0:20 | Time vortex: the year counter runs from 2026 down to 1026 |
| 0:24 | Lands face-first in a medieval field next to a chewing cow: **NO WI-FI?!** |
| 0:39 | **2 · Year 1026**: village, battery 87% / no signal, villagers kneel to "the wizard", "It's just a Samsung smartphone!" |
| 1:02 | **3 · Phone magic #1**: the night flashlight ("He commands the LIGHT itself!") |
| 1:15 | **Phone magic #2**: music party; villagers (and the cow) dance; he becomes a local celebrity |
| 1:30 | **Phone magic #3**: the calculator works out the merchant's taxes, then the merchant drags him off to the prince |
| 1:45 | **4 · Battery disaster**: 87% → 12%, charging attempts with fire, lightning and a cat. Nothing works |
| 2:11 | **5 · The prince's demand**: battery at 1%, the flash selfie, "You TRAPPED MY SOUL!", the screen goes black |
| 2:43 | **6 · Escape**: castle chase, hiding in the barn hay, a blue portal flash |
| 3:06 | **7 · The twist**: wakes on the sofa at 87%… and the selfie with the terrified prince is still on his phone |
| 3:33 | End card |

## Files
- `engine.js`: math, easing, camera, speech bubbles, effects, portal, smartphone UI
- `characters.js`: hero, villagers, prince, guards, merchant, cow, horse, cat, chicken
- `backgrounds.js`: living room, field, village (day, dusk, night), cottage, storm, throne room, corridor, barn
- `scenes.js`: every scene, its camera moves, dialogue, and its music and sound-effect cues
- `index.html`: browser player with a timeline scrubber. Open it locally to watch or scrub the animation
- `tools/cues.js`: exports the music and sound-effect cue sheet
- `tools/audio.py`: synthesizes the music (lo-fi, medieval lute and flute, party house, chase, royal fanfare…) and all the sound effects
- `tools/render.js`: renders the frames in headless Chromium and encodes them with ffmpeg (parallel workers)
- `tools/contact.js`: makes contact sheets of chosen timestamps for review

## Rebuild
Requires Node with Playwright (and a Chromium build for it), Python 3 with numpy and scipy, and ffmpeg.
```bash
./animation/build.sh            # writes videos/what-if-smartphone-1026.mp4 (~3 min on 4 cores)
```
Fonts: Luckiest Guy and Fredoka (SIL Open Font License), bundled in `fonts/`.
