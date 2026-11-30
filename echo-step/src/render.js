// ==========================================
// 1. Pixel-art assets (SPR) — Medieval Storybook Theme
// ==========================================

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function make(w, h, draw) {
  const k = document.createElement("canvas");
  k.width = w;
  k.height = h;
  draw(k.getContext("2d"));
  return k;
}

const put = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

function disc(g, cx, cy, r, c) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.4) put(g, cx + x, cy + y, c);
}

function fromRows(map, pal) {
  return make(map[0].length, map.length, (g) =>
    map.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) put(g, x, y, pal[c]); }))
  );
}

// ---------- Character: Round bunny with big eyes and pink cheeks ----------
const HERO_ROWS = [
  ".oo.....oo.",
  ".opo...opo.",
  ".opooooopo.",
  ".obbbbbbbo.",
  "obbbbbbbbbo",
  "obbwebwebbo",
  "obbeebeebbo",
  "oppbbbbbppo",
  "obbbbmbbbbo",
  ".obbbbbbbo.",
  ".ossssssso.",
  "..ooooooo..",
  "..oo...oo..",
];
const BLINK_ROWS = HERO_ROWS.map((r, i) => (i === 5 ? "obbbbbbbbbo" : r));

const HERO_PAL = { o: "#5a3550", b: "#fff0d9", s: "#ffd0b0", p: "#ff9fb8", e: "#3d2340", w: "#ffffff", m: "#d65a7a" };
const ECHO_PAL = { o: "#2f5f8f", b: "#e4f7ff", s: "#a9dcf5", p: "#9fe0ff", e: "#274a6e", w: "#ffffff", m: "#6aaad6" };

// ---------- Enemy: Clockwork Soot-Puff with brass wind-up key ----------
const ENEMY_ROWS = [
  "....ggg....",
  ".....g.....",
  "..ooooooo..",
  ".offfffffo.",
  "ofwfffffwfo",
  "ofyyfffyyfo",
  "offffffpffo",
  ".offfffffo.",
  "..oo...oo..",
  ".ooo...ooo.",
];
const ENEMY_SQUISH_ROWS = [
  "...........",
  "...........",
  "...........",
  "...........",
  "....ggg....",
  "..ooooooo..",
  ".offfffffo.",
  "ofyyfffyyfo",
  "ooooooooooo",
  "...........",
];
const ENEMY_PAL = { o: "#3b2236", f: "#63466b", w: "#9d7ca8", y: "#ffe45e", p: "#ff8fab", g: "#f5b841" };

// ---------- Tiny sitting kitty next to the Cat House ----------
const KITTY_ROWS = [
  ".o....o.",
  "opo..opo",
  "okkkkkko",
  "okekekko",
  "okkpkkko",
  ".okkkko.",
  ".okkkko.",
  ".oooooo.",
];
const KITTY_PAL = { o: "#5a3550", k: "#ffb86c", p: "#ff8fab", e: "#3d2340" };

// ---------- Medieval Terrain & Architecture ----------
function dirt(v) {
  return make(16, 16, (g) => {
    const r = rng(v * 977 + 11);
    put(g, 0, 0, "#9b6b57", 16, 16);
    for (let i = 0; i < 12; i++) put(g, (r() * 16) | 0, (r() * 16) | 0, "#7e5546");
    for (let i = 0; i < 8; i++) put(g, (r() * 16) | 0, (r() * 16) | 0, "#b98568");
    const sprinkle = ["#ffb3c9", "#b8f0d0", "#fff0a0", "#c9b8ff"];
    for (let i = 0; i < 2; i++) {
      const x = 1 + ((r() * 13) | 0), y = 4 + ((r() * 10) | 0);
      put(g, x, y, sprinkle[(r() * 4) | 0], r() < 0.5 ? 2 : 1, r() < 0.5 ? 1 : 2);
    }
  });
}

function grass(v) {
  return make(16, 16, (g) => {
    for (let x = 0; x < 16; x++) {
      const m = (x + v * 2) % 4;
      const hgt = 4 + (m === 1 || m === 2 ? 1 : 0);
      for (let y = 0; y < hgt; y++) {
        put(g, x, y, y === 0 ? "#d8f7b8" : y < 3 ? "#9be59a" : y < hgt - 1 ? "#62c08a" : "#3e9a74");
      }
    }
    put(g, 3 + v, 1, "#f3ffd9");
    put(g, 11 - v, 1, "#f3ffd9");
  });
}

// B = Medieval Oak & Wrought-Iron Reinforced Block
function medievalOakBlock() {
  return make(16, 16, (g) => {
    put(g, 0, 0, "#4a2c24", 16, 16);
    put(g, 1, 1, "#c98550", 14, 14);
    put(g, 1, 1, "#e8a76a", 14, 2);
    put(g, 1, 5, "#a6683c", 14, 1);
    put(g, 1, 10, "#a6683c", 14, 1);
    put(g, 1, 13, "#8c542e", 14, 2);
    put(g, 1, 1, "#5c5866", 2, 14);
    put(g, 13, 1, "#5c5866", 2, 14);
    put(g, 2, 2, "#ffd24c", 1, 1);
    put(g, 13, 2, "#ffd24c", 1, 1);
    put(g, 2, 13, "#ffd24c", 1, 1);
    put(g, 13, 13, "#ffd24c", 1, 1);
  });
}

