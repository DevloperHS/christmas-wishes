# Notes
WORLD:      a tiny round snow world you can walk around in 30 seconds
TIME:       deep blue Christmas night, clear, light snow
HERO SHOT:  whole planet lit, northern lights, crackers, "Merry Christmas" in the sky
DIRECTION:  handmade toy, cold blue snow against warm windows
CAMERA:     low follow camera behind Santa, portrait first
DIALS:      REALISM 3, DENSITY 5, LIFE 8

## Step 1: grey planet, Santa, touch controls
Grey on purpose. Shapes are stand-ins for the five places. Reference photos and art come in step 3.
Measured: one lap 28 s, planted foot slips about 2% of each step, 31 draw calls, 80k triangles, no errors in 8 minutes of random walking.
Fixed: beard sank into belly at rest, angry brows, short boots, roof blocking the camera.
Not known: real frame rate. The build machine has no GPU. Needs a phone test.

### Round 2, after phone test
Harsh: fun to walk, but the walk looked childish, too slow, could not zoom out to see the whole planet. 58-60 fps on his phone.
Changed: waddle replaced by a walk that becomes a jog (knees, elbows, heel to toe), speed 3.1 to 4.65 (1.5x), softer start, turn and stop, zoom by pinch / wheel / button / Z key, Santa grows 2.3x when fully zoomed out.

### Step 2 + art, before the critic
Harsh: walk is good but the world is empty and basic. Santa too big when zoomed out (now 1.53x, was 2.3x). 58-60 fps zoomed out.
Researched: other snow worlds and snow shaders, world-taste notes, paper-snow and snowglobe-village. Targets: blue shadows, small warm lights on a wide cold field, soft round snow, sparkle, soft edges on the northern lights.
Built: village, pine camp, pond, barn, North Pole, market, igloo, gift train, paths, 105 pines, reindeer, gifts, ending, sound.
Fixed along the way: crackers invisible (lost uploads), sky too bright, path blocked by houses, buttons ignoring a tap right after a swipe.

### Critic round 1 (separate agent, 390x844, 360x800, 1440x900)
1. black smeared shadows zoomed out: softer, moon moved nearer the camera. 2. no clue after gift 1: beams nearly twice as tall, gold pointer at the screen edge. 3. see-through dots: smaller, cleaner cut-out, ground never fades. 4. desktop title and card covered Santa: moved left. 5. Santa stuck head-on: he now slides round things. 6. pines swallowed Santa: wider bases; reindeer steps aside. 7. pale ending planet: lower camera, village faces us, glowing lamps, less glare. 8. empty stretches: small lit trees, bushes, sleds, fences. 9. Santa small zoomed out: size kept (Harsh asked for smaller), gold ring added. 10. penguin bellies fixed.
Robot player finishes the game in 35 s. Size 0.7 MB. Real frame rate still needs a phone.

### Critic round 2
Santa still stuck (339 of 666 head-on tries over 1 s): replaced sliding with look-ahead steering, spaced trees, closed gaps too narrow for him. Now 1 of 667, and 149 of 149 random walks reach their gift. Dots everywhere were a rounding bug, fixed; whole objects now clear together with their lights. Form: whole-letter limits for Hindi and emoji, long names wrap, long wishes shrink, error under the field, focus kept in the form, note when the wish is custom. Coloured roofs and roof windows. Reindeer trots to the side.
### Critic round 3
One blocker: a touch could also press what appeared under the finger. Fixed and tested with real taps at three sizes. Also: message above the gold pointer, form closes for a new link, Escape works everywhere, name clear of the tree.
### Not tested
Sound by ear, a real phone's share sheet, iPhone, the live Vercel site.

### Gift messages as smoke
Harsh wanted no box: words that arrive like smoke and fade into the air. Now one flat picture with a smoke shader, about 2.4 s to form, 3.4 to 5 s to read, 3.4 s to blow away (the last gift clears sooner). Reduced motion gets a plain fade.

### Smoke letters and the finder
Harsh: letters themselves should be smoke, same for Merry Christmas in its own colours; the gift finder did not work zoomed out. Letters are now only a map of where smoke is: a warped noise flow bends, thins and tears them, with threads rising off. Shared by gift messages, greeting and name. Finder: zoomed out, each gift left has a marker above it, or on the rim if it is behind.

Harsh: no smoke on Merry Christmas after all. Solid red and white again, with a Santa cap on the first letter. Gift messages and the name stay as smoke.

### Intro and card form redesign
Harsh: the intro and Make a card looked bad. Now smoke headings, a string of twinkling lights, snow-topped candy-cane buttons, and the form sits in the night sky. Sized for the short window the Claude app gives (360x659) as well as full screen.

Harsh: say "Christmas wishes", not "a tiny world". No smoke on the Make a card and sent-card headings, same letter style.

Harsh: gift messages at 20px, no smoke on any other text. Home heading and the name in the sky are solid now. At 20px the old smoke broke the letters, so they are crisper while they hang.

Harsh: plain white text wherever smoke was removed (home, Make a card, sent card, name in the sky). Gift messages unchanged. Merry Christmas keeps its red, white edge and cap.

Harsh: things vanished when he got close. The whole object used to clear when it stood between the camera and Santa or near the camera. Now it stays, and only a small window opens around Santa.

Harsh: too much to write on the card form. Now two names and two taps; who the card is for picks one of four ready-made sets of words. Links store the set's number, and old links still work.

Harsh: Christmas only, and the sender should type one name and share. Removed the other greetings, the four sets of words, the sender's name and all word editing. The person who opens the link gets four steps before playing. New gift messages; the last one says their name and points at the sky.

Harsh: no circular window. Everything stays whole, and things block Santa so he has to find another way. Removed the cut-away and the auto steering, made things solid to their real edge (fences too), and the camera climbs over whatever would hide him.

Harsh: add a favicon. A snowy planet in the Santa cap, drawn as public/favicon.svg; the other sizes are made from it.

Harsh: the messages must fit anyone, not only friends and family. Now they tell one short story across the five gifts.
