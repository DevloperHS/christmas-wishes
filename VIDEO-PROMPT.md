# The video prompt

Adapted from the film part of the [rollercoaster prompt](https://github.com/StarKnightt/rollercoaster/blob/main/PROMPT.md)
by Prasenjit (StarKnightt, @prasenx on X), rewritten for this game.

```text
make the video for X yourself, don't make me screen record.

how
- your own frame-by-frame recorder on the real build: 1920x1080, 60 fps, a fixed time step, so it is perfectly smooth however slow the machine is.
- the game's own sound only: music box, soft footsteps, gift chimes, far-off crackers. slower music than in the game. every sound lands on its frame. about -16 LUFS.
- no buttons, no captions, no names. the only words are "Merry Christmas" in the sky at the end.

the film, about 50 seconds, relaxing and soothing
- a calm walk from gift to gift, in the order of the game: the whole planet from space, the village, the forest camp, the frozen pond, the barn and the reindeer, the big tree, the northern lights.
- in each place santa strolls up to the gift, it opens, and the place slowly lights up.
- the camera only glides, slowly, and never cuts hard. every change of place is a long soft dissolve.
- end wide on the planet: northern lights, a few quiet crackers, then "Merry Christmas". fade out gently.

check
- look at four pictures of every shot before the full render. fix anything in front of the camera.
- after the render, look at frames from the final file, the dissolves too, and check length, size, fps and loudness.
```

Make it again with `pnpm build && node tools/video.mjs`. Add `stills` to see the shots first.
