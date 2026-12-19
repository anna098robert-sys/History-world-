VOICES = {"N":("am_michael",0.95),"E":("af_heart",1.02),"NO":("am_puck",0.97),"-":None}
LINES = [
 # ===== HOOK =====
 ("N","What if gravity disappeared for twenty-four hours?","hook_title"),
 ("N","No up. No down. Your coffee, your car, your entire city... floating.","float_objects"),
 ("N","In real life, losing gravity would be the end of everything. The air, the oceans, even the Earth itself would drift apart into space.","g_science"),
 ("N","So let's imagine a softer version. For exactly one day, gravity switches off for everything on the surface. The planet and the air stay right where they are. Everything else... is free.","g_rewind"),
 ("-","","title"),
 # ===== HOUR 0 =====
 ("N","Hour zero. Seven AM. A completely normal Tuesday.","h0"),
 ("N","Emma was pouring orange juice... when the juice stopped falling.","juice_float"),
 ("E","Mom? Why is my breakfast flying?","juice_emma"),
 ("N","Across the street, Noah woke up... on the ceiling.","noah_ceiling"),
 ("NO","Okay. Either I'm dreaming, or physics just quit.","noah_ceiling2"),
 # ===== HOUR 1 =====
 ("N","Hour one.","h1"),
 ("N","Everything that wasn't tied down began to rise. Slowly. Silently.","street_rise"),
 ("N","Here's why. At the equator, the Earth spins at more than sixteen hundred kilometers per hour. Without gravity holding them, objects kept moving in a straight line, while the ground curved away beneath them.","earth_tangent"),
 ("N","To everyone on the street, it looked like the whole world was gently falling... up.","street_rise2"),
 # ===== HOUR 3 =====
 ("N","Hour three.","h3"),
 ("N","People learned the first rule of zero gravity. Hold on to something. Anything.","hold_on"),
 ("N","Cities turned into spider webs. Ropes between houses. Belts tied to fences. Whole families clipped together like mountain climbers.","rope_city"),
 ("N","And walking? Gone. Without weight, there's no grip. A car's wheels just spin in the air.","car_spin"),
 ("E","Noah! How am I supposed to get to school?","push_emma"),
 ("NO","You don't walk. You push.","push_noah"),
 # ===== HOUR 6 =====
 ("N","Hour six.","h6"),
 ("N","Water started doing impossible things. Lakes and fountains lifted into giant, wobbling bubbles. Without gravity, water pulls itself into perfect spheres.","water_spheres"),
 ("N","Rain stopped. Clouds just hung in place. And a candle flame, with no up for hot air to rise, turned into a tiny glowing blue ball.","flame_ball"),
 # ===== HOUR 10 =====
 ("N","Hour ten.","h10"),
 ("N","Then the changes reached people's bodies. Without gravity pulling down, blood moved up toward the head. Everyone's face looked puffy, like an astronaut on their first day in space.","body_puffy"),
 ("N","Their spines stretched too. By the afternoon, most people were a few centimeters taller.","height"),
 ("NO","Two centimeters taller. Finally.","noah_taller"),
 ("N","And about half of them felt sick. Astronauts call it space sickness. Your eyes and your inner ear simply can't agree which way is up.","space_sick"),
 # ===== HOUR 14 =====
 ("N","Hour fourteen.","h14"),
 ("N","But humans adapt fast. By evening, people were having fun. Basketball players dunked from the middle of the court. Kids played tag on the walls.","fun_gym"),
 ("N","Birds were the most confused of all. Their wings were built for gravity. Without it, most of them just tumbled through the air.","birds"),
 ("E","Okay... this is actually amazing.","fly_town"),
 # ===== HOUR 18 =====
 ("N","Hour eighteen.","h18"),
 ("N","Sleeping became a whole new problem. There's no lying down in zero gravity. People zipped themselves into sleeping bags and tied them to the walls, just like on the space station.","sleep_bags"),
 ("N","And outside, thousands of floating things drifted against the stars. Bicycles. Chairs. One very surprised cat.","night_float"),
 # ===== HOUR 23 =====
 ("N","Hour twenty-three.","h23"),
 ("N","Then came the warning everyone feared. Gravity would return. All at once.","alert"),
 ("N","Everything floating high in the air would fall. So the whole world started climbing down, pulling each other back to the ground, one rope at a time.","climb_down"),
 ("NO","Emma! Grab my hand!","grab_hand"),
 # ===== HOUR 24 =====
 ("N","Hour twenty-four.","h24"),
 ("-","","fall_back"),
 ("N","Gravity was back. Cups shattered. Bicycles rained from the sky. And eight billion people suddenly felt heavy again.","aftermath"),
 ("N","Emma landed flat on the grass... and started laughing.","grass"),
 ("E","I never thought I'd miss being heavy.","grass_emma"),
 ("NO","Gravity. Seriously underrated.","grass_noah"),
 # ===== RECAP =====
 ("N","So what was really different?","recap_title"),
 ("N","With gravity, water pours from a glass. Without it, it floats in perfect spheres.","split_water"),
 ("N","Walking became pushing.","split_walk"),
 ("N","Tall orange flames became tiny blue balls.","split_fire"),
 ("N","And people became a little taller, a little puffier... and much more careful about what they tie down.","split_body"),
 ("N","Gravity is the one force we never think about. It keeps our feet on the ground, our oceans in place, and our world together. We only notice it... when it's gone.","final_sky"),
 ("N","So what would you do with twenty-four hours without gravity? Tell us in the comments. And subscribe to Amorielle. Because every heart has a story.","outro"),
]
def subtext(s): return s
