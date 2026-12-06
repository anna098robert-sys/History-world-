# RED CAP HISTORY — Lost in the Age of Dinosaurs

A cinematic animated prehistoric adventure built in Remotion.

- 16:9, 1920×1080, 30 fps, about 2:20
- No subtitles, no on-screen text, no watermark, no logo
- Final render: `final/redcap-dino.mp4`

## Story

| # | Scene | What happens |
|---|---|---|
| 1 | Hook | Hiding in giant ferns while a T. rex looms behind him. Its snort blows his cap off, he catches it, and it roars at the camera. |
| 2 | One hour earlier | At the natural history museum he touches a real T. rex tooth (the "do not touch" sign is a red-hand pictogram). It glows and a time portal opens. |
| 3 | Arrival | Hell Creek, 66 million years ago: a river valley with a smoking volcano, an Edmontosaurus herd, and a Quetzalcoatlus gliding overhead. |
| 4 | Spike | A baby Triceratops sniffs him and eats a fern, then its huge mother arrives. |
| 5 | Raptors | The ferns rustle. Feathered dromaeosaurs chase him through the jungle and he escapes into the river on a log. |
| 6 | T. rex | Ripples in his water bottle, a roar, a chase across the plain, hiding in a hollow log, the sniff, and Spike's mother charges the T. rex. |
| 7 | Sunset | Walking with Spike on a hill at sunset. A tiny light becomes the asteroid, and the tooth opens the portal home. |
| 8 | Return | Back in the museum, a bird lands at the window ("birds are the dinosaurs that survived"), then "Next time… I'm reading the sign." |

## Accuracy notes

- **Animals:** all of them lived at the end of the Cretaceous in the same region (Hell Creek / western North America): *Tyrannosaurus*, *Triceratops*, *Edmontosaurus*, dromaeosaurs (shown feathered) and *Quetzalcoatlus*, a pterosaur rather than a dinosaur, with a wingspan of about 10–11 m.
- **Dates:** the asteroid impact at the end of the Cretaceous is dated to about 66 million years ago.
- **Bite force:** *T. rex* has the strongest estimated bite force of any known land animal.
- **Birds:** they are living dinosaurs, descendants of theropods.

## Character

The hero is the same red-cap doodle used across History World (`src/components/Character.tsx`): a round white head, dot eyes, a small mouth, thick outlines, and the red baseball cap. The only addition is a `talk` lip-sync prop. His design is never changed.

## Sound

- **Narration:** first-person, Kokoro open-weight TTS, voice `am_puck`. The hiding lines are whispered.
- **Dinosaur voices and effects:** synthesized: layered growl roars, bellows, snorts, sniffs, stomps, raptor hisses and screeches, wings, splash, portal.
- **Ambiences:** jungle, valley, river, dusk, museum.
- **Score:** original cinematic adventure music, with drums, low brass and strings for the danger and chases, a piano "wonder" theme, a music box for Spike, and a bittersweet sunset.
- **Mixing:** the music ducks under the narration. All audio is generated from scratch.

To regenerate: `tools/generate_voice.py` → `tools/build_timeline.py` → `tools/generate_audio.py` → `npm run render`.
