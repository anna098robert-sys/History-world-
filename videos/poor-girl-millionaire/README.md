# THE POOR GIRL BECAME A MILLIONAIRE! (vertical short, 45 s)

`poor-girl-became-a-millionaire.mp4` is 1080×1920 (9:16), 30 fps, H.264 + AAC.

An original cartoon story short in a cute dollhouse style. Every character, set and sound is original and generated in code. No game assets are used.

| Time | Beat |
|---|---|
| 0–3.2 s | Hook: a flash-forward of Mia rich, money rain, title slam, then "⏪ BUT 1 WEEK EARLIER…" |
| 3.2–8.6 s | Scene 1: Mia in old clothes outside a mansion, with a dramatic zoom onto her sad face |
| 8.6–16.6 s | Scene 2: school. Bella & Chloe laugh. Bella points: "You will never be one of us!" |
| 16.6–25.6 s | Scene 3: home in the rain, crying. A glowing envelope: "We've been looking for you for 16 years…" |
| 25.6–33.6 s | Scene 4: a black car screeches in. Mrs. Laurent: "You are the only heir to our family's fortune!" |
| 33.6–41.6 s | Scene 5: Mia returns in a gown, the crowd gasps. "I was never less than you." |
| 41.6–45.5 s | Ending: the girls shocked, freeze frame, "PART 2?" |

## Rebuild
```bash
python3 audio.py audio.wav              # music + SFX (numpy)
node render.js frames 30 4              # frames via Playwright Chromium
ffmpeg -framerate 30 -i frames/f_%05d.jpg -i audio.wav -c:v libx264 -crf 20 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest poor-girl-became-a-millionaire.mp4
```
Open `scene.html` in a browser to see a live preview loop.
