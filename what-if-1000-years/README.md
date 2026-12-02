# What If You Travelled 1000 Years Into the Past?

An English-language animated YouTube video: 5:46, 1920×1080, 24 fps, with a narrated voiceover, burned-in English subtitles, music and sound effects.

| File | |
|---|---|
| [`../videos/what-if-1000-years-into-the-past.mp4`](../videos/what-if-1000-years-into-the-past.mp4) | the finished video |
| [`../videos/what-if-1000-years-into-the-past.en.srt`](../videos/what-if-1000-years-into-the-past.en.srt) | English captions to upload to YouTube (also burned into the video) |
| [`../videos/what-if-1000-years-thumbnail.jpg`](../videos/what-if-1000-years-thumbnail.jpg) | 1280×720 thumbnail |

## Main character
The hero is drawn to match the channel's reference artwork in every shot: round matte-black head, swept black hair
with pointed bangs and side tufts, thick eyebrows, glowing white determined eyes, a red hoodie with the hood bunched
around the neck and a white "?", and a red-to-blue rim glow. He has no mouth; his eyes and eyebrows carry the acting.
(`drawHero()` in `../animation/characters.js`)

## Story (narration in `script.json`)
1. **Hook**: close your eyes, open them in 1026. No signal, no electricity, no coffee.
2. **The world in 1026**: King Cnut rules England and Denmark; villages of wood, mud and straw; London has about 20,000 people; China's first government paper money (1024); Ibn Sina's *Canon of Medicine* (c. 1025).
3. **Language**: the farmer answers in Old English ("Hwæt! Hwā eart þū?").
4. **Food**: no potatoes, tomatoes, corn or chocolate (Americas, after 1492); bread, porridge, pottage; honey instead of sugar.
5. **Health**: no plumbing, animals indoors, germs unknown, bloodletting, no antibiotics; life expectancy explained correctly (about 30 at birth, 50–60+ for adults who survived childhood).
6. **Being a stranger**: no lord and no family means no rights; telling time by the sun and church bells.
7. **Your knowledge**: hygiene, heliocentrism, why you couldn't build a light bulb; reading, writing and Arabic numerals as your real superpower.
8. **Daily life**: sunrise-to-sunset farming, slavery still exists in England, feast days, dark nights.
9. **Verdict**: a thousand years of inventions, from the printing press to the smartphone.
10. **Twist and call to action**: back home… with medieval mud on your shoes.

## How it's made
- **Voice:** [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) neural TTS (Apache-2.0). The narrator is `bm_fable` (British) at 0.92× speed; the Old English farmer is `bm_george`. `tools/tts.py` generates every line, measures its length and writes `timing.js` and `subtitles.srt`, so the animation and subtitles follow the real voiceover.
- **Animation:** canvas drawing code (`props.js`, `scenes.js`, plus the shared `../animation/*.js`). Every shot is timed to its narration line.
- **Sound:** `tools/mix.py` synthesizes the music and sound effects, ducks the music under the voice (the voice sits about 12 dB above it) and normalizes the loudness.
- **Render:** headless Chromium and ffmpeg (`../animation/tools/render.js`).

Rebuild everything with `./build.sh` (needs Node with Playwright, Python 3 with numpy, scipy, soundfile and kokoro-onnx, and ffmpeg; downloads the voice model of about 350 MB).
Open `index.html` in a browser to scrub through the animation (no audio).
