# Echo Step

A minimalist 2D platformer build with JavaScript and the Canvas API. You control a tiny square that leaves behind an "echo" of its last few seconds of movement. The echo replays your path on a loop and you use it to solve each level.

## HOW TO PLAY

1. Move and jump to reach the exit of each level.
2. Press the record key to capture a short run.
3. your echo replays that run, so it can hold down pressure plates, keep doors open, or serve as a moving platform.
4. Use your echo and yor curent self together to get through the door.

## Controls

|     KEY         |     ACTION      |
| <- / -> or A / D|      MOVE       |
| space / W       |      JUMP       |
|      E          | replay echo     |
|      R          |     restart     |

## Features

- Echo mechanic: your past self helps you solve puzzles
- Pressure plates, doors and moving platforms
- Spikes that reset the loop
- 8-12 short levels with increasing difficulty
- Minimalist visuals with a limited color palette

## Getting started

```bash
git clone https://github.com/your-username/echo-step.git
cd echo-step
```
Then open `index.html` in your browser, or run a local server:

```bash
npx serve .
```

## Project structure

```
echo-step/
├── index.html
├── style.css
├── src/
│   ├── main.js        # game loop
│   ├── player.js      # movement and input
│   ├── echo.js        # recording and playback
│   ├── levels.js      # level data (tile grids)
│   └── collision.js   # AABB collision helpers
└── README.md
```

## How it works

- The game loop runs with `requestAnimationFrame`.
- While recording, the player's position is stored every frame in an array. The echo replays that array in a loop.
- Collisions use simple AABB (rectangle vs rectangle) checks.
- Levels are defined as 2D arrays of tiles.

## Roadmap

- [ ] Core movement and collisions
- [ ] Echo recording and playback
- [ ] Pressure plates and doors
- [ ] Moving platforms and spikes
- [ ] Levels 1-10
- [ ] Sound and ambient music
- [ ] Timer and "fewest recordings" score

## License

MIT