// ? = Medieval Treasure Chest (always sits on a block)
function treasureChest(opened) {
  return make(16, 16, (g) => {
    if (opened) {
      put(g, 1, 2, "#4a2c24", 14, 5);
      put(g, 2, 3, "#a6683c", 12, 3);
      put(g, 7, 3, "#f5b841", 2, 3);
      put(g, 1, 7, "#4a2c24", 14, 9);
      put(g, 2, 7, "#ffe45e", 12, 2);
      put(g, 4, 6, "#fff9c2", 3, 2);
      put(g, 9, 6, "#ff6b8b", 2, 2);
      put(g, 2, 9, "#c98550", 12, 6);
      put(g, 2, 9, "#5c5866", 2, 6);
      put(g, 12, 9, "#5c5866", 2, 6);
      put(g, 7, 9, "#f5b841", 2, 2);
      return;
    }

    put(g, 1, 4, "#4a2c24", 14, 12);
    put(g, 2, 5, "#e8a76a", 12, 4);
    put(g, 3, 5, "#f7c892", 10, 1);
    put(g, 2, 10, "#c98550", 12, 5);
    put(g, 2, 14, "#8c542e", 12, 1);
    put(g, 2, 5, "#5c5866", 2, 10);
    put(g, 12, 5, "#5c5866", 2, 10);
    put(g, 2, 9, "#4a2c24", 12, 1);
    put(g, 6, 7, "#f5b841", 4, 4);
    put(g, 7, 8, "#fff4b8", 2, 1);
    put(g, 7, 9, "#4a2c24", 2, 2);
  });
}

// | = Medieval Castle Stone Blocks / Masonry Pillar
function medievalStone(isTop) {
  return make(16, 16, (g) => {
    put(g, 0, 0, "#4d4b59", 16, 16);

    if (isTop) {
      put(g, 1, 1, "#b8b5c4", 14, 4);
      put(g, 1, 1, "#dcd9e6", 14, 1);
      put(g, 7, 1, "#4d4b59", 1, 4);
      put(g, 1, 5, "#6e6b7d", 14, 1);
    } else {
      put(g, 1, 0, "#9e9bad", 14, 5);
      put(g, 1, 0, "#bdbac9", 14, 1);
      put(g, 7, 0, "#4d4b59", 1, 5);
      put(g, 1, 5, "#4d4b59", 14, 1);
    }

    put(g, 1, 6, "#8e8b9e", 14, 4);
    put(g, 1, 6, "#b0adbd", 14, 1);
    put(g, 4, 6, "#4d4b59", 1, 4);
    put(g, 11, 6, "#4d4b59", 1, 4);
    put(g, 1, 10, "#4d4b59", 14, 1);

    put(g, 1, 11, "#9e9bad", 14, 4);
    put(g, 1, 11, "#bdbac9", 14, 1);
    put(g, 8, 11, "#4d4b59", 1, 4);
    put(g, 2, 11, "#7cc48b", 3, 1);
    put(g, 10, 6, "#7cc48b", 2, 1);
  });
}

function spikes() {
  return make(16, 16, (g) => {
    for (let k = 0; k < 2; k++) {
      for (let y = 4; y <= 13; y++) {
        const w = Math.min(4, Math.floor((y - 4) / 2) + 1);
        const left = 8 * k + 4 - w, right = 8 * k + 3 + w;
        for (let x = left; x <= right; x++) {
          const edge = x === left || x === right || y === 4;
          put(g, x, y, edge ? "#a8416b" : x <= 8 * k + 3 ? "#ffc2d1" : "#ff8fab");
        }
      }
      put(g, 8 * k + 3, 7, "#ffffff");
    }
    put(g, 0, 14, "#d9a6c2", 16, 1);
    put(g, 0, 15, "#a8416b", 16, 1);
  });
}

function plate(pressed) {
  return make(16, 16, (g) => {
    put(g, 1, 13, "#9e9bad", 14, 2);
    put(g, 1, 15, "#4d4b59", 14, 1);
    if (pressed) {
      put(g, 3, 12, "#5a3550", 10, 1);
      put(g, 4, 12, "#7be0a0", 8, 1);
    } else {
      put(g, 3, 9, "#5a3550", 10, 4);
      put(g, 4, 9, "#ffd9e3", 8, 1);
      put(g, 4, 10, "#ff8fab", 8, 2);
      put(g, 4, 12, "#d9648a", 8, 1);
    }
  });
}

const HEART = [".X.X.", "XXXXX", ".XXX.", "..X.."];

function door(kind) {
  return make(16, 16, (g) => {
    if (kind === "open") {
      put(g, 4, 0, "rgba(184,240,208,0.3)", 8, 16);
      put(g, 1, 0, "#5c5866", 2, 16);
      put(g, 13, 0, "#5c5866", 2, 16);
      return;
    }
    put(g, 1, 0, "#4a2c24", 14, 16);
    put(g, 2, 0, "#c98550", 12, 16);
    put(g, 3, 0, "#e8a76a", 1, 16);
    put(g, 7, 0, "#8c542e", 1, 16);
    put(g, 11, 0, "#8c542e", 1, 16);
    for (const y of [2, 12]) {
      put(g, 1, y, "#5c5866", 14, 2);
      put(g, 2, y, "#ffd24c", 1, 1);
      put(g, 13, y, "#ffd24c", 1, 1);
    }
    if (kind === "lock") {
      HEART.forEach((row, dy) => [...row].forEach((c, dx) => { if (c === "X") put(g, 6 + dx, 6 + dy, "#ff8fab"); }));
      put(g, 7, 7, "#ffffff");
    }
  });
}

