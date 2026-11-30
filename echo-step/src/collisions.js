// Current level grid, door state, and opened chests (set by main.js)
let grid = null;
let doorsOpen = false;
let hitBlocks = new Set();

// Tile character at column c, row r.
const ch = (c, r) => {
  if (c < 0 || c >= W) return "#";
  if (r < 0 || r >= H) return ".";
  return grid[r][c];
};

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

// Does the rectangle touch a solid tile (ground, oak block, chest, stone pillar, or closed door)?
function hit(x, y, w, h) {
  let solid = false;
  tiles({ x, y, w, h }, (t) => {
    if (t === "#" || t === "B" || t === "?" || t === "|" || (t === "D" && !doorsOpen)) {
      solid = true;
    }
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

// Open any treasure chest "?" touched by the player from any side (top, left, right, or bottom).
function checkChests(b) {
  const expanded = { x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4 };
  tiles(expanded, (t, c, r) => {
    const key = c + "," + r;
    if (t === "?" && !hitBlocks.has(key)) {
      hitBlocks.add(key);
      levelScore += 50;
      SFX.chest();
      if (typeof popups !== "undefined") {
        popups.push({ x: c * T + T / 2, y: r * T - 4, text: "+50", t: 36 });
      }
    }
  });
}