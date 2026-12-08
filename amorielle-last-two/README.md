# AMORIELLE — What If You and Your Crush Were the Last Two People on Earth?

Animated 16:9 (1920×1080, 30 fps) episode, about 5:12, with no subtitles.
The final video is `final/amorielle-last-two.mp4`.

The characters are matched to the channel banner (`character-reference.jpg`):
- **Noah**: spiky orange-red hair, dark eyes, royal-blue hoodie.
- **Emma**: voluminous wavy auburn hair, hot-pink bow, pink ribbed sweater.

Both are defined as `CAST.noahRef` and `CAST.emmaRef` in `src/components/Person.tsx`.

## Scenes
1. **Hook:** an empty street at dawn, then the only other person left: him.
2. **Empty house:** warm coffee, the TV on, nobody home, no signal.
3. **Supermarket:** Noah is eating cereal on the floor of the cereal aisle.
4. **Autumn boulevard:** "We'll figure it out. Together."
5. **The city is ours:** a shopping-cart race downhill, then ice cream for lunch.
6. **Rain:** he gives her his hoodie, and they share one tiny hood.
7. **Rooftop at sunset:** "I was looking for you."
8. **The pink paper star:** her wish (shown in a flashback). Then guilt and a glitch.
9. **The twist:** his blue star. He made the same wish.
10. **Under the stars:** the Milky Way, the confessions, and the stars rising into a whiteout.
11. **The world comes back:** the alarm, busy streets, the school hallway, and he still has her star.
12. **Outro:** the question for the comments, the subscribe line, and the AMORIELLE logo.

## Pipeline
```
python3 tools/generate_voice.py    # Kokoro TTS voices + lip-sync envelopes
python3 tools/build_timeline.py    # timeline.json (scenes, lines, SFX)
python3 tools/generate_audio.py    # synthesized ambiences, SFX and original score
npx remotion render src/index.ts Amorielle out/amorielle-last-two.mp4
ffmpeg -i out/amorielle-last-two.mp4 -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 192k -movflags +faststart final/amorielle-last-two.mp4
```

- **Voices:** AI voices (Kokoro). You can replace any line by dropping a new `public/audio/vo_<id>.wav` file in its place and re-running the timeline and render.
- **Music and effects:** synthesized from scratch with numpy. There are no samples and no existing music.