// ---------- Decorations ----------
const FLOWER = ["..p..", ".pyp.", "..p..", "..g..", ".gg..", "..g.."];
const MUSHROOM = [".rrrr.", "rwrrwr", "rrrrrr", ".cccc.", ".cccc."];
const flower = (petal) => fromRows(FLOWER, { p: petal, y: "#fff0a0", g: "#4aa578" });
const mushroom = () => fromRows(MUSHROOM, { r: "#ff6b7a", w: "#ffffff", c: "#fff0d9" });

// ---------- Background ----------
function cloud(scale) {
  const discs = [[8, 9, 6], [16, 6, 7], [25, 9, 6], [17, 10, 6]].map(([x, y, r]) => [x * scale, y * scale + 2, r * scale]);
  return make(Math.round(34 * scale), Math.round(18 * scale), (g) => {
    discs.forEach(([x, y, r]) => disc(g, Math.round(x), Math.round(y) + 1, Math.round(r), "#dfe9fb"));
    discs.forEach(([x, y, r]) => disc(g, Math.round(x), Math.round(y), Math.round(r), "#ffffff"));
  });
}

const MEADOW_BANDS = [[0, "#8fd0f5"], [30, "#a9d9f7"], [52, "#c3e0f8"], [74, "#dbe4fa"], [96, "#f0e3f5"], [118, "#fde2ee"], [140, "#ffe8e1"]];
const HIGH_BANDS = [[0, "#5db4ee"], [28, "#7cc6f4"], [50, "#a2d8f8"], [72, "#cbe6fb"], [96, "#e9eefc"], [120, "#fbe9f3"], [146, "#ffe3dc"]];

function buildSky(bands = MEADOW_BANDS, sx = 262, sy = 38) {
  return make(320, 192, (g) => {
    bands.forEach(([y, c], i) => put(g, 0, y, c, 320, (i + 1 < bands.length ? bands[i + 1][0] : 192) - y));
    for (let i = 0; i < bands.length - 1; i++) {
      const b = bands[i + 1][0];
      for (let y = b - 2; y < b; y++) for (let x = 0; x < 320; x++) if ((x + y) % 2 === 0) put(g, x, y, bands[i + 1][1]);
    }

    for (let a = 0; a < 8; a++) {
      const dx = Math.round(Math.cos((a * Math.PI) / 4) * 19), dy = Math.round(Math.sin((a * Math.PI) / 4) * 19);
      put(g, sx + dx - 1, sy + dy - 1, "#ffe98a", 2, 2);
    }
    disc(g, sx, sy, 14, "#ffe98a");
    disc(g, sx, sy, 12, "#fff4b8");
    put(g, sx - 5, sy - 3, "#c9893a", 1, 2);
    put(g, sx + 4, sy - 3, "#c9893a", 1, 2);
    [[-3, 2], [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3], [3, 2]].forEach(([dx, dy]) => put(g, sx + dx, sy + dy, "#c9893a"));
    put(g, sx - 8, sy + 1, "#ffb3c9", 3, 2);
    put(g, sx + 6, sy + 1, "#ffb3c9", 3, 2);
  });
}

function buildHills() {
  return make(640, 192, (g) => {
    const farY = (x) => Math.round(142 + Math.sin(x * (Math.PI * 2 / 320)) * 8 + Math.sin(x * (Math.PI * 2 / 640) + 1) * 10);
    const nearY = (x) => Math.round(158 + Math.sin(x * (Math.PI * 4 / 320) + 2) * 6 + Math.sin(x * (Math.PI * 2 / 320)) * 8);
    for (let x = 0; x < 640; x++) {
      put(g, x, farY(x), "#dcf7ea");
      put(g, x, farY(x) + 1, "#c4ecd8", 1, 192 - farY(x));
    }
    for (let x = 0; x < 640; x++) {
      put(g, x, nearY(x), "#bdf0d2");
      put(g, x, nearY(x) + 1, "#9ee2bb", 1, 192 - nearY(x));
    }
    const r = rng(7);
    for (let i = 0; i < 16; i++) {
      const x = 12 + ((r() * 610) | 0), rad = 5 + ((r() * 3) | 0), base = nearY(x) + 2;
      put(g, x - 1, base - 8, "#b98568", 2, 9);
      disc(g, x, base - 8 - rad + 1, rad, "#79d6a3");
      disc(g, x - 1, base - 8 - rad, Math.max(2, rad - 3), "#9fe6bd");
    }
  });
}


// ---------- World 2: Glowing crystal caves ----------
const tri = (x, p) => Math.abs(((x % p) / p) * 2 - 1);

function caveRock(v) {
  return make(16, 16, (g) => {
    const r = rng(v * 613 + 5);
    put(g, 0, 0, "#4b3b6e", 16, 16);
    for (let i = 0; i < 14; i++) put(g, (r() * 16) | 0, (r() * 16) | 0, "#3d2f5c");
    for (let i = 0; i < 9; i++) put(g, (r() * 16) | 0, (r() * 16) | 0, "#5e4c86");
    const glints = ["#9fe9ff", "#ffb3e6", "#b8ffe0"];
    if (v % 2 === 0) put(g, 2 + ((r() * 12) | 0), 5 + ((r() * 9) | 0), glints[(r() * 3) | 0]);
  });
}

