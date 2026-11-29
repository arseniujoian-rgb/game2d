// ==========================================
// 1. Pixel-art assets (SPR)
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

// Build a sprite from rows of characters. "." is transparent.
function fromRows(map, pal) {
  return make(map[0].length, map.length, (g) =>
    map.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) put(g, x, y, pal[c]); }))
  );
}

// ---------- Character: a round bunny with big eyes and pink cheeks ----------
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

// ---------- Terrain ----------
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
    put(g, 1, 13, "#f4dfc8", 14, 2);
    put(g, 1, 15, "#5a3550", 14, 1);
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
      put(g, 1, 0, "#a99cd9", 2, 16);
      put(g, 13, 0, "#a99cd9", 2, 16);
      return;
    }
    put(g, 1, 0, "#5a3550", 14, 16);
    put(g, 2, 0, "#e8a76a", 12, 16);
    put(g, 3, 0, "#f7c892", 1, 16);
    put(g, 7, 0, "#c98550", 1, 16);
    put(g, 11, 0, "#c98550", 1, 16);
    for (const y of [2, 12]) {
      put(g, 1, y, "#a99cd9", 14, 2);
      put(g, 2, y, "#ffffff", 1, 1);
      put(g, 13, y, "#ffffff", 1, 1);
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

function buildBackground() {
  return make(320, 192, (g) => {
    const bands = [[0, "#8fd0f5"], [30, "#a9d9f7"], [52, "#c3e0f8"], [74, "#dbe4fa"], [96, "#f0e3f5"], [118, "#fde2ee"], [140, "#ffe8e1"]];
    bands.forEach(([y, c], i) => put(g, 0, y, c, 320, (i + 1 < bands.length ? bands[i + 1][0] : 192) - y));
    for (let i = 0; i < bands.length - 1; i++) {
      const b = bands[i + 1][0];
      for (let y = b - 2; y < b; y++) for (let x = 0; x < 320; x++) if ((x + y) % 2 === 0) put(g, x, y, bands[i + 1][1]);
    }

    const sx = 262, sy = 38;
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

    const farY = (x) => Math.round(142 + Math.sin(x * 0.03) * 8 + Math.sin(x * 0.012 + 1) * 10);
    const nearY = (x) => Math.round(158 + Math.sin(x * 0.045 + 2) * 6 + Math.sin(x * 0.02) * 8);
    for (let x = 0; x < 320; x++) {
      put(g, x, farY(x), "#dcf7ea");
      put(g, x, farY(x) + 1, "#c4ecd8", 1, 192 - farY(x));
    }
    for (let x = 0; x < 320; x++) {
      put(g, x, nearY(x), "#bdf0d2");
      put(g, x, nearY(x) + 1, "#9ee2bb", 1, 192 - nearY(x));
    }
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const x = 10 + ((r() * 300) | 0), rad = 5 + ((r() * 3) | 0), base = nearY(x) + 2;
      put(g, x - 1, base - 8, "#b98568", 2, 9);
      disc(g, x, base - 8 - rad + 1, rad, "#79d6a3");
      disc(g, x - 1, base - 8 - rad, Math.max(2, rad - 3), "#9fe6bd");
    }
  });
}

const SPR = {
  hero: fromRows(HERO_ROWS, HERO_PAL),
  heroBlink: fromRows(BLINK_ROWS, HERO_PAL),
  echo: fromRows(HERO_ROWS, ECHO_PAL),
  dirt: [0, 1, 2, 3].map(dirt),
  grass: [0, 1, 2].map(grass),
  spikes: spikes(),
  plateUp: plate(false),
  plateDown: plate(true),
  door: door("plain"),
  doorLock: door("lock"),
  doorOpen: door("open"),
  flowers: [flower("#ff8fab"), flower("#b8a4ff"), flower("#ffffff")],
  mushroom: mushroom(),
  clouds: [cloud(1), cloud(1.3), cloud(0.8)],
  bg: buildBackground(),
};

// ==========================================
// 2. Drawing & HUD
// ==========================================

const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const infoEl = document.getElementById("info");
const lvlEl = document.getElementById("lvl");
const endEl = document.getElementById("end");

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let facing = 1; // 1 = looking right, -1 = looking left

const blit = (s, ax, ay) => ctx.drawImage(s, Math.round(ax) * 2, Math.round(ay) * 2, s.width * 2, s.height * 2);
const A = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * 2, y * 2, w * 2, h * 2); };
const ring = (x, y, w, h, c) => { A(x, y, w, 1, c); A(x, y + h - 1, w, 1, c); A(x, y, 1, h, c); A(x + w - 1, y, 1, h, c); };

const CLOUDS = [
  { s: SPR.clouds[0], x: 30, y: 24, v: 4 },
  { s: SPR.clouds[1], x: 170, y: 52, v: 3 },
  { s: SPR.clouds[2], x: 260, y: 90, v: 5 },
  { s: SPR.clouds[0], x: 100, y: 100, v: 2 },
];
const SPARKLES = [[44, 16], [120, 30], [200, 14], [300, 70], [18, 70], [150, 80]];

