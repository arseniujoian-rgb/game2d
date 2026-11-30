# Echo Step

A classic-style 2D platformer built with JavaScript and the Canvas API. You control a tiny square that leaves behind an "echo" of its recorded movement. The echo replays your path on a loop, and you use it to solve each level.

## How to play

1. Move and jump to reach the exit of each level.
2. Press **E** to start recording a run, and **E** again to stop.
3. Your echo replays that run in a loop, so it can hold down pressure plates or serve as a platform.
4. Use your echo and your current self together to get through the door.

## Controls

| Key | Action |
|-----|--------|
| Left / Right (or A / D) | Move |
| Space / Up (or W) | Jump |
| E | Start / stop recording an echo |
| R | Restart level |

## Features

- Echo mechanic: your past self helps you solve puzzles
- Pressure plates, doors and spikes
- Echo works as a one-way platform
- 4 short levels (easy to add more in `src/levels.js`)
- Classic platformer look: sky, hills, grass blocks, wooden doors and a goal flag

## Getting started

Open `index.html` in your browser. No build step or dependencies are needed.

Or run a local server:

```bash
npx serve .
```

## Project structure

```
echo-step/
├── index.html
├── style.css
├── src/
│   ├── enemies.js     # all enemies
│   ├── main.js        # game loop and input
│   ├── render.js      # all drawing (sky, tiles, characters, HUD)
│   ├── player.js      # movement and physics
│   ├── echo.js        # recording and playback
│   ├── levels.js      # level data (tile grids)
│   └── collision.js   # AABB collision helpers
└── README.md
```

The scripts are loaded in order from `index.html` (`enemies`,`levels`, `collision`, `player`, `echo`, `render`, `main`), because each file uses things defined in the ones before it.

## Adding a level

Add an object to the `LV` array in `src/levels.js`. Each level is 12 rows of exactly 20 characters:

| Char | Meaning |
|------|---------|
| `#` | Wall |
| `^` | Spikes |
| `P` | Player start |
| `p` | Pressure plate |
| `D` | Door (opens when all plates are pressed) |
| `E` | Exit |
| `.` | Empty |

## Roadmap

- [x] Core movement and collisions
- [x] Echo recording and playback
- [x] Pressure plates and doors
- [x] Spikes
- [ ] Moving platforms
- [ ] More levels (up to 10)
- [ ] Sound and ambient music
- [ ] Timer and "fewest recordings" score

## License

MIT