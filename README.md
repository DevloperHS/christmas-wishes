# Tiny North Pole

A playable Christmas card in the browser, built in Three.js. You walk Santa around a tiny snowy planet
with a lit-up village, a pine camp, a frozen pond, a red barn and a huge tree at the North Pole. Five
gifts are lost. Each one opens into a short message written in smoke, lights up its
part of the planet and adds an instrument to the music. Gravity pulls toward the centre, so you can walk
all the way round and back to where you started.

The fifth gift sets off the ending: the tree lights up, northern lights spread across a twinkling sky,
Deepavali crackers burst around the planet, and "Merry Christmas" appears in Santa red and white with
your name under it. Then you can send one to someone else.

Everything is made in code: the planet, houses, trees, Santa, the reindeer, snow, sky, smoke and sound.
No models, textures, fonts or audio were downloaded.

![Santa finds a gift, the camera pulls back to the whole planet, and the sky fills with crackers](media/tiny-north-pole.gif)

**Play it here: [christmas-wishes-theta.vercel.app](https://christmas-wishes-theta.vercel.app)**

It works on phones with one thumb, and on a computer with a keyboard or mouse.

## Controls

| Phone | Computer | Action |
| --- | --- | --- |
| Drag anywhere | W A S D / arrow keys / mouse drag | Walk (drag further to jog) |
| Pinch, or the round button | Mouse wheel, Z, or the round button | Zoom out to the whole planet |
| Speaker button | Speaker button | Mute the sound |

A small gold gift points to the next one you have not found.

![Santa in the village at night, houses with warm windows and string lights](media/village.jpg)

## Sending a card

Tap **Make a card**, type their name and tap **Share**. That is all. The gift messages are already written.

Whoever opens the link sees their name, then four short steps on how to play. When they open the fifth gift,
"Merry Christmas" and their name light up in the northern lights.

The name lives in the link, after the `#`. There is no server, no login and no tracking. Anyone
who has the link can read the card. Hindi and emoji work, and a broken link still opens the game.

![The card form, a card someone sent, the steps, and the ending](media/card.jpg)

## Tech stack

- **Three.js 0.187** on WebGL2, no WebGPU. `three` is the only runtime dependency.
- **TypeScript** (strict) and **Vite**, with **pnpm**. The build is one HTML file of about 0.7 MB.
- **Baked lamp light.** Every lamp and window is worked out once at load, so dozens of warm lights cost
  almost nothing. One moon casts the shadows.
- **One pool of 2,000 sparks** for gift pops, crackers and fountains, moved entirely on the graphics chip.
- **Smoke gift messages.** The font only says where the smoke is. A flowing noise bends, thins and tears it.
- **Solid world.** Trees, houses and fences block Santa, so the player has to find a way around.
- **Climbing camera.** Nothing is ever cut away. When something would hide Santa, the camera rises over it.
- **Web Audio** for the music box tune, wind, footsteps and crackers.
- **Playwright and ffmpeg** for the tooling only.

## Running it locally

```
git clone https://github.com/DevloperHS/christmas-wishes.git
cd christmas-wishes
pnpm install
pnpm dev          # http://localhost:5173/
pnpm build        # type-check, then a production build into dist/
```

Add `?fps` to the address to see the frame rate.

To put it online, import the repository in Vercel and accept the defaults. Vercel fills in the address
for link previews, so WhatsApp, X, Telegram, iMessage and others show a picture card. On any other host, build with `SITE_URL=https://your-site pnpm build`.

The test scripts play the real build in headless Chromium. Run `pnpm exec playwright install chromium`
and `mkdir -p shots` once, then:

```
node tools/play.mjs    # a robot player finds all five gifts and plays to the end
node tools/near.mjs    # pictures of Santa right next to things, so nothing vanishes
node tools/card.mjs    # makes cards through the form, opens their links, tries broken ones
node tools/reach.mjs   # things really block Santa, and every gift can still be reached
node tools/tap.mjs     # real taps on three screen sizes
node tools/video.mjs   # the 40 second video for X, drawn frame by frame, with the game's own sound
```

## How it was built

It was built with **Claude**, from the prompt in [PROMPT.md](PROMPT.md), in steps: a grey planet with
Santa walking on it first, tested on a real phone, then the world, the ending and the card maker. After
the big steps a separate critic agent played the game and listed what looked wrong. Three rounds of that,
and what changed after each, are in [notes.md](notes.md).

The video brief is in [VIDEO-PROMPT.md](VIDEO-PROMPT.md), adapted from [rollercoaster](https://github.com/StarKnightt/rollercoaster).

The look and workflow follow [world-taste](https://github.com/StarKnightt/world-taste) by Prasenjit.

## Limitations

- **Phones.** Played on one Android phone, where an earlier build ran at about 60 fps. The newest smoke
  effects have not been measured on a phone. If frames get slow, the game lowers its own quality.
- **Browsers.** The tests run in Chromium. Safari, iPhones and Firefox are untested.
- **Link previews** show the same picture for every card, not the person's name.

## Credits

The way directions are carried along the ground, so there are no poles to trip over, comes from
[tiny-planet](https://github.com/StarKnightt/tiny-planet) by Prasenjit, MIT licensed. Its notice is in
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## Licence

MIT. See [LICENSE](LICENSE).