function caveTop(v) {
  return make(16, 16, (g) => {
    for (let x = 0; x < 16; x++) {
      const m = (x + v * 3) % 5;
      const hgt = 4 + (m === 1 || m === 3 ? 1 : 0);
      for (let y = 0; y < hgt; y++) {
        put(g, x, y, y === 0 ? "#c9fff1" : y < 3 ? "#6fe3c6" : y < hgt - 1 ? "#3fb3a4" : "#2b7f86");
      }
    }
    put(g, 3 + v, 1, "#ffffff");
    put(g, 12 - v, 2, "#ffc2ef");
  });
}

function caveTeeth(v) {
  return make(16, 7, (g) => {
    for (let k = 0; k < 2; k++) {
      const cx = 3 + k * 8 + (v % 2);
      for (let y = 0; y < 6; y++) {
        const w = Math.max(0, 3 - Math.floor(y / 2));
        for (let x = -w; x <= w; x++) put(g, cx + x, y, x === -w ? "#6a5598" : "#4b3b6e");
      }
    }
    if (v === 0) put(g, 3, 6, "#9fe9ff");
  });
}

const CRYSTAL = ["...l...", "..lcl..", "..lcc..", ".lcccd.", ".lccdd.", "lcccddd"];
const crystal = (l, c, d) => fromRows(CRYSTAL, { l, c, d });
const glowShroom = () => fromRows(MUSHROOM, { r: "#6fa8ff", w: "#e6f0ff", c: "#cfc6f5" });

function buildCaveSky() {
  return make(320, 192, (g) => {
    const bands = [[0, "#150f29"], [30, "#1b1434"], [58, "#231a44"], [86, "#2b2054"], [114, "#352761"], [142, "#402f6d"]];
    bands.forEach(([y, c], i) => put(g, 0, y, c, 320, (i + 1 < bands.length ? bands[i + 1][0] : 192) - y));
    for (let i = 0; i < bands.length - 1; i++) {
      const b = bands[i + 1][0];
      for (let y = b - 2; y < b; y++) for (let x = 0; x < 320; x++) if ((x + y) % 2 === 0) put(g, x, y, bands[i + 1][1]);
    }
    // two soft light shafts
    for (const x0 of [60, 190]) {
      for (let y = 0; y < 150; y++) {
        const x = Math.round(x0 + y * 0.35);
        put(g, x, y, "rgba(255,225,255,0.07)", 14, 1);
        put(g, x + 4, y, "rgba(255,225,255,0.05)", 6, 1);
      }
    }
  });
}

function buildCaveFar() {
  return make(640, 192, (g) => {
    const r = rng(21);
    for (let x = 0; x < 640; x++) {
      const topLen = 8 + Math.round(24 * Math.pow(tri(x + 11, 64), 1.5));
      put(g, x, 0, "#241a42", 1, topLen);
      const botH = 10 + Math.round(20 * Math.pow(tri(x + 30, 80), 1.6));
      put(g, x, 192 - botH, "#241a42", 1, botH);
    }
    for (let x = 0; x < 640; x++) {
      const topLen = 4 + Math.round(16 * Math.pow(tri(x + 40, 40), 1.4));
      put(g, x, 0, "#1a1231", 1, topLen);
      const botH = 5 + Math.round(14 * Math.pow(tri(x + 5, 53.333), 1.3));
      put(g, x, 192 - botH, "#1a1231", 1, botH);
    }
    // faraway glowing crystals (repeat every 320px so the loop is seamless)
    const cols = ["#7fe3f5", "#ff9fe0", "#b8ffe0"];
    for (let i = 0; i < 14; i++) {
      const x = (r() * 320) | 0, y = 60 + ((r() * 100) | 0), c = cols[i % 3];
      for (const k of [0, 320]) {
        put(g, x + k, y, c, 1, 3);
        put(g, x + k - 1, y + 1, c);
        put(g, x + k + 1, y + 1, c);
      }
    }
  });
}

// ---------- World 3: Sky battlements ----------
function skyStone(v) {
  return make(16, 16, (g) => {
    const r = rng(v * 311 + 9);
    put(g, 0, 0, "#cfcae6", 16, 16);
    put(g, 0, 7, "#aaa4cc", 16, 1);
    put(g, 0, 15, "#aaa4cc", 16, 1);
    put(g, (4 + v * 3) % 16, 0, "#aaa4cc", 1, 7);
    put(g, (10 + v * 3) % 16, 8, "#aaa4cc", 1, 7);
    for (let i = 0; i < 8; i++) put(g, (r() * 16) | 0, (r() * 16) | 0, "#e6e2f6");
    for (let i = 0; i < 5; i++) put(g, (r() * 16) | 0, (r() * 16) | 0, "#bab5d8");
    if (v === 1) put(g, 5, 11, "#ffc2d6");
    if (v === 2) put(g, 11, 3, "#b8f0d0");
  });
}

