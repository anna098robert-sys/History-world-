VOICES = {"N":("am_michael",0.95),"E":("af_heart",1.02),"NO":("am_puck",0.97),"-":None}
LINES = [
 # ===== HOOK =====
 ("N","What if the internet disappeared for thirty days?","hook_title"),
 ("N","No messages. No maps. No videos. No online payments. Just... gone.","icons_off"),
 ("N","Day one. Nine forty-seven PM. Five billion people looked at their screens at the same moment. And saw the same thing.","hook_phone"),
 ("N","What happened over the next thirty days would change the world more than anyone expected.","hook_space"),
 ("-","","title"),
 # ===== DAY 1 =====
 ("N","Day one.","d1"),
 ("N","At first, nobody panicked. Everyone just assumed it was their Wi-Fi.","router"),
 ("N","Sixteen-year-old Emma restarted her router four times.","emma_panic"),
 ("E","Come on, come on... Why is it still loading?",None),
 ("N","Across the street, her neighbor Noah simply closed his laptop and opened a book. He would turn out to be the calmest person in town.","noah_window"),
 # ===== DAY 2 =====
 ("N","Day two.","d2"),
 ("N","The silence turned into panic. People climbed onto cars and rooftops, holding their phones up to the sky, as if the signal was hiding in the clouds.","street_phones"),
 ("N","Scientists have a name for what came next. Phantom vibration. You feel your phone buzz in your pocket, but it never did. That day, half the city felt it every few minutes.","phantom"),
 ("E","Noah! Do you have internet?","hall_emma"),
 ("NO","Yes. I keep it in my backpack. It's small and fluffy.","hall_noah"),
 ("E","You're impossible.","hall_two"),
 # ===== DAY 3 =====
 ("N","Day three.","d3"),
 ("N","The world discovered that the internet wasn't just for memes.","cafe_queue"),
 ("N","Card payments stopped working, because every terminal needs to talk to a bank. Suddenly, cash was king. People dug coins out of their sofas.","terminal"),
 ("N","Delivery drivers got lost. Their GPS still knew exactly where they were. But the map around them was completely blank.","gps"),
 ("E","You're a genius. Where are we?","map_wide"),
 ("NO","Technically? Planet Earth.","map_noah"),
 ("N","And here's a strange fact. Most people remember only two or three phone numbers by heart. Emma remembered zero. Not even her own.","numbers"),
 # ===== DAY 5 =====
 ("N","Day five.","d5"),
 ("N","Then something unexpected happened. People started to adapt.","square"),
 ("N","Paper notes covered every wall in the city. Lost cats. Missing friends. Someone trading a guitar for batteries.","notes_close"),
 ("N","Libraries that had been half empty for years suddenly had lines out the door.","library_full"),
 ("N","And grandparents became the most valuable people on Earth. They were the only ones who remembered how life worked before.","grandma"),
 # ===== DAY 7 =====
 ("N","Day seven.","d7"),
 ("N","The school opened a paper post office. Noah and Emma became the town's very first teenage mail carriers.","post_hq"),
 ("-","","bike"),
 ("N","In one day, they delivered forty-two letters, got chased by one very angry dog, and met more neighbors than in their entire lives.","dog"),
 ("-","","delivery"),
 # ===== DAY 10 =====
 ("N","Day ten.","d10"),
 ("N","By now, the changes could be measured. Without endless scrolling, people suddenly had hours of free time every single day.","stats"),
 ("N","Bike shops sold out. Parks were full again. Board games came back from the dead.","parks"),
 ("N","And people started noticing things they had walked past for years. Like the fact that their neighbors had names.","neighbors"),
 # ===== DAY 15 =====
 ("N","Day fifteen.","d15"),
 ("N","Doctors noticed something surprising. People were sleeping better. No screens at midnight. No blue light. No just one more video.","sleep"),
 ("N","And for the first time in years, people looked up.","roof_wide"),
 ("NO","You know, those stars were always there.","roof_noah"),
 ("E","I just never had time to look.","roof_emma"),
 # ===== DAY 20 =====
 ("N","Day twenty.","d20"),
 ("N","But not everything got better.","dark_city"),
 ("N","Hospitals went back to paper files. Flights were delayed. Businesses that only existed online simply... stopped.","dark_side"),
 ("N","Families separated by oceans couldn't hear each other's voices. A single letter took weeks.","letters_world"),
 ("N","The world was learning how much it depended on something it couldn't even see.","earth_dark"),
 # ===== DAY 25 =====
 ("N","Day twenty-five.","d25"),
 ("N","Rumors spread that the internet was coming back. And something strange happened. Not everyone was happy about it.","town_bye"),
 ("E","Is it weird that I'm going to miss this?","bye_emma"),
 ("NO","No. Just don't tell anyone I agreed.","bye_noah"),
 # ===== DAY 30 =====
 ("N","Day thirty.","d30"),
 ("N","Nine forty-seven PM. Exactly thirty days later, the internet came back.","lights_on"),
 ("N","Billions of phones lit up at once. Thirty days of messages arrived in a single second.","notif"),
 ("N","Emma looked at her screen for a long moment. Then she turned it off. Noah smiled, and did the same. For one more night, the world could wait.","phones_off"),
 # ===== BEFORE / AFTER =====
 ("N","So what really changed in thirty days?","recap_title"),
 ("N","On day one, people walked the streets with their heads down. On day thirty, they walked with their heads up.","split_street"),
 ("N","Libraries went from empty to full.","split_library"),
 ("N","Neighbors went from strangers to friends.","split_neighbors"),
 ("N","And nights went from glowing screens to starry skies.","split_night"),
 ("N","The internet connects us to the whole world. But sometimes, it disconnects us from the people right next to us.","final_sky"),
 ("N","So what would you do if the internet disappeared for thirty days? Tell us in the comments. And subscribe to Amorielle. Because every heart has a story.","outro"),
]
def subtext(s): return s
