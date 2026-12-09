# Each entry: (speaker, text, shot)  shot=None -> continue previous shot
# speakers: N = Emma narration (voice-over), E = Emma on screen, NO = Noah, NT = Noah inner thought,
# H = Mr. Harlan, J = Jake, V = Dr. Voss
VOICES = {"N":("af_heart",1.0),"E":("af_heart",1.02),"NO":("am_puck",0.98),"NT":("am_puck",1.12),
          "H":("bm_george",0.95),"J":("am_echo",1.05),"V":("am_onyx",0.92)}
LINES = [
 # S1 cold open
 ("N","Everyone at Maple Ridge High thinks Noah Carter is the boy who sleeps through class and fails every math test.","open_night"),
 ("N","They're wrong.",None),
 ("N","His IQ is three hundred. Higher than Einstein. Higher than Newton. Higher than anyone in recorded history.","open_window"),
 ("N","And I'm the only person in the world who knows his secret.","open_emma"),
 ("-", "", "title"),
 # S2 classroom
 ("N","It started on a Tuesday. Pop quiz. Calculus. My worst nightmare.","class_wide"),
 ("H","Pencils down in twenty minutes. And Mister Carter, try to stay awake this time.","class_teacher"),
 ("J","Don't worry, sir. Noah's brain is in airplane mode.","class_jake"),
 ("N","Noah just shrugged. He always did. But I sat right behind him, and that day, I saw something impossible.","class_behind"),
 ("N","He finished the whole test in forty seconds. Every answer perfect. Even the bonus question nobody had solved in three years.","class_paper"),
 ("N","And then, he erased it. All of it. And slowly, carefully, he wrote the wrong answers.","class_erase"),
 ("E","Why would anyone fail on purpose?","class_emma_close"),
 ("H","Carter. Fifty two percent. Again.","class_teacher2"),
 ("NO","Sorry, sir. Numbers just aren't my thing.","class_noah_close"),
 # S3 library
 ("N","I couldn't stop thinking about it. So after school, I followed him to the old library. He left in a hurry, and forgot something on the table.","lib_wide"),
 ("N","A notebook. But the writing was backwards.","lib_book"),
 ("N","Then I remembered history class. Leonardo da Vinci filled thousands of pages with mirror writing, so his ideas would be harder to steal.","hist_davinci"),
 ("N","So I held it up to my phone camera, and flipped the image.","lib_phone"),
 ("N","Equations. Blueprints. Star maps. And a design for the old clock tower, which hasn't worked since nineteen sixty two.","lib_blueprint"),
 ("NO","You weren't supposed to see that.","lib_two"),
 ("E","Noah! I wasn't snooping. Okay. I was snooping a little.",None),
 ("NO","Most people can't read mirror script.",None),
 ("E","Most people don't fail tests on purpose.",None),
 ("NO","When I was seven, they tested me. The number was so high, the doctors thought the machine was broken.","flashback"),
 ("NO","People started calling. Universities. Companies. Strangers in black cars. So my mom and I moved. New town. New school. And I became average.",None),
 ("E","So the sleeping in class. The bad grades.","lib_two_close"),
 ("NO","Camouflage. Please, Emma. If anyone finds out, everything changes.",None),
 ("E","Then nobody will find out. I promise.",None),
 ("N","We sealed it with a pinky promise. The most important promise of my life.","pinky"),
 # S4 montage
 ("N","After that, everything changed. Not for the world. Just for me.","lunch"),
 ("N","At lunch, he taught me history like it was magic.",None),
 ("NO","Archimedes once had to prove a king's crown was pure gold, without damaging it. He figured it out in his bathtub, when the water rose. Supposedly, he ran through the streets shouting, Eureka!","hist_archimedes"),
 ("E","Please tell me he put clothes on first.","lunch_laugh"),
 ("NO","History is unclear.",None),
 ("N","He told me Nikola Tesla could picture entire machines in his head before building them.","hist_tesla"),
 ("N","And that Ada Lovelace wrote the first computer program in eighteen forty three, a hundred years before computers existed.","hist_ada"),
 ("N","And on the rooftop at night, he calculated exactly how many cherry petals would fall before morning.","roof_count"),
 ("NO","Forty one thousand, two hundred and six. Give or take a breeze.",None),
 ("N","I didn't care about the petals. I cared about the way his eyes lit up when he explained them.","roof_emma_look"),
 ("N","That's when I realized I was in serious trouble. I had a crush on the smartest boy alive, and he thought we were just friends.",None),
 # S5 Voss
 ("N","Then, one week before the spring festival, a black car pulled up in front of the school.","car"),
 ("V","Good afternoon. Doctor Adrian Voss, Halbrook Institute. Six months ago, someone anonymously solved a math problem that had stumped the world for a century. We traced the signal to this building.","voss_talk"),
 ("V","You look like a clever girl. Do you know who it might be? There's a full scholarship for anyone who helps us find him.","voss_card"),
 ("N","A full scholarship. My parents worked two jobs. That card could change my whole future.","emma_think"),
 ("E","Sorry. The smartest person I know is me.","voss_talk2"),
 ("V","Keep the card. People change their minds.",None),
 ("N","I tore it in half the moment he left. Some secrets are worth more than any scholarship.","tear"),
 # S6 festival
 ("N","The night of the festival, the whole town gathered under the old clock tower. And Noah had a surprise.","fest_wide"),
 ("NO","Midnight. Just watch.","fest_two"),
 ("N","At exactly midnight, the clock that had been dead for sixty years began to tick. He had fixed it. Secretly. Gear by gear.","fest_clock"),
 ("N","But then, I heard a sound. A crack. One of the giant iron hands had come loose.","fest_crack"),
 ("N","And I was standing right beneath it.","fest_below"),
 ("NT","Mass, two hundred kilos. Height, eighteen meters. Impact in one point nine seconds.","noah_calc"),
 ("NO","Emma! Two steps left! Now!","noah_shout"),
 ("N","I didn't think. I trusted him. Two steps left.","fest_fall"),
 ("N","The hand hit the ground exactly where I'd been standing. To the centimeter.","fest_after"),
 ("E","You calculated that?","fest_two_after"),
 ("NO","In my head. And everyone saw it.",None),
 ("N","And everyone did. Including a man in a black coat, standing at the back of the crowd.","fest_voss"),
 # S7 resolution
 ("V","Remarkable reflexes, Mister Carter. Or should I say, remarkable mathematics.","res_three"),
 ("E","He's just lucky! He fails calculus every single week. I have proof.",None),
 ("NO","Emma. It's okay.",None),
 ("NO","Doctor Voss, I'm done hiding. But I'm also done being chased. If I ever share what I know, it'll be my choice. My way. Not yours.","res_noah"),
 ("V","Fair enough. The door is always open, Mister Carter.","res_three"),
 ("N","And just like that, he walked away. The secret was out. But somehow, Noah looked lighter than ever.","res_leave"),
 # S8 confession
 ("N","Later, on the rooftop, the petals were falling again.","conf_wide"),
 ("NO","You know, I've calculated almost everything. Orbits. Probabilities. The exact second that clock hand would fall.","conf_two"),
 ("E","Show off.",None),
 ("NO","But there's one variable I could never solve.","conf_noah"),
 ("E","What?","conf_emma"),
 ("NO","You. Whether you'd ever like me back. I ran the numbers a thousand times. They never made sense.","conf_noah"),
 ("E","Noah. For a genius, you're really slow.","conf_emma"),
 ("E","The answer was one hundred percent. It always was.",None),
 ("N","And for the first time since I met him, the smartest boy in the world had absolutely nothing to say. He just smiled, and held my hand.","conf_hand"),
 ("N","Forty one thousand, two hundred and seven petals fell that night. He counted. I didn't. I was too busy being happy.","conf_sky"),
 # S9 epilogue
 ("N","Oh, and Noah still fails his math tests. On purpose. But now, in the corner of every page, he draws a tiny heart. Just for me.","epi_paper"),
 ("H","Carter. Fifty two percent. And is that a heart?","epi_teacher"),
 ("NO","Numbers just aren't my thing, sir.","epi_noah"),
 # outro
 ("N","So tell me in the comments. Would you keep his secret, or tell the whole world?","outro_q"),
 ("N","Subscribe to Amorielle. Because every heart has a story.","outro_logo"),
]
# subtitle display overrides (numbers etc.)
SUB = {
 "Fifty two percent":"52%", "fifty two percent":"52%",
 "nineteen sixty two":"1962","eighteen forty three":"1843",
 "Forty one thousand, two hundred and six":"41,206","Forty one thousand, two hundred and seven":"41,207",
 "three hundred":"300","two hundred kilos":"200 kg","eighteen meters":"18 meters","one point nine seconds":"1.9 seconds",
 "Mister":"Mr.","Doctor":"Dr.","one hundred percent":"100%","forty seconds":"40 seconds",
}
def subtext(t):
    for k,v in SUB.items(): t=t.replace(k,v)
    return t