function skyTop(v) {
  return make(16, 16, (g) => {
    put(g, 0, 0, "#fbfaff", 16, 2);
    put(g, 0, 2, "#e1ddf3", 16, 2);
    put(g, 0, 4, "#8f88bb", 16, 1);
    for (let x = 0; x < 16; x += 4) put(g, x + (v % 2), 0, "#ffffff", 2, 1);
    put(g, 6 + v, 3, "#ffc2d6");
  });
}

const FLAG = ["pp..", "ppp.", "pp..", "b...", "b...", "b...", "b...", "b..."];
const flag = () => fromRows(FLAG, { p: "#ff8fab", b: "#8c542e" });

function buildSkyFar() {
  return make(640, 192, (g) => {
    const tower = (x, w, h, base, body, shade) => {
      put(g, x, base - h, body, w, h);
      put(g, x + w - 2, base - h, shade, 2, h);
      for (let k = 0; k < w; k += 4) put(g, x + k, base - h - 3, body, 2, 3);
      put(g, x + (w >> 1) - 1, base - h + 6, shade, 2, 4);
      put(g, x + (w >> 1), base - h - 9, "#e0a8c8", 1, 6);
      put(g, x + (w >> 1) + 1, base - h - 9, "#ffb3cf", 3, 2);
    };
    for (const k of [0, 320]) {
      tower(30 + k, 14, 40, 156, "#d3cdef", "#bfb8e4");
      tower(52 + k, 10, 28, 156, "#d3cdef", "#bfb8e4");
      tower(150 + k, 18, 52, 156, "#d3cdef", "#bfb8e4");
      tower(176 + k, 10, 30, 156, "#d3cdef", "#bfb8e4");
      tower(250 + k, 12, 36, 156, "#d3cdef", "#bfb8e4");
    }
    // cloud sea
    const r = rng(33);
    for (let i = 0; i < 26; i++) {
      const x = (i * 13 + ((r() * 9) | 0)) % 320, y = 150 + ((r() * 10) | 0), rad = 9 + ((r() * 6) | 0);
      for (const k of [0, 320]) disc(g, x + k, y + 2, rad, "#e2e8fb");
    }
    for (let i = 0; i < 26; i++) {
      const x = (i * 13 + 6) % 320, y = 160 + ((r() * 10) | 0), rad = 10 + ((r() * 6) | 0);
      for (const k of [0, 320]) disc(g, x + k, y, rad, "#ffffff");
    }
    put(g, 0, 176, "#ffffff", 640, 16);
  });
}

const SPR = {
  hero: fromRows(HERO_ROWS, HERO_PAL),
  heroBlink: fromRows(BLINK_ROWS, HERO_PAL),
  echo: fromRows(HERO_ROWS, ECHO_PAL),
  enemy: fromRows(ENEMY_ROWS, ENEMY_PAL),
  enemySquish: fromRows(ENEMY_SQUISH_ROWS, ENEMY_PAL),
  kitty: fromRows(KITTY_ROWS, KITTY_PAL),
  dirt: [0, 1, 2, 3].map(dirt),
  grass: [0, 1, 2].map(grass),
  brick: medievalOakBlock(),
  mystery: treasureChest(false),
  mysteryUsed: treasureChest(true),
  pipeTop: medievalStone(true),
  pipeBody: medievalStone(false),
  spikes: spikes(),
  plateUp: plate(false),
  plateDown: plate(true),
  door: door("plain"),
  doorLock: door("lock"),
  doorOpen: door("open"),
  flowers: [flower("#ff8fab"), flower("#b8a4ff"), flower("#ffffff")],
  mushroom: mushroom(),
  clouds: [cloud(1), cloud(1.3), cloud(0.8)],
  sky: buildSky(),
  hills: buildHills(),
  rock: [0, 1, 2, 3].map(caveRock),
  caveTop: [0, 1, 2].map(caveTop),
  teeth: [0, 1].map(caveTeeth),
  crystals: [crystal("#e8ffff", "#7fe3f5", "#3a9bc0"), crystal("#ffe8fa", "#ff9fe0", "#c05aa8")],
  glowShroom: glowShroom(),
  caveSky: buildCaveSky(),
  caveFar: buildCaveFar(),
  marble: [0, 1, 2, 3].map(skyStone),
  marbleTop: [0, 1].map(skyTop),
  flag: flag(),
  highSky: buildSky(HIGH_BANDS, 70, 40),
  skyFar: buildSkyFar(),
};

// ==========================================
// 2. Drawing, Scrolling Camera & Medieval Cat House
// ==========================================

const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const infoEl = document.getElementById("info");
const lvlEl = document.getElementById("lvl");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const endEl = document.getElementById("end");
const finalScoreEl = document.getElementById("final-score");
const finalTimeEl = document.getElementById("final-time");

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let facing = 1;
let camX = 0;
let prevCamX = 0;

function formatTime(frames) {
  const totalSec = Math.floor(frames / 60);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const secs = String(totalSec % 60).padStart(2, "0");
  return mins + ":" + secs;
}

const blit = (s, ax, ay) => ctx.drawImage(s, Math.round(ax * 2), Math.round(ay * 2), s.width * 2, s.height * 2);
const A = (x, y, w, h, c) => {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x * 2), Math.round(y * 2), Math.round(w * 2), Math.round(h * 2));
};
const ring = (x, y, w, h, c) => { A(x, y, w, 1, c); A(x, y + h - 1, w, 1, c); A(x, y, 1, h, c); A(x + w - 1, y, 1, h, c); };

