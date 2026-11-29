"""Narration for Red Cap History: 'I Accidentally Witnessed the Destruction of Pompeii!' (shot_id, text, pause_after_s)"""
SHOTS = [
    # 1 — the shocking hook
    ("hook", "Mount Vesuvius is exploding right in front of me. A column of ash is shooting miles into the sky. "
             "The ground is shaking. The sun is disappearing. And I'm standing in the middle of an ancient Roman city "
             "that has no idea it's about to vanish. How did I end up here? Well... it's kind of a long story.", 0.4),
    # 2 — welcome to Pompeii
    ("arrive", "Let me rewind. Yesterday, I fixed my old time machine. Or at least, I thought I fixed it. "
               "I set the dial to somewhere sunny and relaxing, pressed the big red button, and... whoosh.", 0.5),
    ("welcome", "I landed in a busy street full of people in tunics and sandals. Shops, carts, painted walls. "
                "This was Pompeii, a Roman town near the Bay of Naples, in the year 79 AD.", 0.4),
    ("city", "And honestly? It was amazing. Somewhere around ten thousand people lived here. "
             "There were bakeries, taverns, a theater, public baths, and fountains on almost every corner.", 0.4),
    ("market", "The street food was incredible. Pompeii had dozens of little food counters called thermopolia, "
               "where you could grab hot food on the go. Basically, ancient fast food.", 0.4),
    ("bakery", "I put my time machine down on a bakery counter, just for a second, to try some fresh bread. "
               "It was round, cut into eight slices, and it smelled fantastic. Big mistake. Not the bread. Leaving my time machine.", 0.5),
    ("villa", "I wandered past beautiful houses with colorful wall paintings, quiet gardens, and a mosaic of a dog with the words: "
              "Cave canem. Beware of the dog. Even two thousand years ago, people had warning signs.", 0.6),
    # 3 — something is wrong
    ("tremor", "Then the ground started to tremble. A little at first. Then cups rattled. Jars fell from the shelves. "
               "People looked around, but nobody panicked.", 0.4),
    ("quakes", "Earthquakes weren't new here. Seventeen years earlier, a powerful earthquake had damaged much of the town, "
               "and some buildings were still being repaired.", 0.4),
    ("turn", "But this felt different. Everyone slowly turned toward the mountain behind the city. Mount Vesuvius. "
             "And I realized something terrible. Hardly anyone here knew it was a volcano.", 0.6),
    ("erupt", "Then it happened. Around midday, the mountain exploded. "
              "A gigantic column of ash and stone shot about thirty kilometers into the sky.", 0.6),
    ("pliny", "Across the bay, a teenager named Pliny the Younger watched it happen. Years later, he wrote that the cloud "
              "looked like a giant umbrella pine tree. His letters are the only eyewitness account that survives.", 0.4),
    ("date", "By the way, historians still debate the exact date. For centuries, it was said to be the twenty fourth of August. "
             "But newer evidence suggests it may have been in the autumn, possibly October.", 0.5),
    # 4 — the sky turns black
    ("ashfall", "Within minutes, the sky over Pompeii turned black. Not cloudy. Black. "
                "Tiny stones of pumice and ash started raining down on the streets.", 0.4),
    ("roofs", "It piled up on the rooftops, higher and higher, for hours. Some roofs collapsed under the weight. "
              "People tied pillows to their heads and ran for shelter.", 0.4),
    ("flee", "Many people grabbed what they could and left the city. "
             "Historians believe that many, maybe even most, of the people escaped during these first hours.", 0.4),
    ("search", "And me? I was running back to the bakery. My time machine! It was gone. "
               "The counter was empty, and the street was disappearing under the ash.", 0.4),
    ("panic", "I searched everywhere. Under carts. Behind columns. Inside a tavern. "
              "I even asked a very confused baker, who had much bigger problems than my missing gadget.", 0.6),
    # 5 — there is nowhere to hide
    ("night", "The ash kept falling all night. Lightning flickered inside the cloud. The ground shook again and again. "
              "It was the longest night of my life.", 0.5),
    ("surge", "Then, early the next morning, something even more terrifying came down the mountain. A pyroclastic surge. "
              "A rolling cloud of super hot gas and ash, moving faster than any person could run.", 0.4),
    ("nowhere", "There was nowhere to hide. I ran through the dark streets, looking for any way out, "
                "while the cloud swept toward the city walls.", 0.5),
    ("respect", "Not everyone escaped. Archaeologists have found the remains of more than a thousand people in Pompeii. "
                "They were real people, with families, homes, and plans for tomorrow. We remember them with respect.", 1.0),
    ("recall", "And just before the cloud reached me, I felt a strange tingle. My cap started to glow. "
               "Emergency recall! I'd completely forgotten I installed that feature.", 0.5),
    # 6 — a city frozen in time
    ("buried", "When the dust settled, Pompeii was gone. The whole city lay buried under four to six meters of ash and stone. "
               "Grass grew over it. Then farms. Even its location was forgotten.", 0.5),
    ("centuries", "For almost seventeen centuries, the city slept underground.", 0.6),
    ("rediscover", "Then, in seventeen forty eight, workers began digging, and the lost city started to reappear. "
                   "At first, nobody was even sure it was Pompeii. Then they found an inscription with the town's name.", 0.5),
    ("modern", "And that's where I landed. Not in my bedroom, but in modern day Pompeii, "
               "surrounded by tourists and archaeologists with brushes, trowels, and very careful hands.", 0.5),
    # 7 — the biggest twist
    ("capsule", "Here's the biggest twist. The same ash that destroyed Pompeii also preserved it. Like a giant time capsule.", 0.4),
    ("streets", "The streets are still there, with deep ruts from cart wheels and big stepping stones, "
                "so people could cross without getting their sandals dirty.", 0.4),
    ("frescoes", "The wall paintings still glow with deep Pompeian red. Gardens, gods, birds, "
                 "and even portraits of real couples who lived here.", 0.4),
    ("shops", "Food counters still have their jars. In one bakery, archaeologists found loaves of bread still in the oven. "
              "Eighty one of them. Burned to charcoal, but still there.", 0.4),
    ("graffiti", "And the walls are covered in writing. Election slogans. Shop ads. Jokes. Messages to friends. "
                 "Somebody even wrote: I'm amazed, wall, that you haven't collapsed under all this graffiti.", 0.4),
    ("objects", "Lamps, coins, cooking pots, jewelry, medical tools. Everyday life, frozen in a single moment. "
                "And about a third of the city still hasn't been excavated.", 0.6),
    # 8 — ending and cliffhanger
    ("found", "And then, in a corner of the old bakery, under a thin layer of dust, I saw it. "
              "A little wooden box with a red lever. My time machine! It had been waiting for me for almost two thousand years.", 0.4),
    ("press", "It still worked! I set the dial to home. I pressed the button. "
              "The screen flickered, and lit up with two words. Paris. Seventeen eighty nine.", 0.5),
    ("cliff", "Wait. Paris, 1789? Isn't that the year of the French Revolution? Oh no. Oh no no no.", 0.6),
    ("outro", "If you want to see what happens next, subscribe to Red Cap History. Because history is never as calm as it looks.", 1.0),
]
