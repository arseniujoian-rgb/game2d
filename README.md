# Echo Step

A small pastel-medieval puzzle-platformer written in plain JavaScript and the HTML5 Canvas API. You can record up to 10 seconds of movement where you stand, snap back to your anchor, and let your looping echo help you get through each level to the Cat House.

Live demo, once GitHub Pages is enabled for this repository: https://arseniujoian-rgb.github.io/game2d/echo-step/

## How to play

1. Run and jump through 12 scrolling levels (1-1 to 3-4) and reach the Cat House for 250 points.
2. Press E to drop an anchor and start recording.
3. Press E again to warp back to the anchor. Your echo replays what you recorded, in a loop.
4. Use the echo and yourself together to hold pressure plates, open gates, and cross high walls or wide gaps.
5. Open treasure chests for 50 points, stomp soot-puffs for 100 (200, 300 and so on for combos in the air), and try to beat your time.

## Controls

| Key | Action |
|-----|--------|
| Left / Right or A / D | Move |
| Space, Up or W | Jump (variable height, with coyote time and jump buffer) |
| E | Start recording, or stop and snap back to the anchor |
| R | Restart the level (or the whole run after finishing) |
| M | Mute |

## Worlds

- 1-1 to 1-4, Castle Meadow: grass, oak blocks and stone pillars.
- 2-1 to 2-4, Crystal Caves: dark caves with glowing crystals, lit around the player.
- 3-1 to 3-4, Sky Battlements: marble ramparts over a sea of clouds, and a fall means starting over.

## Features

- Echo mechanic that records from any spot.
- Pixel art drawn in code on a 320x192 canvas, scaled by whole numbers.
- Patrolling clockwork soot-puffs you can stomp.
- Loading screen with a progress bar. Press any key or click to start, which also starts the audio.
- Score and a MM:SS timer per level, plus the total time at the end.
- No dependencies and no build step.

## Warning

AI usage for design and sound