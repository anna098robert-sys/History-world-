# AMORIELLE — What If Your Crush Could Read Your Mind?!

*AMORIELLE — Every Heart Has a Story.*

A romantic comedy cartoon: 4:06, 1920×1080, 24 fps, in English, with voiced thoughts and dialogue, synchronized English subtitles (burned in, colour-coded by speaker), music and sound effects.

| File | |
|---|---|
| [`../videos/amorielle-crush-reads-my-mind.mp4`](../videos/amorielle-crush-reads-my-mind.mp4) | the video |
| [`../videos/amorielle-crush-reads-my-mind.en.srt`](../videos/amorielle-crush-reads-my-mind.en.srt) | English captions for YouTube |
| [`../videos/amorielle-crush-reads-my-mind-thumbnail.jpg`](../videos/amorielle-crush-reads-my-mind-thumbnail.jpg) | 1280×720 thumbnail |

## Characters
The same boy and Emma as in *My Crush Likes Me Back* (`../what-if-crush/kids.js`), now drawn in an anime-inspired style: large glossy eyes with gradient irises, soft face shape, glossy hair highlights and rosy cheeks.
For this story (`mind.js`), Emma has **pink eyes** and a **larger pink bow**, and the boy always has **rosy cheeks**.

## How the mind-reading is shown
His thoughts appear in thought bubbles (toothpaste, strawberries, a purple elephant in sunglasses eating pizza, the date fantasies). Pink "signal" waves fly from the bubble to Emma whenever she hears a thought.

## Scenes
1. **The strange morning:** the hallway, the "toothpaste" thought.
2. **The first clue:** the strawberry shampoo.
3. **The mystery:** the nose test, then the purple elephants.
4. **Total embarrassment:** the cafeteria fantasies, "popcorn sounds nice".
5. **The question:** at the school gates at sunset.
6. **The big confession:** she can only hear him, because she likes him.
7. **The final surprise:** "Boyfriend!"

Then the AMORIELLE end card.

**Voices:** Kokoro TTS, `am_puck` for the boy (thoughts and dialogue) and `af_bella` for Emma. Rebuild with `./build.sh`.

## Professional edit (`../videos/amorielle-crush-reads-my-mind-edited.mp4`)
`editor.js` is an editing layer on top of the unchanged 2D art. Each scene is drawn offscreen, then:
- **Hook in the first 3 seconds:** a flash-forward ("I can hear your thoughts." / "…All of them?") with a freeze-frame and record scratch, then a fast title.
- **Camera:** hard-cut punch-ins on the speaker, quick comedic zooms with an impact sound, shakes on shocked reactions, slow pushes on romantic lines, constant gentle drift (no static shots), and whip-pan transitions with a whoosh.
- **Freeze-frames** on the four big reveals, with speed lines, a frame border, a record scratch and reaction text.
- **Animated subtitles** word by word in sync with the voice. Funny words are yellow, romantic words pink, exclamations shake, and thoughts are marked with 💭.
- **Reactions used sparingly:** HOW?!, SUS 🤨, 🐘🍕😎, 😳, BUSTED 💗, heart bursts and soft flashes.
- **Sound:** music drops out before the reveals; whooshes, pops, impacts, heartbeats and record scratches are added from the edit list; the voice sits about 16 dB above the music.
- **Finish:** per-scene colour grade and vignette, and a closing question for viewers before the AMORIELLE end card.