function drawChar(spr, x, y, dir) {
  const ax = Math.round(x / 2), ay = Math.round(y / 2) - 2;
  if (dir > 0) blit(spr, ax, ay);
  else {
    ctx.save();
    ctx.translate((ax + 11) * 2, 0);
    ctx.scale(-1, 1);
    blit(spr, 0, ay);
    ctx.restore();
  }
  return { ax, ay: ay + 2 };
}

function drawFlag(ax, ay, t) {
  A(ax + 2, ay + 14, 8, 2, "#e8c9a8");
  A(ax + 2, ay + 15, 8, 1, "#c9a583");
  A(ax + 5, ay + 3, 2, 11, "#fff0d9");
  A(ax + 6, ay + 3, 1, 11, "#d9c0a8");
  A(ax + 5, ay, 2, 4, "#ffe45e");
  A(ax + 4, ay + 1, 4, 2, "#ffe45e");
  A(ax + 5, ay + 1, 1, 1, "#fff9c2");
  for (let i = 0; i < 8; i++) {
    const dy = Math.round(Math.sin(t / 220 + i * 0.7) * 1.2);
    const h = 6 - Math.floor(i / 3);
    A(ax + 7 + i, ay + 3 + dy, 1, h, "#ff8fab");
    A(ax + 7 + i, ay + 3 + dy, 1, 1, "#ffc2d1");
    A(ax + 7 + i, ay + 2 + dy + h, 1, 1, "#d9648a");
  }
}

function drawEcho() {
  const n = echo.f.length, cur = (echo.i + n - 1) % n;
  for (let k = 5; k >= 1; k--) {
    if (n <= k * 4) continue;
    const f = echo.f[(cur - k * 4 + n * 10) % n];
    ctx.globalAlpha = 0.06 + (5 - k) * 0.03;
    drawChar(SPR.echo, f.x, f.y, 1);
  }
  ctx.globalAlpha = 1;
  const f = echo.f[cur], p = echo.f[(cur + n - 1) % n];
  const a = drawChar(SPR.echo, f.x, f.y, f.x < p.x ? -1 : 1);
  ring(a.ax - 1, a.ay - 1, 13, 13, "rgba(143,211,255,0.4)");
}

function updateHud() {
  lvlEl.textContent = (li + 1) + "/" + LV.length + " " + LV[li].n;
  endEl.hidden = !done;
  if (done) infoEl.textContent = "You made it through every level.";
  else if (rec) infoEl.textContent = "Recording " + (rec.length / 60).toFixed(1) + " s of " + MAXREC / 60 + " s. Press E to stop.";
  else infoEl.textContent = LV[li].h + (recCount ? "  Echoes recorded: " + recCount + "." : "");
}

function render() {
  const t = calm ? 0 : performance.now();
  if (P.vx > 0) facing = 1; else if (P.vx < 0) facing = -1;

  ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(SPR.bg, 0, 0, 640, 384);

  CLOUDS.forEach((c) => blit(c.s, ((c.x + (t * c.v) / 1000) % 400) - 60, c.y));
  SPARKLES.forEach(([x, y], i) => {
    ctx.globalAlpha = 0.2 + 0.8 * ((Math.sin(t / 450 + i * 1.9) + 1) / 2);
    A(x, y - 1, 1, 3, "#ffffff");
    A(x - 1, y, 3, 1, "#ffffff");
  });
  ctx.globalAlpha = 1;

  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const tile = grid[r][c], ax = c * 16, ay = r * 16;
      if (tile === "#") {
        blit(SPR.dirt[(c * 7 + r * 13) % 4], ax, ay);
        if (ch(c, r - 1) !== "#") {
          blit(SPR.grass[(c * 5 + r) % 3], ax, ay);
          if (ch(c, r - 1) === ".") {
            const d = (c * 3 + r * 5) % 7;
            if (d === 0) blit(SPR.flowers[0], ax + 4, ay - 6);
            else if (d === 2) blit(SPR.flowers[1], ax + 9, ay - 6);
            else if (d === 4) blit(SPR.mushroom, ax + 5, ay - 5);
            else if (d === 5) blit(SPR.flowers[2], ax + 6, ay - 6);
          }
        }
      } else if (tile === "^") blit(SPR.spikes, ax, ay);
      else if (tile === "D") blit(doorsOpen ? SPR.doorOpen : ch(c, r + 1) === "D" ? SPR.door : SPR.doorLock, ax, ay);
      else if (tile === "p") {
        const pl = plates.find((p) => p.rect.x === c * T && p.rect.y === r * T + 24);
        blit(pl && pl.on ? SPR.plateDown : SPR.plateUp, ax, ay);
      } else if (tile === "E") drawFlag(ax, ay, t);
    }
  }

  if (echo) drawEcho();

  const blink = !calm && t % 3400 < 140;
  const a = drawChar(blink ? SPR.heroBlink : SPR.hero, P.x, P.y, facing);
  if (rec) {
    ring(a.ax - 2, a.ay - 2, 15, 15, "#ff8fab");
    if (Math.floor(t / 300) % 2 === 0) A(a.ax + 4, a.ay - 8, 3, 3, "#ff5c7a");
  }

  updateHud();
}

// Scale the canvas by a whole number so pixels stay perfectly square.
function fit() {
  const s = Math.max(1, Math.min(3, Math.floor((innerWidth - 56) / 320)));
  cv.style.width = 320 * s + "px";
  cv.style.height = 192 * s + "px";
}
fit();
addEventListener("resize", fit);