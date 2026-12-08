# AMORIELLE — What If You and Your Crush Found a Secret Room at School?

Animated 16:9 (1920×1080, 30 fps) mystery episode, about 4:08, with no subtitles.
The final video is `final/amorielle-secret-room.mp4`.

The characters are matched to the channel banner (`character-reference.jpg`):
- **Noah**: messy orange-red hair, dark eyes, blue hoodie.
- **Emma**: long dark auburn wavy hair, pink bow, bright pink sweater.

They use `CAST.noahRef` and `CAST.emmaRef` in `src/components/Person.tsx`.

## The 18 scenes
1. **Hook:** a dark hallway at night. They run toward the camera while a classroom door opens by itself behind them.
2. **After school:** a sunset classroom and the history project. Noah is bored; Emma is (not) focused.
3. **The hidden handle:** they move the bookshelf and find an old wooden door in the wall.
4. **Opening the door:** "I'm a lot of bit scared."
5. **The secret room:** dusty desks, broken clocks stuck at 11:55, hundreds of old photos, one flickering bulb.
6. **The future photograph:** a photo of the two of them in this room, dated 2046.
7. **The door slams:** red emergency light and falling dust.
8. **The computer warning:** "DO NOT OPEN THE THIRD DRAWER".
9. **The three drawers:** Noah reaches for drawer III, Emma stops him, and he opens drawer I.
10. **The recorder:** it plays Emma's own voice: "You have until midnight."
11. **The countdown:** the clock starts ticking at 11:55.
12. **The changing room:** the photos vanish, the walls stretch and the door disappears.
13. **The list of names:** past students, with NOAH and EMMA at the bottom.
14. **The silhouette:** a tall faceless figure in the dark. Noah takes Emma's hand.
15. **Escape:** at 11:59 the door bursts open into daylight, and they run out holding hands.
16. **Monday morning:** "I wasn't just scared." Then something is waiting in Noah's locker.
17. **The final twist:** a photo of them in the room, with a silhouette standing behind them.
18. **Final screen:** the door at the end of the hallway stands slightly open. Then the comment question, the subscribe line and the AMORIELLE logo.

## Pipeline
```
python3 tools/generate_voice.py <kokoro dir>   # AI voices (Kokoro) + lip-sync
python3 tools/build_timeline.py                # one clock for scenes, lines, SFX
python3 tools/generate_audio.py                # synthesized ambiences, SFX and original score
npx remotion render src/index.ts Amorielle out/amorielle-secret-room.mp4
```

- **Music:** suspenseful but gentle (music box, low pulse), with a warm piano for the ending. Everything is synthesized from scratch.
- **Voices:** AI voices. You can replace any line by swapping `public/audio/vo_<id>.wav` and re-running the timeline and render.