const CLOUDS = [
  { s: SPR.clouds[0], x: 30, y: 24, v: 4 },
  { s: SPR.clouds[1], x: 170, y: 52, v: 3 },
  { s: SPR.clouds[2], x: 260, y: 90, v: 5 },
  { s: SPR.clouds[0], x: 100, y: 100, v: 2 },
];
const SPARKLES = [[44, 16], [120, 30], [200, 14], [300, 70], [18, 70], [150, 80]];

const SKY_CLOUDS = [
  { s: SPR.clouds[1], x: 20, y: 18, v: 5 },
  { s: SPR.clouds[0], x: 140, y: 40, v: 7 },
  { s: SPR.clouds[2], x: 250, y: 70, v: 4 },
  { s: SPR.clouds[1], x: 90, y: 96, v: 6 },
  { s: SPR.clouds[0], x: 300, y: 120, v: 8 },
];
const CAVE_GLOW = ["#9fe9ff", "#ffb3e6", "#b8ffe0"];

const themeOf = () => LV[li].theme || "meadow";

function drawBackdrop(theme, camAx, t) {
  if (theme === "cave") {
    ctx.drawImage(SPR.caveSky, 0, 0, 640, 384);
    const shift = (camAx * 0.25) % 320;
    ctx.drawImage(SPR.caveFar, -Math.round(shift * 2), 0, 1280, 384);
    SPARKLES.forEach(([x, y], i) => {
      const bob = calm ? 0 : Math.sin(t / 900 + i * 2.3) * 3;
      ctx.globalAlpha = 0.25 + 0.75 * ((Math.sin(t / 500 + i * 1.7) + 1) / 2);
      A(x, y + bob, 2, 2, CAVE_GLOW[i % 3]);
    });
    ctx.globalAlpha = 1;
    return;
  }
  if (theme === "sky") {
    ctx.drawImage(SPR.highSky, 0, 0, 640, 384);
    const shift = (camAx * 0.2) % 320;
    ctx.drawImage(SPR.skyFar, -Math.round(shift * 2), 0, 1280, 384);
    SKY_CLOUDS.forEach((c) => {
      const cx = (((c.x - camAx * 0.35 + (t * c.v) / 1000) % 400) + 400) % 400 - 60;
      blit(c.s, cx, c.y);
    });
    return;
  }
  ctx.drawImage(SPR.sky, 0, 0, 640, 384);
  const hillShift = (camAx * 0.3) % 320;
  ctx.drawImage(SPR.hills, -Math.round(hillShift * 2), 0, 1280, 384);
  CLOUDS.forEach((c) => {
    const cx = (((c.x - camAx * 0.2 + (t * c.v) / 1000) % 400) + 400) % 400 - 60;
    blit(c.s, cx, c.y);
  });
  SPARKLES.forEach(([x, y], i) => {
    ctx.globalAlpha = 0.2 + 0.8 * ((Math.sin(t / 450 + i * 1.9) + 1) / 2);
    A(x, y - 1, 1, 3, "#ffffff");
    A(x - 1, y, 3, 1, "#ffffff");
  });
  ctx.globalAlpha = 1;
}

// Draws a "#" tile in the style of the current world.
function drawTerrain(theme, c, r, ax, ay) {
  const above = ch(c, r - 1);
  const open = r > 0 && above !== "#";
  if (theme === "cave") {
    blit(SPR.rock[(c * 7 + r * 13) % 4], ax, ay);
    if (open) {
      blit(SPR.caveTop[(c * 5 + r) % 3], ax, ay);
      if (above === ".") {
        const d = (c * 3 + r * 5) % 7;
        if (d === 0) blit(SPR.crystals[0], ax + 4, ay - 6);
        else if (d === 3) blit(SPR.crystals[1], ax + 5, ay - 6);
        else if (d === 5) blit(SPR.glowShroom, ax + 5, ay - 5);
      }
    }
    if (r <= 3 && ch(c, r + 1) === ".") blit(SPR.teeth[c % 2], ax, ay + 16);
    return;
  }
  if (theme === "sky") {
    blit(SPR.marble[(c * 7 + r * 13) % 4], ax, ay);
    if (open) {
      blit(SPR.marbleTop[(c + r) % 2], ax, ay);
      if (above === "." && (c * 3 + r * 5) % 9 === 0) blit(SPR.flag, ax + 6, ay - 8);
    }
    return;
  }
  blit(SPR.dirt[(c * 7 + r * 13) % 4], ax, ay);
  if (open) {
    blit(SPR.grass[(c * 5 + r) % 3], ax, ay);
    if (above === ".") {
      const d = (c * 3 + r * 5) % 7;
      if (d === 0) blit(SPR.flowers[0], ax + 4, ay - 6);
      else if (d === 2) blit(SPR.flowers[1], ax + 9, ay - 6);
      else if (d === 4) blit(SPR.mushroom, ax + 5, ay - 5);
      else if (d === 5) blit(SPR.flowers[2], ax + 6, ay - 6);
    }
  }
}

function drawChar(spr, x, y, dir, camAx) {
  const ax = x / 2 - camAx;
  const ay = y / 2 - 2;
  if (dir > 0) {
    blit(spr, ax, ay);
  } else {
    ctx.save();
    ctx.translate(Math.round((ax + 11) * 2), 0);
    ctx.scale(-1, 1);
    blit(spr, 0, ay);
    ctx.restore();
  }
  return { ax, ay: ay + 2 };
}

