# Christmas Wishes

A playable Christmas card in the browser, built in Three.js. You walk Santa around a tiny snowy planet
with a lit-up village, a pine camp, a frozen pond, a red barn and a huge tree at the North Pole. Five
gifts are lost. Each one opens into a short message written in smoke, lights up its part of the planet
and adds an instrument to the music. Gravity pulls toward the centre, so you can walk all the way round
and back to where you started.

The fifth gift sets off the ending: the tree lights up, northern lights spread across a twinkling sky,
Deepavali crackers burst around the planet, and "Merry Christmas" appears in Santa red and white with
your name under it. Then you can send one to someone else.

Everything is made in code: the planet, houses, trees, Santa, the reindeer, snow, sky, smoke and sound.
No models, textures, fonts or audio were downloaded.

![Santa finds a gift, the camera pulls back to the whole planet, and the sky fills with crackers](media/christmas-wishes.gif)

<p align="center">
  <a href="https://christmas-wishes-theta.vercel.app"><img src="https://img.shields.io/badge/play_it-live-e02f39" alt="Play it live"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-e02f39" alt="MIT license"></a>
</p>

**Play it here: https://christmas-wishes-theta.vercel.app**

**Read the brief it was built from: [PROMPT.md](PROMPT.md).** It was updated as the game changed.

It works on phones with one thumb, and on a computer with a keyboard or mouse. Browsers hold sound until
your first tap or click.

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
for link previews, so WhatsApp, X, Telegram, iMessage and others show a picture card. On any other host,
build with `SITE_URL=https://your-site pnpm build`.

## Controls

| Phone | Computer | Action |
| --- | --- | --- |
| Drag anywhere | W A S D / arrow keys / mouse drag | Walk (drag further to jog) |
| Pinch, or the round button | Mouse wheel, Z, or the round button | Zoom out to the whole planet |
| Speaker button | Speaker button | Mute the sound |

A small gold gift points to the next one you have not found. Trees, houses and fences block the way, so
you have to find a way around them.

## Sending a card

Tap **Make a card**, type their name and tap **Share**. That is all. The gift messages are already written.

Whoever opens the link sees their name, then four short steps on how to play. When they open the fifth
gift, "Merry Christmas" and their name light up in the northern lights.

The name lives in the link, after the `#`. There is no server, no login and no tracking. Anyone who has
the link can read the name. Hindi and emoji work, and a broken link still opens the game.

![The card form, a card someone sent, the steps, and the ending](media/card.jpg)

## What is in it

- **A village** with a log cabin, two cottages, a snowman, a sleigh and smoking chimneys.
- **A pine camp** around a fire, with fairy lights in the trees.
- **A frozen pond** with scratches in the ice and a ring of string lights.
- **A red barn** with a sleeping reindeer. Walk close and he wakes up and follows you.
- **The North Pole**, with a big tree that stays dark until the fifth gift.
- **In between:** a small market, an igloo with penguins, stone paths, and a train that goes all the way
  round and stops if you stand on the rails.
- **The ending:** the tree lights up, then northern lights, crackers and your name in the sky.

![Santa in the village at night, houses with warm windows and string lights](media/village.jpg)

## How it works

- **Three.js 0.187** on WebGL2, no WebGPU. `three` is the only runtime dependency.
- **TypeScript** (strict) and **Vite**, with **pnpm**. The build is one HTML file of about 0.7 MB.
- **Solid world.** Trees, houses and fences are solid to their real edge.
- **Climbing camera.** Nothing is ever cut away. When something would hide Santa, the camera rises over it.
- **Baked lamp light.** Every lamp and window is worked out once at load, so dozens of warm lights cost
  almost nothing. One moon casts the shadows.
- **One pool of 2,000 sparks** for gift pops, crackers and fountains, moved entirely on the graphics chip.
- **Smoke gift messages.** The font only says where the smoke is. A flowing noise bends, thins and tears it.
- **Sound without samples.** Web Audio makes the music box tune, wind, footsteps and crackers.

## What is not good enough yet

- **Phones.** Played on one Android phone, where an earlier build ran at about 60 fps. The newest build has
  not been measured on a phone. If frames get slow, the game lowers its own quality.
- **Browsers.** The tests run in Chromium. Safari, iPhones and Firefox are untested.
- **Link previews** show the same picture for every card, not the person's name.

## The film

`node tools/video.mjs` draws a 50-second film frame by frame from the game itself, with no screen
recording: 1920x1080 at 60 fps, a calm walk from gift to gift with soft dissolves. The sound comes from the
game's own sound code. The video file is not in the repository. The brief for it is in
[VIDEO-PROMPT.md](VIDEO-PROMPT.md).

![Stills from the film: the village, the camp, the pond, the barn, the big tree and the northern lights](media/film.jpg)

## Tools

The test scripts play the real build in headless Chromium. Run `pnpm exec playwright install chromium` and
`mkdir -p shots` once, then `pnpm build`.

| Command | What it does |
| --- | --- |
| `node tools/play.mjs` | A robot player finds all five gifts and plays to the end |
| `node tools/reach.mjs` | Things really block Santa, and every gift can still be reached |
| `node tools/near.mjs` | Pictures of Santa right next to things |
| `node tools/card.mjs` | Makes cards through the form, opens their links, tries broken ones |
| `node tools/tap.mjs` | Real taps on three screen sizes |
| `node tools/preview.mjs` | Reads the link preview the way chat apps do (build with `SITE_URL` first) |
| `node tools/video.mjs` | Renders the film. Needs ffmpeg |

## Layout

```
index.html          the page, the card form and the steps
src/main.ts         the game loop, Santa's walk, the camera and the ending
src/world.ts        where everything stands, what is solid, the train
src/planet.ts       the ground: hills, places and directions
src/props.ts        houses, trees, the barn, the market and the rest
src/santa.ts        Santa and his walk
src/deer.ts         the reindeer
src/shade.ts        the shared look: lamp light, snow on top of things, glows
src/sky.ts          stars, snowfall and northern lights
src/fx.ts           sparks, crackers and the words in the sky
src/smoke.ts        the gift messages
src/audio.ts        all the sound
src/card.ts         the messages, and the link that carries the name
src/maker.ts        the "Make a card" form
tools/              tests, pictures and the film
media/              pictures for this page
```

## Zero assets

No image, model, font or sound file is loaded by the game. The only pictures in `public/` are the icons and
the link preview, and both were drawn by code. The GitHub mark on the home page is from
[Octicons](https://github.com/primer/octicons), MIT licensed.

## How it was built

It was built with **Claude**, from the prompt in [PROMPT.md](PROMPT.md), in steps: a grey planet with Santa
walking on it first, tested on a real phone, then the world, the ending and the card maker. After the big
steps a separate critic agent played the game and listed what looked wrong, and the biggest problems were
fixed first.

The look and workflow follow [world-taste](https://github.com/StarKnightt/world-taste) by Prasenjit.

## Credits

The way directions are carried along the ground, so there are no poles to trip over, comes from
[tiny-planet](https://github.com/StarKnightt/tiny-planet) by Prasenjit, MIT licensed. Its notice is in
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). The film brief is adapted from his
[rollercoaster](https://github.com/StarKnightt/rollercoaster).

## Licence

MIT. See [LICENSE](LICENSE).
