VOICES = {"N":("bf_isabella",0.93),"E":("af_heart",1.02),"NO":("am_puck",0.97),"-":None}
LINES = [
 # ===== COLD OPEN =====
 ("N","Dating a boy with an IQ of three hundred sounds perfect.","open_room"),
 ("N","Until the night Emma found his secret notebook.","open_notebook"),
 ("N","On the very first page was a photo of her. And under it, in Noah's perfect handwriting, two words. Experiment one.","open_page"),
 ("E","Was I just... an experiment to you?","open_emma"),
 ("N","What if you were dating a boy with an IQ of three hundred?","title"),
 # ===== HOW IT STARTED =====
 ("N","Three months earlier, Noah Carter asked Emma out. Well. Technically, he gave her a forty-slide presentation.","ask_wide"),
 ("NO","Based on our shared interests, how often we talk, and how often you laugh at my jokes, the probability that you'll say yes is ninety-four point seven percent.","ask_noah"),
 ("E","And the other five percent?","ask_emma"),
 ("NO","That's the part that's been keeping me up at night.","ask_noah2"),
 ("E","Yes, Noah. The answer is yes.","ask_yes"),
 # ===== DATING A GENIUS =====
 ("N","Dating a genius was... different.","date_hill"),
 ("N","On their first date, he calculated the exact second the sunset would be perfect.","date_hill2"),
 ("NO","Three. Two. One. Now.","date_sun"),
 ("N","He knew her coffee order before she did. He fixed the café's broken espresso machine with a paperclip.","date_cafe"),
 ("N","He finished her math homework so fast, she was still opening her book.","date_homework"),
 ("E","Noah! I wanted to at least try!",None),
 ("NO","Sorry. Old habit.",None),
 ("N","He even predicted the rain. To the second.","date_rain"),
 # ===== DOUBT =====
 ("N","But sometimes, Emma felt very small next to him. He talked about black holes and quantum physics. She talked about her favorite songs.","doubt_wide"),
 ("E","Do you ever get bored of me?","doubt_emma"),
 ("NO","Bored? Emma, you're the only thing in my life I can't predict.","doubt_noah"),
 # ===== THE CHANGE =====
 ("N","Then, Noah started to change.","change_night"),
 ("N","He stopped sleeping. He canceled two dates. He covered his walls with diagrams that even his teachers couldn't understand.","change_walls"),
 ("N","And sometimes he looked at Emma like she was a problem he couldn't solve.","change_hall"),
 ("E","Noah, is everything okay?",None),
 ("NO","Everything's fine. I just need a little more time.","change_noah"),
 ("N","Noah Carter had never needed more time. For anything.","change_emma"),
 # ===== THE DISCOVERY =====
 ("N","One night, Emma came over to surprise him. Noah was asleep at his desk. And under his arm was the notebook.","disc_door"),
 ("N","Page after page of graphs. Her smile. Her laugh. The way she talked with her hands. All measured. All calculated.","disc_pages"),
 ("N","Experiment one. Subject: Emma.","disc_close"),
 ("NO","Emma? Wait. That's not what it looks like.","disc_wake"),
 ("E","You've been studying me. Like a science project.","disc_emma"),
 ("N","She ran out into the rain before he could say another word.","disc_run"),
 ("N","And for the first time in his life, the smartest boy in the world had no idea what to do.","noah_alone"),
 # ===== THE TRUTH =====
 ("N","The next evening, Emma sat alone on the rooftop. Then she heard footsteps.","roof_emma"),
 ("NO","Please. Just read the last page.","roof_noah"),
 ("N","On the last page was a single equation. Written, crossed out, and rewritten hundreds of times.","last_page"),
 ("NO","I can solve anything, Emma. Physics. Chemistry. Problems nobody has solved in a hundred years.","truth_noah"),
 ("NO","But I couldn't solve why my heart beats faster every time you walk into a room.","truth_noah2"),
 ("NO","So I tried to measure it. Because I've never felt anything like this before, and it scared me.","truth_close"),
 ("NO","Experiment one was never about you. It was about me. Trying to prove that what I feel is real.","truth_close2"),
 ("N","At the bottom of the page, under all those crossed-out answers, was his final result.","truth_result"),
 ("NO","No equation can explain you. So I'm done calculating.",None),
 ("E","You know you could have just said I love you, right?","truth_emma"),
 ("NO","That would have been... statistically more efficient.","truth_laugh"),
 # ===== THE TWIST =====
 ("N","Emma laughed. Then she reached into her bag, and pulled out a notebook of her own.","twist_bag"),
 ("E","You're not the only one who's been keeping notes, Noah Carter.",None),
 ("N","Inside were drawings. Hundreds of them. Noah thinking. Noah laughing. Noah asleep in the library, with ink on his face.","twist_pages"),
 ("E","I didn't need math. I just paid attention.","twist_emma"),
 ("NO","Your methodology is... surprisingly accurate.","twist_noah"),
 ("N","And that night, the boy with an IQ of three hundred finally learned the one thing no equation could ever teach him.","final_hug"),
 ("N","Some things you don't solve. You just feel them.","final_wide"),
 ("N","Would you date a genius? Tell us in the comments. And subscribe to Amorielle, because every heart has a story.","outro"),
]
SUB={"three hundred":"300","ninety-four point seven percent":"94.7%"}
def subtext(t):
    for k,v in SUB.items(): t=t.replace(k,v)
    return t
