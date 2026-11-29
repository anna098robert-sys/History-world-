"""Narration for Red Cap History: 'I Accidentally Witnessed the Fall of Constantinople!' (shot_id, text, pause_after_s)"""
SHOTS = [
    # 1 — the shocking hook
    ("hook", "That is the biggest cannon I have ever seen. And it's pointed at the wall I'm standing next to. "
             "Boom! A stone ball the size of a small car just hit a wall that has protected this city for a thousand years. "
             "The ground is shaking, dust is everywhere, and my ears are ringing.", 0.4),
    ("hook2", "Somewhere behind me, church bells are ringing. In front of me, an army of tens of thousands is cheering. "
              "And I'm standing right in the middle of one of the most important days in history. "
              "How did I get here? Well... it started with a button.", 0.4),
    # 2 — the city that seemed impossible to conquer
    ("arrive", "My time machine has a big green button that says Home. I pressed it. "
               "The machine coughed, sparked, and threw me into a busy street that smelled like spices, fish, and fresh bread.", 0.4),
    ("city", "This was Constantinople, in the spring of 1453. The capital of the Byzantine Empire. "
             "Founded by the Roman emperor Constantine more than eleven hundred years earlier, it was once the richest city in the world.", 0.4),
    ("market", "Merchants were selling silk, spices, and silver. Ships crowded the harbor called the Golden Horn. "
               "And above everything rose Hagia Sophia, a church with a dome so huge it looked like it was floating.", 0.4),
    ("shrink", "But the city had seen better days. Its empire had shrunk to little more than the city itself. "
               "Instead of half a million people, maybe fifty thousand still lived here. Whole neighborhoods were fields and orchards.", 0.4),
    ("walls", "What it still had were the walls. The Theodosian Walls. A moat, then an outer wall, then a giant inner wall "
              "with nearly a hundred towers. For a thousand years, no army had ever broken through them.", 0.4),
    ("safe", "I patted the stones and said, well, I'm definitely safe here. "
             "That, it turns out, was the worst prediction I have ever made.", 0.6),
    # 3 — the young sultan
    ("sultan", "Outside those walls, a young man was studying a map of the city. His name was Mehmed the Second, "
               "the sultan of the Ottoman Empire. And he was only twenty one years old.", 0.4),
    ("dream", "Mehmed had wanted Constantinople since he was a boy. A year earlier, he built a huge fortress on the Bosphorus, "
              "so no ship could reach the city without his permission.", 0.4),
    ("army", "Now he arrived with an enormous army. Historians still argue about the exact number, "
             "but it was probably somewhere between fifty and eighty thousand soldiers. Horses, tents, wagons, and weapons stretched to the horizon.", 0.4),
    ("emperor", "Inside the city, Emperor Constantine the Eleventh counted his defenders. About seven thousand men, "
                "including volunteers from Genoa and Venice, led by a famous soldier named Giovanni Giustiniani.", 0.4),
    ("odds", "Seven thousand against tens of thousands. Even I could do that math. "
             "I watched the emperor walk along the walls, and for the first time, I realized this wasn't an adventure. It was a siege.", 0.6),
    # 4 — the cannons begin
    ("orban", "Then I saw the cannons. Mehmed had hired an engineer named Orban, who built some of the largest cannons the world had ever seen. "
              "Fun fact: Orban had first offered his services to the Byzantines. They couldn't afford him.", 0.4),
    ("bombard", "The biggest one was about eight meters long and fired stone balls weighing more than half a ton. "
                "It took dozens of oxen just to move it.", 0.4),
    ("fire", "On the sixth of April, the bombardment began. And it didn't stop. Day after day, the cannons roared. "
             "Each shot shook the ground and sent stones flying.", 0.4),
    ("hide", "I hid behind a pile of rocks with my fingers in my ears. Which, by the way, doesn't help at all.", 0.4),
    ("repair", "But every night, something amazing happened. The defenders came out with wood, earth, barrels, and bare hands, "
               "and patched the holes. By morning, the wall was standing again. For weeks, the city refused to fall.", 0.6),
    # 5 — the impossible plan
    ("chain", "There was another problem for Mehmed. The Golden Horn. The defenders had stretched a giant iron chain across its entrance, "
              "floating on wooden logs. No Ottoman ship could get in.", 0.4),
    ("plan", "So Mehmed came up with a plan that sounded completely crazy. If the ships couldn't sail into the harbor... they would go over the hill.", 0.5),
    ("tracks", "His workers built a road of wooden tracks behind the town of Galata, and covered it with grease. "
               "Then, on the twenty second of April, teams of men and oxen started pulling ships out of the water and up the hill.", 0.4),
    ("drag", "Dozens of ships, maybe around seventy, slid over the land like giant sleds. Sailors even sat in them with their sails up, "
             "as if they were still at sea.", 0.4),
    ("reveal", "The next morning, the defenders looked out at the Golden Horn, and there they were. An Ottoman fleet, inside the harbor, behind the chain. "
               "My mouth stayed open for about ten minutes.", 0.6),
    # 6 — the final attack
    ("night", "By late May, everyone could feel it. The final attack was coming. "
              "The night before, the people of Constantinople gathered in Hagia Sophia to pray together, one last time.", 0.5),
    ("dawn", "Then, in the dark hours before dawn on the twenty ninth of May, 1453, the drums began. "
             "The Ottoman army attacked in waves. First one, then another, then the elite Janissaries.", 0.4),
    ("battle", "The defenders held on for hours. Arrows, stones, fire, and the sound of metal on metal everywhere. "
               "I ran through the streets, looking for anywhere safe. There wasn't anywhere safe.", 0.4),
    ("break", "Then Giustiniani was badly wounded and carried away. The defenders lost heart. "
              "Ottoman soldiers reached the top of the walls and raised their flags over a tower.", 0.4),
    ("emperorend", "Constantine the Eleventh, the last Byzantine emperor, was never seen again. "
                   "Most historians believe he died fighting near the walls, alongside his soldiers.", 1.0),
    # 7 — the end of an empire
    ("enter", "That afternoon, Mehmed rode into the city. He was now known by a new name: Mehmed the Conqueror. "
              "He went straight to Hagia Sophia.", 0.4),
    ("mosque", "Soon, the great church was converted into a mosque. Over the years, minarets rose around its dome. "
               "Almost nine hundred years after it was built, its story changed forever.", 0.5),
    ("rebuild", "Mehmed made the city the new capital of his empire. He brought in new people, built markets, schools, and a magnificent palace called Topkapi. "
                "Over time, the city became known to the world as Istanbul.", 0.4),
    ("meaning", "And the Byzantine Empire, the last piece of the Roman Empire, was gone. "
                "Some historians even use this date to mark the end of the Middle Ages.", 0.4),
    ("watch", "I stood on the walls and watched the city change around me. Some people cried. Some people cheered. "
              "And I realized that history is never just one story. It's millions of them, all happening at once.", 0.6),
    # 8 — the cliffhanger
    ("found", "And then I saw it. My time machine, sitting in a pile of rubble, its little green light still blinking. "
              "I grabbed it, I hugged it, and I pressed the return button.", 0.4),
    ("flash", "The machine started to shake. The screen flashed red. And then it showed my destination. France. 1789.", 0.5),
    ("cliff", "Wait. France? 1789? That's the French Revolution! No, no, no. I said home! Not revolution!", 0.6),
    ("outro", "If you want to see what happens next, subscribe to Red Cap History. Because my time machine definitely needs a mechanic.", 1.0),
]
