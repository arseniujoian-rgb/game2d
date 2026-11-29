// Current level grid and door state (set by main.js)
let grid = null;
let doorsOpen = false;

// Tile character at column c, row r. Outside the grid counts as wall.
const ch = (c, r) =>
  r < 0 || c < 0 || c >= W || r >= H ? "#" : grid[r][c];

// AABB overlap: do rectangles a and b intersect?
const ov = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// Call fn(tileChar, col, row) for every tile touched by box b.
function tiles(b, fn) {
  for (let r = Math.floor(b.y / T); r <= Math.floor((b.y + b.h - 1) / T); r++) {
    for (let c = Math.floor(b.x / T); c <= Math.floor((b.x + b.w - 1) / T); c++) {
      fn(ch(c, r), c, r);
    }
  }
}

// Does the rectangle touch a solid tile (wall or closed door)?
function hit(x, y, w, h) {
  let solid = false;
  tiles({ x, y, w, h }, (t) => {
    if (t === "#" || (t === "D" && !doorsOpen)) solid = true;
  });
  return solid;
}

// Does box b touch spikes? Uses a smaller hitbox so it feels fair.
function onSpike(b) {
  let dead = false;
  tiles(b, (t, c, r) => {
    if (t === "^" && ov(b, { x: c * T + 4, y: r * T + 16, w: T - 8, h: T - 16 })) dead = true;
  });
  return dead;
}
