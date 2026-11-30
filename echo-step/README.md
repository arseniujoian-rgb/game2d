# Echo Step

A pastel-medieval 2D puzzle-platformer built from scratch in vanilla JavaScript and the HTML5 Canvas API. Record up to 10 seconds of movement right where you stand, snap back to your glowing anchor, and cooperate with your looping **echo** to solve platforming puzzles, stomp clockwork enemies, open treasure chests, and reach the **Cat House** at the end of every stage.

> **Live Demo:** Once GitHub Pages is enabled for this repository, the game is playable at `https://arseniujoian-rgb.github.io/game2d/echo-step/`.

## How to Play

1. Run and jump across **12 scrolling levels** (`1-1` through `3-4`) to reach the **Cat House** (`+250 pts`).
2. Press **E** anywhere to place a glowing anchor marker and start recording up to 10 seconds of movement.
3. Press **E** again to warp back to your anchor while your blue **echo** replays your recorded path in a continuous loop.
4. Combine your echo and your current self to hold pressure plates, open castle doors, and boost across high walls or wide chasms.
5. Open **treasure chests** (`+50 pts`), stomp **clockwork soot-puffs** (`+100 pts`, with aerial combo multipliers `+200`, `+300`...), and race against the **`MM:SS` speedrun timer**.

## Controls

| Key | Action |
|-----|--------|
| `←` / `→` or `A` / `D` | Move left / right |
| `Space` / `↑` or `W` | Jump (variable height + coyote time & jump buffer) |
| `E` | Start recording at current spot / stop & snap back to anchor |
| `R` | Restart current level (or full run after clearing all levels) |

## Features

- **In-Place Echo Mechanic:** Start recording from any spot, freeze mid-air boosts, or drop onto switches and warp back instantly.
- **Original Pastel-Medieval Pixel Art:** Procedurally rendered sprites on a `320×192` pixel canvas (clean integer scaling) featuring oak & wrought-iron blocks, carved stone pillars, treasure chests, and a timber-framed Cat House with an animated kitty.
- **Stompable Enemies & Combos:** Bounce on patrolling *Clockwork Soot-Puffs* to defeat them and chain mid-air stomps for bonus points.
- **12 Handcrafted Scrolling Levels:** Progressive stages across 3 worlds: `Castle Meadow` (1-1 to 1-4), glowing `Crystal Caves` (2-1 to 2-4, with a lantern-lit vignette), and the `Sky Battlements` (3-1 to 3-4, bottomless drops over a cloud sea).
- **Loading Screen:** A pixel-art loading screen with a progress bar and tips; press any key or click to start (this also unlocks the audio).
- **HUD Score & Speedrun Timer:** Live `MM:SS` timer per level and cumulative run time on the completion screen.
- **Zero Dependencies:** Pure HTML, CSS, and modular ES6 JavaScript—no frameworks or build tools required.

## Getting Started

Open `index.html` directly in your browser, or run a local development server from inside the `echo-step/` directory:

```bash
npx serve .