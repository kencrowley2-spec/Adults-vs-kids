(()=>{
'use strict'
const games=
[
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Silent Zoo",
  "Choose a zoo animal in secret.",
  "Act without sounds. Your partner gets three guesses, then swap.",
  "Name three animals together to win.",
  "Use only your hands."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Mirror Glitch",
  "Face each other a step apart.",
  "Copy the leader until they wink. Freeze instead of copying the very next move.",
  "Earn a point per correct freeze. Swap after three. High score wins.",
  "Add a second signal for reverse moves."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Robot Radio",
  "Pick a robot voice and say a silly instruction like “polish the moon.”",
  "Repeat the instruction and add a new one. Trade turns.",
  "Reach six instructions in order together.",
  "Speak faster with every turn."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Color Court",
  "Choose a color and stay seated.",
  "Take turns pointing to different things of that color. No repeats.",
  "First to spot five wins.",
  "Only count things smaller than a shoe."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Pocket Thunder",
  "Make a storm with finger taps, claps and quiet humming.",
  "One conductor raises a hand for louder and lowers it for softer. Close a fist for silence.",
  "Swap after three stops. Win together with six clean stops.",
  "Conduct with eyebrows only."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Mystery Chef",
  "Mime preparing a favorite meal, one ingredient at a time.",
  "The diner can ask two yes-or-no questions before ordering.",
  "Take two turns each. Most correct orders wins.",
  "Invent a dessert with three ingredients to identify."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "The Missing Word",
  "Sing a familiar tune but replace one word with a hum.",
  "Listeners supply the missing word. Swap singers each time.",
  "Fill four gaps together to win.",
  "Leave two gaps in each line."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Face Museum",
  "Show three expressions slowly, then return to a neutral face.",
  "The curator names or copies the expressions in order. Swap jobs.",
  "Complete two perfect exhibits together.",
  "Replay the faces backwards."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Tiny Detective",
  "Choose one object everyone can see without naming it.",
  "Give clues about shape, color and use, pausing for a guess after each.",
  "Score 3, 2 or 1 for an early, middle or late guess. High total after two turns each wins.",
  "Skip the color clue."
 ],
 [
  4,
  5,
  "None",
  "Calm",
  "Either",
  "Statue Repair",
  "Pose with one hand high and the other low. Give the artist five seconds to look.",
  "While the artist looks away, change one detail. They describe how to fix it.",
  "Swap roles. First to find three changes wins.",
  "Change two details."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Wrong Answers League",
  "Pick a category such as things in the fridge.",
  "Ask a simple question. Answer instantly with something ridiculous outside the category.",
  "Take five turns each. A unique wrong answer scores one. High score wins.",
  "Make answers rhyme."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Word Bridge",
  "Choose two unrelated words such as moon and toast.",
  "Alternate related words to connect them. Moon to night to morning to breakfast to toast works.",
  "Connect three pairs in five links each to win together.",
  "Allow only three links."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Invisible Auction",
  "Each bidder has ten imaginary coins. Name three superpowers for sale.",
  "Reveal a secret finger bid together per power. Highest spends the bid. Ties rebid once or skip.",
  "Most powers wins. Break ties with leftover coins.",
  "Give the final power double value."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Two Truths and a Dragon",
  "Think of two things you did today and one made-up event.",
  "Tell all three in any order. Listeners vote on the fiction, then reveal it.",
  "One per correct vote. Most after two turns each wins.",
  "Make all three stories about breakfast."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Alphabet Suitcase",
  "Start packing for a pretend trip with an A item.",
  "Add a B item, then C and so on. Each player has five seconds.",
  "Reach J with two passes or fewer as a team.",
  "Pack only edible items."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Soundtrack Switch",
  "Choose a scene like a penguin driving a bus.",
  "One person narrates. Another supplies sounds. Switch roles whenever someone says “beep.”",
  "Get through five switches without dropping the story to win.",
  "Change the setting on every switch."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "One Breath News",
  "Choose three words like pickle, race and clouds.",
  "Take turns giving a pretend news headline in one normal sentence.",
  "Score one for every chosen word used. Highest after three sets wins.",
  "Use exactly seven words per headline."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Secret Rule",
  "Choose a hidden rule for a pretend club, like admitting words with two syllables.",
  "Guests offer words. Say only in or out. After six examples, guests guess the rule.",
  "Solve two rules together in three rounds.",
  "Require a specific last letter."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Forbidden Yes",
  "Interview a player about their dream vacation.",
  "Ask five questions. The guest must answer without yes or no. Swap.",
  "Each legal answer earns one. Highest total wins.",
  "Ban nods and shakes too."
 ],
 [
  6,
  10,
  "None",
  "Calm",
  "Either",
  "Rhyme Rescue",
  "Pick a word with many rhymes like light.",
  "Alternate rhymes. Each person can call rescue once to change the starting word.",
  "Score ten unique rhymes together before both rescues are spent.",
  "Use each rhyme in a sentence."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Freeze Director",
  "Clear a space and choose a movie scene like walking on the moon.",
  "Act in place until the director calls cut. Hold the pose for three counts.",
  "Each clean freeze earns one. Switch directors after three. Most points wins.",
  "Add a slow-motion cue."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Traffic Jam",
  "Agree on green for marching, yellow for tiptoes and red for stop.",
  "Caller mixes six cues while others move in place. Rotate caller.",
  "Count correct moves. Highest score over equal turns wins.",
  "Add blue for one clap."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Invisible Balloon",
  "Imagine a giant floating balloon and stand apart.",
  "Mime tapping it to a teammate. Name a body part they must use to return it.",
  "Complete ten returns as a team.",
  "Never repeat a body part twice in a row."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Animal Parade",
  "Choose three animals with different walks.",
  "March in place like the first. Leader calls a switch and names the next.",
  "Make six smooth switches together.",
  "Let the leader signal silently."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Dance Password",
  "Create a code of three dance moves like clap, sway and point.",
  "Take turns entering the code. After a correct entry change one move.",
  "Unlock five doors together.",
  "Use a five-move code."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Timezone Twins",
  "Stand facing each other. Use your arms as clock hands.",
  "Call a time on the hour. Make the same clock shape and compare.",
  "Match five times to win together.",
  "Try half hours."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Superhero Academy",
  "Assign a pose to flight, strength and invisibility.",
  "Tell a rescue story. Strike the matching pose whenever a power is named.",
  "Get eight cues right together.",
  "Give each power a different sound too."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Living Letters",
  "Choose a letter and form it with your arms or whole body.",
  "Partner guesses, then takes a turn making the next letter.",
  "Spell a three-letter word through guesses together.",
  "Make a word without revealing the category."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "Opposite Day",
  "Agree on opposite pairs like high and low, wide and narrow.",
  "Caller says one. Respond with the opposite movement. Switch after five.",
  "Most correct responses wins.",
  "Chain two commands."
 ],
 [
  4,
  5,
  "None",
  "Active",
  "Either",
  "The Slowest Race",
  "Start seated with hands resting in your lap.",
  "Raise both hands smoothly to shoulder height while a partner counts to ten. Never pause.",
  "Closest finish to ten wins after three attempts each.",
  "Count silently after three."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Dinosaur Duel",
  "Each artist needs paper and a pencil. Pick a dinosaur job like pizza delivery.",
  "Draw with your other hand for one minute. Hide the job title and trade pictures.",
  "Earn a point when your partner guesses the job. First to three wins.",
  "Use one continuous line."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Folded Creature",
  "Fold a page into thirds. Draw a head with neck lines crossing the fold.",
  "Hide the head. Pass for a body and again for legs. Unfold your creature.",
  "Win together if all four neck and leg lines meet.",
  "Draw a separate habitat before unfolding."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Map of Mars",
  "Draw matching three-by-three grids and secretly mark a landing square.",
  "Guide a partner from the center with up to three directions. No pointing.",
  "Trade roles. Most landings in three tries each wins.",
  "Add an asteroid square to avoid."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Six Line Skyline",
  "Give each artist six straight pencil strokes.",
  "Draw a building and trade sheets. Add three strokes to turn it into a vehicle.",
  "Score one for each recognizable vehicle. Reach four together.",
  "Allow only two added lines."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Comic Relay",
  "Divide a page into four boxes. Draw a character with a problem.",
  "Pass the page for a failed solution, a surprise and a happy ending.",
  "Win if a player can retell all four panels without captions.",
  "Hide a recurring object in each panel."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Menu Mayhem",
  "List three foods secretly. Trade lists.",
  "Invent a restaurant dish using all three. Draw the dish without writing names.",
  "One point per ingredient the original writer can spot. High score after two menus wins.",
  "Add a surprise fourth ingredient to guess."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Shape Smugglers",
  "Draw five small triangles in different places on a sheet.",
  "Turn the sheet into a scene that hides the triangles. Swap sheets.",
  "One per triangle recovered in 30 seconds. Most found wins.",
  "Mix triangles and diamonds."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Paper Golf",
  "Draw a tee, a hole as wide as a thumb and two ponds.",
  "Look at the map. Close your eyes and draw a short stroke from the tee. Reopen between strokes.",
  "Fewest strokes to reach the hole wins. Pond adds one.",
  "Shrink the hole."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Emoji Postcard",
  "Pick a place you both know.",
  "Draw three symbols that hint at it without words. Reveal one at a time.",
  "Score three for a first-symbol guess, two for second, one for third. High score after two trips wins.",
  "Use a memory instead of a place."
 ],
 [
  6,
  10,
  "Paper",
  "Calm",
  "Indoors",
  "Island Architects",
  "Trace a hand to create a coastline.",
  "Trade maps. Add a bridge, a harbor and a path connecting every fingertip.",
  "Trace the path together without lifting a finger or crossing water to win.",
  "Add a mountain blocking the palm."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Word Vault",
  "Write a secret four-letter word without duplicate letters.",
  "After each guess report exact matches and misplaced letters separately.",
  "Crack the vault in six guesses. Swap. Fewer guesses wins.",
  "Use five letters."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Categories Sprint",
  "Write headings for food, animal, place and object. Choose a letter.",
  "Fill each column with a matching word in one minute. Compare.",
  "Score two per unique answer and one per shared answer. High total after three letters wins.",
  "Add a verb column."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Battleship Bakery",
  "Draw two four-by-four grids each. Hide three cupcakes on one.",
  "Call coordinates in turns. Announce hits and mark guesses on your spare grid.",
  "Find all three opposing cupcakes first.",
  "Hide five on a larger grid."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Dots District",
  "Draw four rows of four dots in a square.",
  "Connect adjacent dots with one horizontal or vertical line each turn. Initial any box you close and go again.",
  "Most boxes when all nine are filled wins.",
  "Add a fifth row and column."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Headline Shuffle",
  "Write four subjects and four actions on separate slips. Keep two piles.",
  "Draw one from each pile. Explain the bizarre headline in 20 seconds.",
  "Score one if you cover who, where and why. First to three wins.",
  "Include a witness quote."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Memory Blueprint",
  "Draw a room with five items. Show it for 15 seconds.",
  "Hide it. A partner redraws the layout. Compare item positions.",
  "A correct item in the right half earns one. Trade turns. High score wins.",
  "Use eight objects and four quadrants."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Number Runway",
  "Draw five empty boxes in a row per player. Write numbers 1 to 15 on slips.",
  "Draw five shared numbers one by one. Place each immediately in a free box without moving earlier picks.",
  "One point per adjacent pair in ascending order. High score wins.",
  "Use seven boxes."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Tiny Dictionary",
  "Invent a silly word. Each player writes a definition in secret.",
  "Reveal answers and underline any nouns you share.",
  "Find three shared nouns across five words to win together.",
  "Agree on no theme before writing."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Maze Exchange",
  "Draw a start, a finish and a winding solution in light pencil.",
  "Add branches and dead ends. Darken every path equally and exchange.",
  "Fewest dead ends before reaching the finish wins.",
  "Add two checkpoints to visit in order."
 ],
 [
  7,
  15,
  "Paper",
  "Calm",
  "Either",
  "Family Time Capsule",
  "Each player writes a guess for everyone’s favorite snack, song and game.",
  "Reveal one category at a time. Each person supplies their actual pick.",
  "A correct prediction about someone else earns one. Highest total wins.",
  "Choose favorites from last year."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Sock Twins",
  "Mix four pairs of clean socks on a table.",
  "Take turns finding a pair by touch with eyes closed. Check before removing it.",
  "One point per pair. Most pairs wins.",
  "Use pairs of similar thickness."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Missing Treasure",
  "Study six large objects on a tray for 20 seconds.",
  "Look away while one object is hidden. Name it and swap roles.",
  "First to three correct guesses wins.",
  "Remove two items."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Spoon Symphony",
  "Choose a wooden spoon and two empty plastic bowls.",
  "Tap a four-beat pattern. Partner echoes on the same bowls.",
  "Match five rhythms together.",
  "Insert a silent beat."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Pillow Portrait",
  "Arrange a cushion, towel and socks into a face.",
  "The other player guesses the emotion and rearranges the face.",
  "Identify four moods as a team.",
  "Show two feelings in one face."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Toy Lineup",
  "Arrange five toys in a row.",
  "Partner looks away. Swap two places. They must point to both toys that moved.",
  "First to call three swaps wins.",
  "Rotate three toys."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Cup Lighthouse",
  "Place six paper cups on a steady table.",
  "Take turns stacking cups into a pyramid with three on the bottom. Take it down in reverse.",
  "Build and clear twice without tipping to win together.",
  "Use only one hand."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Fabric Forecast",
  "Collect a towel, sock, shirt and cloth bag.",
  "Put one fabric inside the bag. Partner feels it without looking and names it.",
  "Three correct calls out of four wins. Trade jobs.",
  "Guess the folded shape too."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Book Bingo",
  "Pick three things like a tree, a hat and a dog.",
  "Open a picture book at random. Each player searches a different page and then swaps.",
  "Find all three together in five spreads.",
  "Pick objects of a particular color."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Echo Bottle",
  "Fill three sealed plastic bottles with different amounts of water.",
  "Listen while a partner gently tilts each. Turn away and identify one by sound.",
  "Most correct in four tries each wins.",
  "Order all three by sound."
 ],
 [
  4,
  5,
  "Household",
  "Calm",
  "Indoors",
  "Sock Scale",
  "Hold a clean sock in one palm and another in the other.",
  "Predict which contains more rolled socks. Open both to check.",
  "Swap packers. First to three correct predictions wins.",
  "Allow ties."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Laundry League",
  "Set a basket beyond a folded towel line. Roll three socks into balls.",
  "Toss underhand from behind the line. Collect after all three throws.",
  "One point per basket. High score after three rounds wins.",
  "Step back after every hit."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Hallway Curling",
  "Set a towel target on a clear floor. Stay seated.",
  "Slide rolled socks toward the center. Take turns and leave earlier shots in place.",
  "Closest sock earns one each end. First to three wins.",
  "Place a paper cup guard."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Cup Bowling",
  "Set six paper cups in a triangle on the floor.",
  "Roll a soft ball twice, then reset the pins for the next bowler.",
  "Count toppled pins. High score after three frames wins.",
  "Split pins into two clusters."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Pillow Delivery",
  "Set a cushion on a chair and a second chair a few steps away.",
  "Walk the cushion between chairs balanced on both forearms. Reset if dropped.",
  "Each clean trip earns one. Race the clock together for six in two minutes.",
  "Pause halfway for a count of three."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Towel Island",
  "Spread a towel flat. Stand beside it on a clear nonslip surface.",
  "Toss a soft toy onto a named corner. Rotate corners after each throw.",
  "Hit all four corners together in twelve tries.",
  "Fold the towel in half."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Paper Fan Derby",
  "Crumple two sheets into balls. Set up a clear table lane.",
  "Wave a folded sheet behind a ball to move it. No contact allowed.",
  "Fewest waves to cross the table wins.",
  "Steer around a plastic cup."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Shoe Slalom",
  "Set shoes a stride apart in a clear space.",
  "Guide a soft ball between them with gentle foot taps. Walk beside it.",
  "Count shoes touched. Lowest total after two runs wins.",
  "Switch feet at each shoe."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Basket Bounce",
  "Set a cardboard box on the floor and use a soft bouncy ball.",
  "From a seated position bounce the ball once before it lands in the box.",
  "Most baskets in five attempts wins.",
  "Change the angle after each shot."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Towel Catch",
  "Two players hold opposite ends of a towel with a plush toy in the middle.",
  "Lift the towel together to pop the toy a few inches up. Catch it on the towel.",
  "Five catches without a drop wins together.",
  "Land on the left or right half on command."
 ],
 [
  5,
  10,
  "Household",
  "Active",
  "Either",
  "Sock Shuffle",
  "Put two baskets side by side and mix light and dark socks.",
  "Walk one sock at a time to the matching basket. Trade runners every trip.",
  "Sort ten correctly in two minutes as a team.",
  "Sort by length instead."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Shadow Clock",
  "Find flat sunny ground. Look only at the ground.",
  "One player poses. Partner tries to overlap just the hand shadows without touching.",
  "Match five different poses together.",
  "Match elbows instead."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Compass Crew",
  "Pick four visible landmarks for north, south, east and west in a bounded area.",
  "Caller names a direction. Turn and point. Swap after six.",
  "Most correct turns wins.",
  "Combine directions like northeast."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Cloud Cinema",
  "Find a spot with a clear view of clouds away from the sun.",
  "Choose a cloud and mime the character you see. Partner points to the cloud and guesses.",
  "Connect three characters into a shared story to win.",
  "Give the story a surprise ending."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Step Survey",
  "Pick two safe landmarks a short walk apart.",
  "Each player predicts their own walking steps between them. Walk and count aloud.",
  "Smallest difference between prediction and count wins.",
  "Try return trips with tiny steps."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Nature Bingo",
  "Choose a small supervised area and agree on a pattern, texture and color.",
  "Walk together pointing out examples without picking anything up.",
  "Find three different examples per category before time runs out.",
  "Require nine different objects."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Trail Replay",
  "Mark a start mentally in a clear yard. Leader walks a route of three moves.",
  "Follower retraces the route from the start. Trade places and add a move.",
  "Together repeat a six-move route correctly.",
  "Include turns and poses."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Wind Reporter",
  "Look at moving branches or grass. Choose two landmarks as possible wind directions.",
  "Predict which way the next gust will move leaves. Watch from a safe spot for 30 seconds.",
  "One point per correct prediction. Most after five gusts wins.",
  "Include a calm option."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Sound Safari",
  "Stand still with a partner in a quiet outdoor spot.",
  "Listen for 30 seconds. Point toward a sound and imitate it. Partner identifies the source.",
  "Identify five distinct sounds together.",
  "Sort the sounds from nearest to farthest."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Shape Expedition",
  "Choose a shape and walk a short loop together.",
  "Point out real examples like round wheels. No repeats of the same kind of object.",
  "First player to spot three examples picks the next shape. Finish four shapes together.",
  "Find each shape at two heights."
 ],
 [
  6,
  15,
  "None",
  "Active",
  "Outdoors",
  "Invisible Long Jump",
  "Use a path edge as a pretend starting line. Stay on flat ground.",
  "Take one comfortable step and freeze. Partner predicts how many heel-to-toe shoe lengths it covers. Measure.",
  "Swap. Closest estimate after three rounds wins.",
  "Estimate in half lengths."
 ],
 [
  7,
  30,
  "Household",
  "Calm",
  "Either",
  "Toy Museum",
  "Collect five household objects. Choose a theme like the year 3000.",
  "Give each a new purpose and present a tour. Visitors then explain what each object does.",
  "Remember four of five together to win.",
  "Tour in reverse order."
 ],
 [
  7,
  30,
  "Household",
  "Calm",
  "Either",
  "Bridge Lab",
  "Set two books a hand span apart. Give each builder two sheets of paper.",
  "Fold a bridge across the gap. Add rolled socks one at a time until it sags. Rebuild once.",
  "Most socks supported for five seconds wins.",
  "Increase the gap."
 ],
 [
  7,
  30,
  "Household",
  "Calm",
  "Either",
  "Living Room Market",
  "Choose six toys with prices from one to six. Give each shopper ten pretend dollars.",
  "Shop for exactly three toys and describe your change. Switch cashiers and check the math.",
  "Each correct receipt earns one. First to four wins.",
  "Add a two-dollar coupon."
 ],
 [
  7,
  30,
  "Household",
  "Calm",
  "Either",
  "Family Film Studio",
  "Choose a hat, towel and spoon as props. Plan a three-scene silent movie.",
  "Perform it for your partner. They describe the plot and identify the problem and solution. Swap.",
  "Each matching plot point earns one. High score after two films wins.",
  "Switch genres between scenes."
 ],
 [
  7,
  30,
  "Household",
  "Calm",
  "Either",
  "Cabinet Code",
  "Line up four different cups. Agree each represents a number from one to four.",
  "One player hides the cups behind a book and taps a four-number code. The other arranges matching cups in order.",
  "Crack three codes in five attempts together.",
  "Tap in reverse order."
 ],
 [
  6,
  10,
  "Device",
  "Calm",
  "Either",
  "Memory Match Relay",
  "Open Memory Match in the Arcade and choose the same board size for each run.",
  "Reveal two cards at a time. Remember mismatches and count every pair of flips as one try.",
  "Fewest tries to clear a board wins.",
  "Ask the next player to call out the last mismatch."
 ],
 [
  6,
  10,
  "Device",
  "Calm",
  "Either",
  "Corner Trap",
  "Choose Tic Tac Toe in the Arcade. Alternate who goes first.",
  "Take turns placing a mark on an empty square. Connect three across, down or diagonally.",
  "Two points for a win and one each for a draw. High score after four games wins.",
  "First player must open on an edge."
 ],
 [
  6,
  10,
  "Device",
  "Calm",
  "Either",
  "Prediction League",
  "Choose Rock Paper Scissors in the Arcade. Decide moves in secret.",
  "Rock beats scissors, scissors beat paper and paper beats rock. Redo tied throws.",
  "First to four winning throws wins the series.",
  "Ban repeating a winning throw."
 ],
 [
  6,
  10,
  "Device",
  "Calm",
  "Either",
  "Draw It Sprint",
  "Open Draw It in the Arcade. Keep the prompt hidden from the guesser.",
  "Sketch without writing words or numbers. Switch artists after each clue.",
  "Get four correct guesses in six drawings to win together.",
  "Draw without lifting your finger."
 ],
 [
  6,
  10,
  "Device",
  "Calm",
  "Either",
  "Trivia Captain",
  "Pick Trivia Showdown in the Arcade. Alternate who reads questions.",
  "Readers hide answers while opponents choose. Check the result before switching.",
  "Score one per correct answer. High total after five each wins.",
  "Call one double-point question before hearing it."
 ]
],by=id=>document.getElementById(id),board=by('rules'),dialog=by('preferences'),day=()=>Math.floor(Date.now()/86400000),date=d=>new Date(d*86400000),daily=()=>day()%games.length, motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
let data={saved:[],results:[],prefs:[],sound:true},audio,current=-1,bag=[],start=0,shownDay=day(),mode='Daily challenge'
try{Object.assign(data,JSON.parse(localStorage.getItem('avk.rounds.1')||'{}'))}catch{}
function persist(){try{localStorage.setItem('avk.rounds.1',JSON.stringify(data))}catch{by('message').textContent='Storage unavailable. Results last for this page only.'}}
function track(action){
 if(location.hostname!=='adultsvskids.com')return
 window.dispatchEvent(new CustomEvent('avk:round',{detail:action}))
}
function tap(){
 if(!data.sound)return
 try{
 audio??=new (window.AudioContext||window.webkitAudioContext)()
 if(audio.state==='suspended')audio.resume()
 for(const [hz,delay,vol] of [[810,0,.075],[195,.014,.14],[530,.095,.055]]){
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(80,t+.031)
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.038)
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.04)
 }
 }catch{}
}
function sound(){by('sound').textContent=data.sound?'Sound on':'Sound off';by('sound').setAttribute('aria-pressed',data.sound)}
by('sound').onclick=()=>{data.sound=!data.sound;sound();tap();persist()}
const fields=[
 ['Youngest player','Any age','4','5','6','7','8','9','10','11','12+'],
 ['Players','Any group','2','3','4','5+'],
 ['Time available','Any time','5 min','10 min','15 min','30 min'],
 ['Setting','Either','Indoors','Outdoors'],
 ['Supplies','Anything','None','Paper','Household','Device'],
 ['Energy','Any pace','Calm','Active'],
 ['Format','Either','Screen-free','Digital'],
 ['Experience','Free','Free + book ideas','Book pairings']]
