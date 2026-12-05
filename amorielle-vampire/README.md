# AMORIELLE — "What If Your Crush Was a Vampire?!"

*Every Heart Has a Story.*

An animated romantic mystery episode built in Remotion. It has **no subtitles**. The story is told through voices, animation, sound design and music.

- 16:9, 1920×1080, 30 fps, about 4:05
- Final render: [`final/amorielle-vampire.mp4`](final/amorielle-vampire.mp4)
- Script with scene descriptions: [`../amorielle-scripts/what-if-your-crush-was-a-vampire.md`](../amorielle-scripts/what-if-your-crush-was-a-vampire.md)

```bash
npm install
npm run render   # writes out/amorielle-vampire.mp4
```

## Scenes

| # | Scene | What happens |
|---|---|---|
| 1 | Hook | A moonlit rooftop. Emma protects Noah (glowing eyes, fangs, a pink aura) while Jake aims a silver crossbow. "The girl I'm in love with is 117 years old." Freeze frame, then a rewind. |
| 2 | Meet the crush | Nobody notices Noah. The school at dusk turns to night. In the old library the lamps flicker and Emma walks in, the pencils scatter, she catches one too fast, "I know a lot of things." Jake offers garlic gum and Emma flinches. |
| 3 | Strange clues | She isn't in the selfie. Her hands are ice-cold (frost sparkles). She stares hungrily, glowing eyes: "No. It's you." The 1926 school photo, with Mia's shadow smiling a second too late. |
| 4 | The reveal | The dark hallway with a flashlight. The clock tower: Emma sipping a blood bag ("type O negative"). "I'm a vampire, Noah." "A HUNDRED years?!" A tender moment, an almost-kiss, then the midnight bell and a burst of bats. |
| 5 | Danger and the twist | A crossbow bolt hits the wall. Jake is a vampire hunter, but he's aiming at **Mia**: red eyes, fangs. She carries Noah into the night sky, Emma chases her, Jake's silver bolt grazes Mia, Noah falls and Emma catches him. At sunrise Mia vanishes into bats. |
| 6 | Sunrise confession | Hiding in the water tower's shadow: "She's hunted one family… yours." A sepia flashback to 1926. "I fell in love again." "Every second." Jake: "My crossbow is still loaded." |
| 7 | Cliffhanger | Noah in bed at night gets a message from Mia: a photo of him taken from outside his window. "See you after sunset ♥." The curtain moves, red eyes, cut to black. |
| 8 | Outro | "Would you still date someone who's a hundred years older than you?" Then the subscribe line and the AMORIELLE logo with bats turning into hearts. |

## Characters

The cast uses the approved Amorielle designs, unchanged (Noah, Emma, Jake, Mia). Vampire features are temporary effects only: `eyeGlow`, `fangs` and `aura` props on the shared `Person` component. Jake's crossbow is a prop.

## Sound

- **Voices:** Kokoro open-weight TTS, one voice per character. Each location adds its own room echo (library, clock tower, rooftop). Mia's villain lines are pitched slightly lower and given an echo.
- **Score (gently spooky, never horror):** a music-box lullaby theme, soft strings, warm piano and low pads. The mood changes per scene: eerie hook, dreamy meeting, pizzicato mystery, clock tower turning to romance, tense danger, tender sunrise, ominous cliffhanger.
- **Ambiences:** night wind and crickets, the library wall clock, clock-tower gears, dawn birds.
- **Effects:** bats, doors, the midnight bell, crossbow, clashes, a heartbeat, frost, a phone buzz.
- **Mixing:** the music ducks smoothly under dialogue.

Regenerate everything with:

```bash
python3 tools/generate_voice.py <dir with kokoro.onnx + voices.bin>
python3 tools/build_timeline.py
python3 tools/generate_audio.py
```
