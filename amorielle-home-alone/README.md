# AMORIELLE — "What If You Were Home Alone With Your Crush?!"

*Every Heart Has a Story.*

An animated romantic comedy episode built in Remotion. It has no subtitles. Noah narrates in first person and often talks straight to the viewers.

- 16:9, 1920×1080, 30 fps, about 4:28
- Final render: `final/amorielle-home-alone.mp4`
- Script: [`../amorielle-scripts/what-if-you-were-home-alone-with-your-crush.md`](../amorielle-scripts/what-if-you-were-home-alone-with-your-crush.md)

| # | Scene | What happens |
|---|---|---|
| 1 | Hook | The kitchen fills with smoke, the alarm flashes, Noah is covered in extinguisher powder and Emma laughs on the counter. Freeze frame, then a rewind. |
| 2 | Setup | Mom's text, Noah's soul leaves his body, a panic-cleaning montage, mirror practice ("like a vampire?"), the doorbell. |
| 3 | Awkward start | Rain at the door with pizza, the dinosaur-costume photo on the fridge, the couch silence, the "Panic" cologne. |
| 4 | Cooking disaster | Spaghetti flies, the pot foams over, the toaster smokes, the alarm and extinguisher go off. Their hands touch, there's a flour fight, "kind of cute". |
| 5 | Volcano and jealousy | Her thumb covers the sender's name, the jealousy, too much vinegar, the eruption, "geology". |
| 6 | The storm | Thunder and a blackout, she grabs his arm, he builds a blanket fort with fairy lights and projected stars. |
| 7 | Truth or truth | "Factory reset", a freeze frame and the big question. |
| 8 | Twist and confession | The text was from his mom, about his surprise party. Emma planned the evening. The confession, the almost-kiss, then the power comes back, the TV blares, Mom calls and the fort collapses. |
| 9 | Happy ending | The porch under the stars, a cheek kiss, "act surprised on Saturday". |
| 10 | Outro | The comment question, the subscribe line and the AMORIELLE logo. |

## Characters and sound

- **Characters:** the approved Amorielle designs, unchanged (Noah, Emma). Mom is voice only, appearing as a tablet video call.
- **Voices:** Kokoro open-weight TTS. Noah uses `am_liam`, Emma `af_heart`, Mom `af_sarah` (filtered to sound like a tablet speaker). Each room adds a little room tone.
- **Score:** original and synthesized, changing with the mood: bouncy plucks for the chaos, a bassoon-style tune for the awkward moments, pizzicato with a sad violin for the jealousy, music box and piano in the fort, a warm piano-and-strings finale.
- **Effects:** about 40 synthesized sounds (alarm, extinguisher, doorbell, thunder, eruption, ringtone, kiss and more) plus ambiences (rain, school, kitchen, night porch). The music ducks under the dialogue.

To regenerate: `tools/generate_voice.py` → `tools/build_timeline.py` → `tools/generate_audio.py` → `npm run render`.