const selects=fields.map(([name,...items],i)=>{
 const label=document.createElement('label'),s=document.createElement('select')
 label.textContent=name;items.forEach(x=>s.add(new Option(x,x)));s.selectedIndex=data.prefs[i]||0
 label.append(s);by('choices').append(label);return s
})
function matches(values){
 const [age,n,min,place,supply,energy,format,budget]=values
 return games.map((g,i)=>i).filter(i=>{
 const [a,t,s,e,l]=games[i]
 return (!age||a<=age+3)&&(!min||t<=[0,5,10,15,30][min])&&(!place||l==='Either'||l===fields[3][place+1])&&(!supply||s===fields[4][supply+1])&&(!energy||e===fields[5][energy+1])&&(!format||(s==='Device')===(format===2))&&(budget!==2||s==='Paper')&&(n!==2||!['Towel Catch','Corner Trap','Word Vault','Dots District','Battleship Bakery'].includes(games[i][5]))
 })
}
const values=()=>selects.map(s=>s.selectedIndex)
function count(){let n=matches(values()).length;by('count').textContent=n?n+' free games match'+(values()[7]?' · Books are optional':''):'No match. Clear filters or widen the time or supplies.';by('apply').disabled=!n}
dialog.onchange=count;dialog.querySelector('form').onreset=()=>requestAnimationFrame(count)
by('filters').onclick=()=>{selects.forEach((s,i)=>s.selectedIndex=data.prefs[i]||0);dialog.returnValue='';count();dialog.showModal()}
dialog.onclose=()=>{if(dialog.returnValue==='deal'){data.prefs=values();persist();bag=[];draw()}}
function record(){
 const r=data.results,week=Math.floor((day()+3)/7),season=d=>Math.floor((date(d).getUTCMonth()+1)/3)+4*date(d).getUTCFullYear()
 const wins=(set,k)=>set.filter(x=>x[1]===k).length
 const tally=set=>'Adults '+wins(set,'Adults')+' · Kids '+wins(set,'Kids')+' · Together '+wins(set,'Together')+' · Ties '+wins(set,'Tie')
 let streak=0,last=['Adults','Kids','Together','Tie'].find(k=>k===r.at(-1)?.[1])
 if(last&&last!=='Tie')for(let i=r.length-1;i>=0&&r[i][1]===last;i--)streak++
 const recent=r.filter(x=>Math.floor((x[0]+3)/7)===week),q=r.filter(x=>season(x[0])===season(day()))
 const cup=set=>wins(set,'Adults')===wins(set,'Kids')?'Level':wins(set,'Adults')>wins(set,'Kids')?'Adults lead':'Kids lead'
 const trophies=[r.length&&'First round',new Set(r.map(x=>x[2])).size>=5&&'Five different games',wins(r,'Together')>=3&&'Teamwork',recent.length>=7&&'Seven-round week'].filter(Boolean)
 by('record').innerHTML='<p>Weekly cup · Most wins by Sunday (UTC) · '+cup(recent)+'<br>'+tally(recent)+'</p><p>'+['Winter','Spring','Summer','Fall'][season(day())%4]+' championship · '+cup(q)+'<br>'+tally(q)+'</p><p>All time · '+tally(r)+(streak?'<br>Win streak · '+last+' × '+streak:'')+'</p><p>🏆 '+(trophies.join(' · ')||'Finish a round to earn your first trophy.')+'</p>'
 by('favorites').replaceChildren('Favorites · '+(data.saved.length?'':'Tap the heart to save a game.'))
 for(const i of data.saved){if(!Number.isInteger(i)||!games[i])continue;const btn=document.createElement('button');btn.textContent=games[i][5];btn.onclick=()=>show(i,'Favorite');by('favorites').append(btn)}
 by('undo').disabled=!r.length
 by('save').setAttribute('aria-pressed',data.saved.includes(current));by('save').textContent=data.saved.includes(current)?'♥':'♡'
}
by('undo').onclick=()=>{data.results.pop();persist();record()}
by('save').onclick=()=>{data.saved=data.saved.includes(current)?data.saved.filter(x=>x!==current):[...data.saved,current];persist();record()}
function show(i,label,scroll=true){
 current=i;mode=label;start=0;by('score').hidden=true;by('start').textContent='Start round';by('message').textContent=''
 const [a,t,s,e,l,title,setup,rule,win,hard]=games[i],n=data.prefs[1]||0,players=['2+ players','2 players','3 · rotate turns','4 · play in pairs','5+ · split into teams'][n]
 const kit=s==='Household'?['Clean socks','Tray + six objects','Wooden spoon + two bowls','Cushion, towel + socks','Five toys','Six paper cups','Bag, towel, sock + shirt','Picture book','Three sealed water bottles','Six socks','Basket, towel + socks','Towel + socks','Six cups + soft ball','Two chairs + cushion','Towel + soft toy','Paper sheets','Shoes + soft ball','Box + bouncy ball','Towel + plush toy','Two baskets + socks','Five household objects','Two books, paper + socks','Six toys','Hat, towel + spoon','Four cups + book'][i>=80?i-60:i-50]:null
 by('deal').innerHTML='<h2>'+title+'</h2><small>'+label+' · Ages '+a+'+ · '+t+' min · '+players+'</small><ul><li><b>'+(s==='None'?'No supplies':s==='Paper'?'Paper + pencils':s==='Household'?kit:'One device')+'.</b> '+setup+'</li><li>'+rule+'</li><li><b>Win:</b> '+win+'</li></ul><p><b>Level up:</b> '+hard+'</p>'+(s==='Device'?'<p><a href="/family/arcade">Open Arcade Rolodex →</a></p>':'')+(data.prefs[7]&&s!=='Device'?'<p><a href="/downloads">Optional '+(s==='Paper'?'Coloring Challenge':'Family Showdown')+' PDF · $2.99</a></p>':'')
 record()
 if(scroll){
 if(motion())by('deal').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:230})
 if(board.getBoundingClientRect().bottom>innerHeight||board.getBoundingClientRect().top<0)board.scrollIntoView({behavior:motion()?'smooth':'instant',block:'center'})
 }
}
function draw(){
 tap();const key=by('buzzer');key.classList.add('pushed');setTimeout(()=>key.classList.remove('pushed'),155)
 if(!bag.length){
 bag=matches(data.prefs)
 for(let i=bag.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 if(bag.length>1&&bag.at(-1)===current)bag.unshift(bag.pop())
 }
 if(!bag.length){by('filters').click();return}
 if(bag.length===1&&bag[0]===current&&matches(data.prefs).length===1){by('message').textContent='Only one match. Widen your preferences for more.';return}
 show(bag.pop(),'Your pick');track('recommendation')
}
by('buzzer').onclick=by('next').onclick=draw
by('today').onclick=by('daily').onclick=()=>show(daily(),'Daily challenge')
by('start').onclick=()=>{
 if(start){start=0;by('score').hidden=true;by('start').textContent='Start round';return}
 start=Date.now();by('score').hidden=false;by('start').textContent='Cancel round';by('message').textContent='';tick();track(mode==='Daily challenge'?'daily_start':'round_start');by('score').scrollIntoView({block:'nearest'})
}
by('score').onclick=e=>{
 if(!start||e.target.tagName!=='BUTTON')return
 data.results.push([day(),e.target.textContent,current]);persist();track('round_complete');by('start').click();record();by('message').textContent='Round recorded · '+e.target.textContent+' · See trophy room below.'
}
function tick(){
 if(day()!==shownDay&&!start){shownDay=day();if(mode==='Daily challenge')show(daily(),mode,false)}
 by('clock').textContent='Next in '+new Date(86400000-Date.now()%86400000).toISOString().slice(11,19)
 if(start){const left=games[current][1]*60-Math.floor((Date.now()-start)/1000);by('elapsed').textContent=left<=0?'Time’s up!':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' left'}
}
sound();show(daily(),mode,false);tick();setInterval(tick,1000)
})()
