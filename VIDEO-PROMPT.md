# The video prompt

Adapted from the film part of the [rollercoaster prompt](https://github.com/StarKnightt/rollercoaster/blob/main/PROMPT.md)
by Prasenjit (StarKnightt, @prasenx on X), rewritten for this game.

```text
make the video for X yourself, don't make me screen record.

how
- your own frame-by-frame recorder on the real build: 1920x1080, 60 fps, a fixed time step, so it is perfectly smooth however slow the machine is.
- the game's own sound only, made by the same sound code: music box, footsteps, gift pops, crackers. every sound lands on its frame. about -14 LUFS.
- no buttons or gift counter on screen, except in the shots about making a card.

the cut, about 40 seconds
- the first 3 seconds are the single best moment: crackers and northern lights, then "Merry Christmas" and a name appear in the sky.
- a new shot every 3 seconds or so. never the same shot or angle twice. no logo, no slow intro.
- most of the good shots in the first half: santa walking out of the village, the zoom out to the whole planet, a gift opening into its message, crackers over the planet, the frozen pond.
- the middle explains the card with no voice: type one name, tap Share, and the other person sees "[name], you have Christmas wishes".
- then the reindeer following santa, the train going past, and the big tree lighting up.
- end bright and wide on the whole planet under the northern lights, with "Make one for someone" and the link.
- very few words on screen, short and plain, because most people watch with the sound off.

check
- look at three pictures of every shot before the full render. fix anything that blocks santa, any camera inside a house, any dark shot.
- after the render, look at frames from the final file and check length, size, fps and loudness.
```

Make it again with `pnpm build && node tools/video.mjs`. Add `stills` to see the shots first.
