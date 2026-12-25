# Tiny North Pole: build prompt

```text
Before you start: install the skill with `npx -y skills add StarKnightt/world-taste -y`, read its SKILL.md and follow it.

build a small Christmas browser game called Tiny North Pole. it is a playable Christmas card: i send someone a link, they play for about 90 seconds, and it ends on a wish written for them by name.

three.js (WebGL2 only, no WebGPU) + vite + typescript, pnpm. ZERO downloaded assets: every model, texture and sound is made in code. small download, under 3 MB total. tell me the final size.

THE FEELING
a tiny round snow world floating in a deep blue night, small enough to walk around in 20 seconds. warm lit windows against cold blue snow. soft, round, handmade, like a toy on a shelf. calm and cute. the kind of thing a non-tech person forwards to their family.

the one shot people remember: the last gift opens, northern lights pour across a twinkling sky, crackers shoot up from the planet and burst like Deepavali night, and "Merry Christmas" glows in santa red and white with the person's name under it.

THE WORLD
- gravity pulls to the center, so santa can walk all the way around.
- five places, each easy to recognise from far away: santa's cabin with a smoking chimney, a pine forest, a frozen pond, a reindeer barn, a big unlit christmas tree at the north pole.
- the stars twinkle for the whole game, each at its own speed and brightness, a few big ones with a soft cross sparkle. they shine brighter at the ending.
- snow falls gently. santa leaves footprints. smoke curls from the cabin.
- nothing feels empty: a small market, an igloo with penguins, a gift train that circles the planet, stepping-stone paths with lanterns, woods, and something to look at every few steps.
- warm lights are small and few against wide cold blue snow. shadows are blue, never grey or black.
- one sleepy reindeer wakes up when santa gets close and follows him for the rest of the game.

SANTA
- an original design: short, round, big beard, red coat, tiny boots. do not copy santa from any film, game or brand.
- he walks like a real, heavy, cheerful man: long steps, knees that bend, arms that swing, an easy jog at full speed. no toddler waddle. the beard and hat move gently behind him. he must feel good to just walk around with.

THE GAME
1. the intro and the card form share the game's look: big chunky plain white words, a string of twinkling lights across the top, snow-topped candy-cane buttons, everything set in the night sky. title: "[name], you have Christmas wishes" and one button, "Open it". it shows the steps, and "Start" also starts the sound.
2. five gifts are lost, one at each place. each sends up a soft beam of light, and a small gold gift at the screen edge points to the nearest one (zoomed out, every gift left has a marker, even those round the back), so nobody gets stuck.
3. walk into a gift: santa scoops it up, it pops open, and one short line rises as smoke, gathers into words in the air, stays long enough to read, then blows away as smoke. small, 20px on every screen, and easy to read while they hang. only these gift messages use smoke; all other text is solid and still. no box or background behind it, and it never blocks the next step.
4. each gift lights up its own part of the planet and adds one instrument to the music.
5. the fifth gift is always the one under the big tree. it stays locked until the other four are found.
6. ending, about 15 seconds, one beat at a time so nothing fights for attention:
   - the tree lights up, the camera pulls back until the whole planet is in view, and the northern lights spread.
   - crackers: rockets rise from all around the planet with a spark trail and burst Deepavali style, in gold, red, green and white. mix round bursts, slow golden willows and crackling sparkle. a few fountain crackers (anar) spray gold from the snow. start with one rocket, build to a big finish.
   - at the finish, sparks gather into "Merry Christmas" across the sky: bold rounded letters, santa red with a thick white fluffy edge like his coat trim, solid and sharp, not smoke, with a santa cap on the first letter. on a portrait phone it goes on two lines and fills most of the width.
   - their name appears under it in warm white. the crackers calm down to a few small ones low and to the sides, never over the text.
   - then the wish near the bottom.
7. end card: "Send your own", "Play again".

no score, no timer, no fail state, no instructions screen. if a player needs text to know what to do, the design is wrong.

CONTROLS
- phone portrait is the main version. one thumb: drag anywhere and santa walks that way. the camera follows by itself.
- zoom: pinch, mouse wheel or one round button. zoomed all the way out, the whole planet is in view and santa is always visible on it, drawn about 1.5x bigger, with a gold ring on the snow, so he is easy to spot. walking works at every zoom level.
- desktop: WASD or arrow keys, or mouse drag.
- landscape must also work.

THE CARD MAKER
- Christmas only. "Make a card" asks for one thing: the name of the person it is for. everything else is already written.
- under the box, show the words they will see in the sky: "Merry Christmas, [name]".
- "Share" opens the phone's share sheet, with copy link as the fallback. "Try it first" plays the card.
- the name is 20 characters at most, and lives in the link after the #, so there is no backend, no login, no database and no tracking.
- treat link text as untrusted: show it as plain text only, never as HTML. cut anything over the limit. a broken or empty link still plays.
- names must work in Hindi and with emoji.

THE STEPS, shown once before the walk
1. Walk Santa: drag your finger anywhere (arrow keys or mouse on a computer). trees and houses block the way, so go around them.
2. Find the gifts: follow the gold gift at the edge of the screen. walk into a gift to open it.
3. Go to the big tree: the fifth gift is there. it opens after the other four.
4. Look up: your message appears in the northern lights.

GIFT MESSAGES, one little story that fits anyone, told in the order the gifts are opened
1. "Someone thought of you today."
2. "So they hid five gifts on this tiny planet."
3. "They wanted to make you smile."
4. "Almost there. One gift left."
5. "This is the big one. Look up, [name]!"
wish: "Merry Christmas! Now go and wish them back."

SOUND
made in code: soft snow crunch, light wind, a tiny pop for each gift, a slow music box tune that is original. it fills out with each gift and swells at the ending. crackers get a soft whistle, a low distant boom and a light crackle, kept under the music and never harsh. mute button always visible.

STARTING POINT
StarKnightt/tiny-planet is MIT licensed and already has the round world, center gravity and walking. read it first. reuse what helps, and keep its license notice in the repo. it has no touch controls, was built for a desktop GPU, and only tested in Chrome on Windows, so the controls and performance here are our job. the world, santa and art must be new.

PHONE PERFORMANCE
- 60 fps on a recent android phone, 30 fps or better on a cheap one.
- cap pixel ratio at 2. lower the quality by itself when frames get slow.
- instance the trees and snow. keep glow and shadows cheap.
- stars: one points object, one draw call, twinkle done in the shader.
- crackers: one fixed pool of about 2,000 particles, one draw call, all movement in the shader from launch time and a random seed. create nothing during play. no real lights: fake the glow on the snow with one color value that fades. drop to 800 particles when frames get slow.
- sky text: draw it once to a canvas texture on one flat plane facing the camera. no 3D text. the gathering sparks reuse the cracker pool.
- northern lights: one curved mesh with a cheap shader, drawn only at the ending.
- warm up the ending shaders and text during the title screen, so the fifth gift never causes a freeze.
- first playable screen in under 3 seconds on 4G.
- no full-screen flashes, and never more than 3 bright bursts in a second. with reduced motion on, use a few slow bursts, steady stars and fade the text in.

BUILD ORDER
1. grey planet, santa walking, touch controls. STOP. deploy a preview link so i can test the walking on my phone. do not go on until i say it feels good.
2. five places, gifts and the ending.
3. art, light and sound.
4. card maker and sharing.

CRITIC LOOP
after steps 2, 3 and 4, a separate critic agent plays the build at 390x844, 360x800 and 1440x900 and takes screenshots. it answers:
- does any single screenshot look like a demo and not a finished game?
- can a first-time player find all five gifts without help?
- is any text cut off, overlapping or hard to read?
- does the ending look good enough to screenshot and post?
- can you read "Merry Christmas" and the name in one second, at 360 wide, with crackers and northern lights behind them?
fix the biggest problem first. max 3 rounds in total. log every round in notes.md.

the cloud machine may have no GPU, so never report an fps number from it. ask me to check speed on my phone.

SHIP
- deploy on vercel.
- preview.jpg at 1200x630, under 300 KB: the ending shot with the words "Christmas Wishes". use it as the link preview for WhatsApp and X.
- open the live link in a fresh browser, make a card, open that card and play it to the end before you say it is done.
- README: play link, one short description, controls, this prompt, credit to tiny-planet.

NOT IN THIS VERSION
no accounts, no ads, no leaderboard, no multiplayer, no extra levels. if time runs short, cut the reindeer first, then footprints. never cut the ending or the card maker.
```
