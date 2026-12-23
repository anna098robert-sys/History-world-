VOICES = {"N":("am_michael",0.95),"ND":("am_michael",0.84),"NF":("am_michael",1.06),"E":("af_heart",1.02),"NO":("am_puck",0.97),"J":("am_liam",1.02),"-":None}
LINES = [
 # ===== HOOK =====
 ("N","Every Friday, at exactly seven forty-two AM, someone opened Emma's locker.","hook_locker"),
 ("ND","Not to take something. To leave something.","hook_note"),
 ("NF","Fifty-one Fridays in a row! And she still had no idea who it was.","hook_pile"),
 ("ND","But what if the person leaving them... was the one boy she was secretly in love with?","hook_shadow"),
 ("-","","title"),
 # ===== NOTES =====
 ("N","It started last September. A tiny folded note, with a little paper star drawn in the corner.","note1"),
 ("E","You laugh like the whole room is in on the joke. Please never stop.","note_read"),
 ("N","Every week, a new one. Never signed. Always a star.","notes_wall"),
 ("NF","And they knew things! Things nobody should know!",None),
 ("N","The day it rained, an umbrella was waiting for her by the school door.","umbrella"),
 ("N","The day she lost her grandmother's bracelet, it came back the next morning... wrapped in a note.","bracelet"),
 # ===== THE CRUSH =====
 ("N","Emma had a list of suspects. But only one name made her heart race.","suspects"),
 ("ND","Noah.","noah_intro"),
 ("N","The quiet boy with the messy orange hair. Two seats behind her in chemistry.","noah_class"),
 ("N","There was just one problem.",None),
 ("NF","Noah could barely look at her! Every time she said hi, he turned red, mumbled something... and walked straight into a door.","noah_bonk"),
 ("E","Okay. He definitely hates me.","emma_sigh"),
 ("N","So she crossed his name out. It had to be someone else. Probably Jake. Jake winked at everyone.","cross_out"),
 # ===== THE TRAP =====
 ("N","On the fifty-first Friday, Emma decided she was done guessing.","emma_decide"),
 ("N","She compared the handwriting to every test paper in the class pile.","handwriting"),
 ("ND","No match. Whoever it was... was hiding it.",None),
 ("N","So she set a trap. On Thursday night, she slipped a note of her own into the locker. It said: I know it's you. Meet me on the roof at four.","trap_note"),
 ("NF","Friday morning. Seven forty-one. Emma hid behind the corner, heart pounding!","hide"),
 ("ND","Footsteps. A hand reached for her locker...","hand"),
 ("NF","It was Jake!","jake_reveal"),
 ("N","But Jake didn't leave a note. He read hers... went pale... and ran. Straight to the chemistry lab.","jake_run"),
 # ===== THE TRUTH =====
 ("J","Dude. She knows. She wants to meet you on the roof.","lab_jake"),
 ("NO","What? No, no, no. She can't know. I can't even say hi to her without walking into a door!","lab_noah"),
 ("ND","Emma froze outside the door.","emma_froze"),
 ("N","The notes. The umbrella. The bracelet. It was never Jake. Jake was just the delivery boy.",None),
 ("ND","Noah never hated her. He was just too nervous to breathe around her.","flash_noah"),
 # ===== THE ROOF =====
 ("N","Four PM. The roof.","roof_wait"),
 ("N","Three minutes. Five. Ten.",None),
 ("ND","He wasn't coming.","roof_sad"),
 ("NF","Then the door burst open!","roof_door"),
 ("NO","Sorry! I walked into... the door. Again.","roof_noah"),
 ("E","Noah. Was it you? All of them?","roof_emma"),
 ("NO","Every single one. I wrote the fifty-second last night... but I was too scared to put it in.","roof_note"),
 ("N","Emma unfolded it. Just four words.","note52"),
 ("ND","I like you. Always.",None),
 ("E","You know... you could have just said it.","roof_emma2"),
 ("NO","I know. So I'm saying it now. I like you, Emma.","roof_noah2"),
 ("ND","And for the first time in fifty-two weeks... Noah didn't look away.","roof_end"),
 # ===== OUTRO =====
 ("N","So. What about you? Has someone been leaving you clues... and you just haven't noticed yet? Tell us in the comments. And subscribe to Amorielle. Because every heart has a story.","outro"),
]
def subtext(s): return s
