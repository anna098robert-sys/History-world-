# WHAT IF… You Met the Love of Your Life Twice?
### Episode: *The Girl With the Broken Umbrella*

A romantic animated short for the **WHAT IF** channel: 5:38, 1920×1080, 24 fps, in English, with voiced dialogue, synchronized English subtitles (burned in, colour-coded by speaker), a romantic score and sound effects.

| File | |
|---|---|
| [`../videos/what-if-love-story-the-broken-umbrella.mp4`](../videos/what-if-love-story-the-broken-umbrella.mp4) | the video |
| [`../videos/what-if-love-story-the-broken-umbrella.en.srt`](../videos/what-if-love-story-the-broken-umbrella.en.srt) | English captions for YouTube |
| [`../videos/what-if-love-story-thumbnail.jpg`](../videos/what-if-love-story-thumbnail.jpg) | 1280×720 thumbnail |
| [`../scripts/what-if-love-story-the-napkin.md`](../scripts/what-if-love-story-the-napkin.md) | full script and production package |

**Cast and voices (Kokoro TTS, Apache-2.0):**

| Character | Voice | Subtitle colour |
|---|---|---|
| Theo (narration and dialogue) | `bm_fable` | white; narration in italics |
| June | `af_heart` | gold |
| Max | `am_michael` | blue |
| Officiant | `bm_george` | — |

**Characters** are drawn with `drawHero()` costume styles (`props.js`: `JUNE`, `JUNE_BRIDE`, `MAX`, `MAX_SUIT`, `OFFICIANT`), so the whole cast shares one art style.
Theo keeps his red hoodie and white "?" in every scene; at the wedding he wears a blazer over it.

**Rebuild:** `./build.sh` (needs Node with Playwright, Python 3 with numpy, scipy, soundfile and kokoro-onnx, and ffmpeg). Open `index.html` in a browser to scrub through the animation.