function drawEnemies(t, camAx, renderCamX, alpha) {
  enemies.forEach((m) => {
    const mx = m.prevX + (m.x - m.prevX) * alpha;
    const my = m.prevY + (m.y - m.prevY) * alpha;
    const ax = mx / 2 - camAx;
    const ay = my / 2;
    if (ax < -20 || ax > 340) return;
    if (m.dead) {
      blit(SPR.enemySquish, ax, ay);
      return;
    }
    const waddle = !calm && Math.floor(t / 160) % 2 === 0 ? 1 : -1;
    if (waddle > 0) {
      blit(SPR.enemy, ax, ay);
    } else {
      ctx.save();
      ctx.translate(Math.round((ax + 11) * 2), 0);
      ctx.scale(-1, 1);
      blit(SPR.enemy, 0, ay);
      ctx.restore();
    }
  });

  ctx.font = 'bold 14px "Pixelify Sans", monospace';
  ctx.textAlign = "center";
  popups.forEach((p) => {
    const px = Math.round(p.x - renderCamX);
    const py = Math.round(p.y);
    ctx.fillStyle = "#5a3550";
    ctx.fillText(p.text, px + 1, py + 1);
    ctx.fillStyle = "#ffe45e";
    ctx.fillText(p.text, px, py);
  });
}

// Medieval Timber-Framed Cat Cottage at the end of every level
function drawCatHouse(ax, ay, t) {
  const hx = ax - 14;
  const hy = ay - 26;

  // Stone chimney
  A(hx + 31, hy + 2, 5, 11, "#4d4b59");
  A(hx + 32, hy + 3, 3, 9, "#9e9bad");
  A(hx + 30, hy + 1, 7, 2, "#4d4b59");

  // Steep medieval shingle roof with cute cat ears
  A(hx + 4, hy + 10, 36, 10, "#5a3550");
  A(hx + 6, hy + 8, 32, 3, "#5a3550");
  A(hx + 9, hy + 6, 26, 3, "#5a3550");
  A(hx + 5, hy + 11, 34, 8, "#d9648a");
  A(hx + 7, hy + 9, 30, 3, "#ff8fab");
  A(hx + 10, hy + 7, 24, 2, "#ffb3c9");

  // Left & Right Cat Ears on the roof
  A(hx + 8, hy + 2, 6, 6, "#5a3550");
  A(hx + 9, hy + 1, 4, 2, "#5a3550");
  A(hx + 9, hy + 3, 4, 4, "#ff8fab");
  A(hx + 10, hy + 4, 2, 3, "#ffe4ec");

  A(hx + 30, hy + 2, 6, 6, "#5a3550");
  A(hx + 31, hy + 1, 4, 2, "#5a3550");
  A(hx + 31, hy + 3, 4, 4, "#ff8fab");
  A(hx + 32, hy + 4, 2, 3, "#ffe4ec");

  // Medieval half-timbered walls + stone foundation
  A(hx + 6, hy + 19, 32, 23, "#4a2c24");
  A(hx + 7, hy + 20, 30, 17, "#fff4e4");
  A(hx + 7, hy + 20, 2, 17, "#8c542e");
  A(hx + 35, hy + 20, 2, 17, "#8c542e");
  A(hx + 7, hy + 24, 30, 1, "#8c542e");
  // Cobblestone foundation at bottom
  A(hx + 7, hy + 37, 30, 4, "#9e9bad");
  A(hx + 14, hy + 37, 1, 4, "#4d4b59");
  A(hx + 29, hy + 37, 1, 4, "#4d4b59");

  // Golden paw crest above doorway
  A(hx + 20, hy + 21, 4, 3, "#f5b841");
  A(hx + 19, hy + 20, 1, 1, "#f5b841");
  A(hx + 21, hy + 19, 1, 1, "#f5b841");
  A(hx + 23, hy + 19, 1, 1, "#f5b841");
  A(hx + 24, hy + 20, 1, 1, "#f5b841");

  // Cozy arched timber doorway
  A(hx + 16, hy + 27, 12, 14, "#4a2c24");
  A(hx + 17, hy + 28, 10, 13, "#3b2236");
  A(hx + 18, hy + 27, 8, 1, "#3b2236");

  // Mullioned warm window
  A(hx + 9, hy + 26, 5, 5, "#4a2c24");
  A(hx + 10, hy + 27, 3, 3, "#ffe98a");

  // Cute sitting kitty next to the door with wagging tail
  blit(SPR.kitty, hx + 29, hy + 33);
  const tailWag = !calm && Math.floor(t / 280) % 2 === 0 ? 0 : 1;
  A(hx + 36, hy + 37 - tailWag, 2, 2, "#5a3550");
  A(hx + 37, hy + 35 - tailWag, 1, 2, "#ffb86c");

  if (typeof enteringHouse !== "undefined" && enteringHouse > 0) {
    const floatY = Math.round((50 - enteringHouse) * 0.25);
    HEART.forEach((row, dy) =>
      [...row].forEach((c, dx) => {
        if (c === "X") A(hx + 20 + dx, hy - 4 - floatY + dy, 1, 1, "#ff5c8a");
      })
    );
  }
}

