# AMORIELLE — "What If Your Crush Asked You to Pretend to Be Her Boyfriend?!"

*Every Heart Has a Story.*

A complete animated romantic-comedy episode built in Remotion.

- 16:9 landscape, 1920×1080, 30 fps, **3:48**
- Final render: [`final/amorielle-fake-boyfriend.mp4`](final/amorielle-fake-boyfriend.mp4)
- Character reference sheet: the `CastSheet` composition

```bash
npm install
npm run render                                  # writes out/amorielle-fake-boyfriend.mp4
npx remotion still src/index.ts CastSheet cast.png --frame=10
npm run studio                                  # scrub the episode in the browser
```

## Story (11 scenes)

| # | Scene | Location | What happens |
|---|---|---|---|
| 1 | The Crazy Offer | Coffee shop | Emma slams a wedding invitation and money on Noah's table: "I need you to be my boyfriend." Coffee nearly spills, crash zoom, then a freeze frame and "Let me rewind." |
| 2 | The Girl Who Never Noticed Me | School hallway | Noah, "professional background character". Emma's slow-motion entrance with Mia. Jake catches Noah staring ("very romantic lockers"). Mia almost spills Emma's secret. |
| 3 | The Unexpected Request | Café exterior / sidewalk | The fake-boyfriend plan: her cousin's wedding, her ex Daniel. Close-ups of the invitation and the money. "Why me?" "Because you're the only one I trust." |
| 4 | The Training Day | Mall, clothing store, bakery | Try-on montage (NOPE / NOPE!! / WOW in the suit), Emma fixes his hair, a sepia daydream of the "runaway shopping cart" love story, chocolate wiped off his cheek. Mia sees them through the window and texts Jake: "I knew it!" |
| 5 | The Wedding Night | Lakeview Hotel reception | Chandeliers, string lights, a string trio, dancing guests, waiters, a flower arch and the lake at night. Emma descends the staircase in her pink dress in slow motion. "You're my boyfriend, not a statue." |
| 6 | The Ex Returns | Reception hall | The doors swing open on Daniel and Olivia, and the guests turn. Emma takes Noah's hand. Daniel: "Lost and found?" Noah: "Runaway shopping cart. Long story." |
| 7 | The Secret Message | Drinks table | Olivia slips Noah a note and vanishes: *"She didn't choose you by accident. Ask her why."* Mia: "Did you tell him yet?" Emma: "I'm scared." |
| 8 | The Truth | Balcony over the lake | The sincere confession, with a sepia flashback to September: Emma dropped her books, everyone walked past, and Noah stopped and smiled. "The boyfriend part was fake. The rest… wasn't." |
| 9 | The Interruption | Balcony | Daniel bursts in ("he's just a placeholder"). Emma: "He's the first person who actually listened to me. Goodbye." Then Noah: "Do I still get paid?" |
| 10 | The Real Date | Lakeside promenade at midnight | Streetlights, the moon on the water. "The fake date is over… so how about a real one?" Fireworks over the lake. |
| 11 | The Final Twist | Bedrooms, next morning | Mia sends a screenshot of Emma's message from two months ago: *"Do you think Noah would ever go on a date with me?"* Noah falls out of bed. Emma smiles at her phone. A heart transition leads to the AMORIELLE logo. |

## How it is built

- **`src/script.json`**: the whole episode's dialogue: speaker, line, pauses, sound cues. In the text, `*word*` marks pink highlights and `_word_` marks yellow ones.
- **`tools/generate_voice.py`**: voices every line with Kokoro, an open-weight TTS model (Apache-2.0). It also writes `lipsync.json`, the mouth openness per frame from each line's loudness, so characters lip-sync to their own voice. To regenerate, run `python3 tools/generate_voice.py <dir with kokoro.onnx + voices.bin>`.

  | Character | Voice |
  |---|---|
  | Noah | `am_liam` |
  | Emma | `af_heart` |
  | Jake | `am_puck` |
  | Mia | `af_bella` |
  | Daniel | `bm_george` |
  | Olivia | `af_nicole` |
- **`tools/build_timeline.py`**: turns the script and voice durations into `timeline.json`. That file is the single clock every scene, subtitle, lip movement, sound effect and music cue shares.
- **`tools/generate_audio.py`**: synthesizes every ambience, sound effect and the score from scratch, with no samples or existing music.
  - **Ambiences:** café, school, city, mall, party, night lake, morning birds.
  - **Effects:** whoosh, pop, heartbeat, record scratch, cartoon surprise, notification, footsteps, doors, sparkles, fireworks.
  - **Score, by mood:** playful plucks for comedy, curious pizzicato, a wedding waltz, dramatic strings and timpani for jealousy, a mysterious celesta, soft romantic piano for the confession, and warm piano and strings for the ending. The music ducks under dialogue.
- **`src/components/Person.tsx`**: the character system. Every character is drawn by one component from a fixed `Look`, so faces, hair, proportions and outfit colours never drift. It supports:
  - **Expressions (14):** neutral, smile, happy, laugh, shocked, nervous, blush, sad, angry, smug, determined, love, curious, teary.
  - **Motion:** automatic blinking and breathing, a 3/4 head turn, walk cycles, arm poses, hair sway.
  - **Extras:** blush, sweat drops, tears and props.
- **`src/components/Env.tsx`**: all eleven locations, with background characters and ambient motion such as passing cars, swaying plants, flickering lights, shimmering water and fireworks.
- **`src/scenes/`**: the eleven scenes. Shots switch on dialogue lines: wide establishing shots, over-the-shoulder two-shots, close-ups and reaction shots, plus fast zooms, camera shakes, freeze frames, slow motion and sepia flashbacks.

## Characters (fixed designs)

| Character | Design |
|---|---|
| **Noah** | Messy orange-red hair, blue eyes, rosy cheeks, royal-blue oversized hoodie, dark trousers, white sneakers. A dark suit with a pink tie for the wedding. |
| **Emma** | Long auburn-red hair, big pink bow, pink eyes, bright pink hoodie. An elegant pink gown for the wedding. |
| **Jake** | Short dark-brown hair, thick expressive eyebrows, green jacket over a white tee. |
| **Mia** | Purple ponytail with blunt bangs, purple eyes, lavender blazer and skirt. |
| **Daniel** | Tall, styled black hair, sharp eyebrows, expensive black suit with a burgundy tie. |
| **Olivia** | Blonde hair with a side part and a light-blue clip, blue eyes, an elegant soft-gold gown. |

Outfits change only where the story calls for it: the try-on montage, and the wedding night from scene 5 to scene 10.