function drawEcho(camAx) {
  const n = echo.f.length, cur = (echo.i + n - 1) % n;
  for (let k = 5; k >= 1; k--) {
    if (n <= k * 4) continue;
    const f = echo.f[(cur - k * 4 + n * 10) % n];
    ctx.globalAlpha = 0.06 + (5 - k) * 0.03;
    drawChar(SPR.echo, f.x, f.y, 1, camAx);
  }
  ctx.globalAlpha = 1;
  const f = echo.f[cur], p = echo.f[(cur + n - 1) % n];
  const a = drawChar(SPR.echo, f.x, f.y, f.x < p.x ? -1 : 1, camAx);
  ring(a.ax - 1, a.ay - 1, 13, 13, "rgba(143,211,255,0.4)");
}

function updateHud() {
  const total = score + levelScore;
  timerEl.textContent = formatTime(levelFrames);
  scoreEl.textContent = "Score: " + total;
  lvlEl.textContent = (li + 1) + "/" + LV.length + " " + LV[li].n;
  endEl.hidden = !done;
  if (done) {
    infoEl.textContent = "You reached every Cat House!";
    finalScoreEl.textContent = "Final Score: " + total;
    finalTimeEl.textContent = "Total Time: " + formatTime(totalFrames);
  } else if (enteringHouse > 0) {
    infoEl.textContent = "Level cleared in " + formatTime(levelFrames) + "!";
  } else if (rec) {
    infoEl.textContent = "Recording " + (rec.length / 60).toFixed(1) + " s of " + MAXREC / 60 + " s. Press E to return & loop.";
  } else {
    infoEl.textContent = LV[li].h + (recCount ? "  Echoes recorded: " + recCount + "." : "");
  }
}

function render(alpha = 1) {
  const t = calm ? 0 : performance.now();
  if (P.vx > 0) facing = 1; else if (P.vx < 0) facing = -1;

  const renderCamX = prevCamX + (camX - prevCamX) * alpha;
  const camAx = renderCamX / 2;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;

  const theme = themeOf();
  drawBackdrop(theme, camAx, t);

  const cStart = Math.max(0, Math.floor(renderCamX / T) - 2);
  const cEnd = Math.min(W - 1, Math.ceil((renderCamX + 640) / T) + 2);

  for (let r = 0; r < H; r++) {
    for (let c = cStart; c <= cEnd; c++) {
      const tile = grid[r][c];
      const ax = c * 16 - camAx;
      const ay = r * 16;

      if (tile === "#") {
        drawTerrain(theme, c, r, ax, ay);
      } else if (tile === "B") {
        blit(SPR.brick, ax, ay);
      } else if (tile === "?") {
        blit(hitBlocks.has(c + "," + r) ? SPR.mysteryUsed : SPR.mystery, ax, ay);
      } else if (tile === "|") {
        blit(ch(c, r - 1) !== "|" ? SPR.pipeTop : SPR.pipeBody, ax, ay);
      } else if (tile === "^") {
        blit(SPR.spikes, ax, ay);
      } else if (tile === "D") {
        blit(doorsOpen ? SPR.doorOpen : ch(c, r + 1) === "D" ? SPR.door : SPR.doorLock, ax, ay);
      } else if (tile === "p") {
        const pl = plates.find((p) => p.rect.x === c * T && p.rect.y === r * T + 24);
        blit(pl && pl.on ? SPR.plateDown : SPR.plateUp, ax, ay);
      } else if (tile === "E") {
        drawCatHouse(ax, ay, t);
      }
    }
  }

  drawEnemies(t, camAx, renderCamX, alpha);
  if (echo) drawEcho(camAx);

  if (rec && recOrigin) {
    const ox = recOrigin.x / 2 - camAx;
    const oy = recOrigin.y / 2;
    ctx.globalAlpha = 0.35;
    blit(SPR.echo, ox, oy - 2);
    ctx.globalAlpha = 1;
    ring(ox - 1, oy - 1, 13, 13, "#6ee7ff");
  }

  if (typeof enteringHouse !== "undefined" && enteringHouse > 0) {
    ctx.globalAlpha = Math.max(0, enteringHouse / 50);
  }
  const px = P.prevX + (P.x - P.prevX) * alpha;
  const py = P.prevY + (P.y - P.prevY) * alpha;
  const blink = !calm && t % 3400 < 140;
  const a = drawChar(blink ? SPR.heroBlink : SPR.hero, px, py, facing, camAx);
  ctx.globalAlpha = 1;

  if (rec && (!enteringHouse || enteringHouse <= 0)) {
    ring(a.ax - 2, a.ay - 2, 15, 15, "#ff8fab");
    if (Math.floor(t / 300) % 2 === 0) A(a.ax + 4, a.ay - 8, 3, 3, "#ff5c7a");
  }

  if (theme === "cave") {
    const lx = px - renderCamX + 11, ly = py + 11;
    const glow = ctx.createRadialGradient(lx, ly, 90, lx, ly, 380);
    glow.addColorStop(0, "rgba(12,6,30,0)");
    glow.addColorStop(1, "rgba(12,6,30,0.55)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 640, 384);
  }

  updateHud();
}

function fit() {
  const s = Math.max(1, Math.min(3, Math.floor((innerWidth - 56) / 320)));
  cv.style.width = 320 * s + "px";
  cv.style.height = 192 * s + "px";
}
fit();
addEventListener("resize", fit);