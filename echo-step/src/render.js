// All drawing code lives here. It only reads game state, never changes it.
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const infoEl = document.getElementById("info");
const lvlEl = document.getElementById("lvl");

let facing = 1; // which way the hero looks (1 = right, -1 = left)

const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

// ---------- Background ----------
function hill(color, base, amp, freq, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, cv.height);
  for (let x = 0; x <= cv.width; x += 8) ctx.lineTo(x, base + Math.sin(x * freq + phase) * amp);
  ctx.lineTo(cv.width, cv.height);
  ctx.fill();
}

function cloud(x, y, s) {
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  [[0, 0, 22], [24, -8, 28], [52, 0, 22], [26, 8, 24]].forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7);
    ctx.fill();
  });
}

function drawSky(t) {
  const g = ctx.createLinearGradient(0, 0, 0, cv.height);
  g.addColorStop(0, "#4aa8ec");
  g.addColorStop(0.7, "#a9ddf7");
  g.addColorStop(1, "#e4f5fd");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);

  ctx.fillStyle = "rgba(255,236,150,0.35)";
  ctx.beginPath(); ctx.arc(540, 80, 46, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffe680";
  ctx.beginPath(); ctx.arc(540, 80, 28, 0, 7); ctx.fill();

  hill("#8fd16a", 300, 24, 0.012, 0);
  hill("#6cbd4f", 335, 18, 0.02, 2);

  // Clouds drift slowly to the right and wrap around.
  [[60, 50, 1, 12], [300, 110, 0.8, 8], [480, 40, 1.2, 15]].forEach(([x, y, s, v]) =>
    cloud(((x + (t * v) / 1000) % (cv.width + 160)) - 80, y, s)
  );
}

// ---------- Tiles ----------
function drawDirt(x, y, c, r) {
  ctx.fillStyle = "#8b5a2e";
  ctx.fillRect(x, y, T, T);
  ctx.fillStyle = "#7a4c25";
  ctx.fillRect(x, y + T - 3, T, 3);
  ctx.fillRect(x + T - 3, y, 3, T);
  const k = (c * 7 + r * 13) % 5;
  ctx.fillStyle = "#6a4120";
  ctx.fillRect(x + 6 + k * 3, y + 14, 4, 3);
  ctx.fillRect(x + 22 - k * 2, y + 22, 3, 3);
  ctx.fillStyle = "#b07a45";
  ctx.fillRect(x + 10, y + 22 + (k % 3), 3, 2);
}

function drawGrass(x, y) {
  ctx.fillStyle = "#58b43a";
  ctx.fillRect(x, y, T, 9);
  ctx.fillStyle = "#7bd45a";
  ctx.fillRect(x, y, T, 3);
  ctx.fillStyle = "#3f8f2a";
  ctx.fillRect(x, y + 9, T, 3);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 8, y + 12);
    ctx.lineTo(x + i * 8 + 4, y + 19);
    ctx.lineTo(x + i * 8 + 8, y + 12);
    ctx.fill();
  }
}

function drawSpikes(x, y) {
  ctx.fillStyle = "#3a3f4a";
  ctx.fillRect(x, y + T - 5, T, 5);
  for (let k = 0; k < 2; k++) {
    const gx = x + k * 16;
    ctx.fillStyle = "#c4cfdc";
    ctx.beginPath(); ctx.moveTo(gx + 1, y + T - 5); ctx.lineTo(gx + 8, y + 12); ctx.lineTo(gx + 15, y + T - 5); ctx.fill();
    ctx.fillStyle = "#7d8a9c";
    ctx.beginPath(); ctx.moveTo(gx + 8, y + 12); ctx.lineTo(gx + 15, y + T - 5); ctx.lineTo(gx + 8, y + T - 5); ctx.fill();
  }
}

function drawPlate(x, y, on) {
  ctx.fillStyle = "#555c69";
  ctx.fillRect(x + 1, y + 27, T - 2, 5);
  if (on) { ctx.shadowColor = "#59d36b"; ctx.shadowBlur = 12; }
  ctx.fillStyle = on ? "#59d36b" : "#f2b632";
  rr(x + 4, y + (on ? 25 : 21), T - 8, on ? 4 : 8, 3);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawDoor(x, y, c, r) {
  if (doorsOpen) {
    ctx.fillStyle = "rgba(120,220,140,0.2)";
    ctx.fillRect(x + 6, y, 20, T);
    ctx.fillStyle = "#3b3f4a";
    ctx.fillRect(x + 4, y, 4, T);
    ctx.fillRect(x + 24, y, 4, T);
    return;
  }
  ctx.fillStyle = "#9a6a38";
  ctx.fillRect(x + 4, y, 24, T);
  ctx.fillStyle = "#7a4f26";
  for (let i = 0; i < 3; i++) ctx.fillRect(x + 10 + i * 7, y, 2, T);
  ctx.fillStyle = "#3b3f4a";
  ctx.fillRect(x + 3, y + 3, 26, 4);
  ctx.fillRect(x + 3, y + T - 7, 26, 4);
  ctx.fillStyle = "#d8dde5";
  [[6, 4], [24, 4], [6, T - 6], [24, T - 6]].forEach(([dx, dy]) => ctx.fillRect(x + dx, y + dy, 2, 2));
  if (ch(c, r + 1) !== "D") {
    ctx.fillStyle = "#ffd24a";
    ctx.beginPath(); ctx.arc(x + 22, y + 15, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#3a2410";
    ctx.fillRect(x + 21, y + 15, 2, 5);
  }
}

function drawFlag(x, y, t) {
  ctx.fillStyle = "#5c3719";
  ctx.fillRect(x + 6, y + T - 4, 14, 4);
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(x + 9, y + 4, 4, T - 6);
  ctx.fillStyle = "#ffd24a";
  ctx.beginPath(); ctx.arc(x + 11, y + 4, 4, 0, 7); ctx.fill();
  const w = Math.sin(t / 180) * 2.5;
  ctx.fillStyle = "#e8453c";
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 7);
  ctx.quadraticCurveTo(x + 20, y + 6 + w, x + 28, y + 11);
  ctx.quadraticCurveTo(x + 20, y + 16 - w, x + 13, y + 17);
  ctx.fill();
}

// ---------- Characters ----------
// b = {x, y} of a 22x22 box. dir = 1 (looking right) or -1 (looking left).
function drawHero(b, dir, isEcho) {
  ctx.save();
  if (isEcho) { ctx.globalAlpha = 0.85; ctx.shadowColor = "#5ac8ff"; ctx.shadowBlur = 14; }
  ctx.fillStyle = isEcho ? "#6fd0ff" : "#e8503a";
  rr(b.x, b.y, 22, 22, 5); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = isEcho ? "#3aa4e0" : "#b83222";
  ctx.fillRect(b.x + 2, b.y + 18, 18, 4);
  // cap
  ctx.fillStyle = isEcho ? "#d6f3ff" : "#f4c542";
  rr(b.x, b.y, 22, 7, [5, 5, 0, 0]); ctx.fill();
  ctx.fillRect(b.x + (dir > 0 ? 12 : -2), b.y + 5, 12, 3);
  // eyes
  ctx.fillStyle = "#fff";
  ctx.fillRect(b.x + 4, b.y + 10, 6, 7);
  ctx.fillRect(b.x + 12, b.y + 10, 6, 7);
  ctx.fillStyle = "#1d2733";
  ctx.fillRect(b.x + (dir > 0 ? 7 : 4), b.y + 12, 3, 4);
  ctx.fillRect(b.x + (dir > 0 ? 15 : 12), b.y + 12, 3, 4);
  ctx.restore();
}

function drawEcho() {
  const n = echo.f.length;
  const cur = (echo.i + n - 1) % n;
  // faint trail of earlier positions
  for (let k = 5; k >= 1; k--) {
    if (n <= k * 4) continue;
    const f = echo.f[(cur - k * 4 + n * 10) % n];
    ctx.globalAlpha = 0.07 + (5 - k) * 0.03;
    ctx.fillStyle = "#6fd0ff";
    rr(f.x, f.y, 22, 22, 5); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const f = echo.f[cur], p = echo.f[(cur + n - 1) % n];
  const dir = f.x > p.x ? 1 : f.x < p.x ? -1 : 1;
  drawHero(f, dir, true);
}

// ---------- Screens and HUD ----------
function drawEndScreen() {
  ctx.fillStyle = "rgba(10,20,40,0.6)";
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = "#f4e4b8";
  rr(120, 110, 400, 164, 16); ctx.fill();
  ctx.strokeStyle = "#b99a5b"; ctx.lineWidth = 4; ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#b8741a";
  ctx.font = "800 40px 'Trebuchet MS', system-ui, sans-serif";
  ctx.fillText("Victory!", cv.width / 2, 170);
  ctx.fillStyle = "#3a2410";
  ctx.font = "600 18px 'Trebuchet MS', system-ui, sans-serif";
  ctx.fillText("All levels cleared", cv.width / 2, 204);
  ctx.fillText("Press R to play again", cv.width / 2, 240);
  ctx.textAlign = "left";
}

function updateHud() {
  lvlEl.textContent = "Level " + (li + 1) + " of " + LV.length + ": " + LV[li].n;
  if (done) infoEl.textContent = "You made it through every level.";
  else if (rec) infoEl.textContent = "Recording " + (rec.length / 60).toFixed(1) + " s of " + MAXREC / 60 + " s. Press E to stop.";
  else infoEl.textContent = LV[li].h + (recCount ? "  Echoes recorded: " + recCount + "." : "");
}

// ---------- Main render ----------
function render() {
  const t = performance.now();
  if (P.vx > 0) facing = 1; else if (P.vx < 0) facing = -1;

  drawSky(t);

  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const tile = grid[r][c], x = c * T, y = r * T;
      if (tile === "#") {
        drawDirt(x, y, c, r);
        if (ch(c, r - 1) !== "#") drawGrass(x, y);
      } else if (tile === "^") drawSpikes(x, y);
      else if (tile === "D") drawDoor(x, y, c, r);
      else if (tile === "p") {
        const pl = plates.find((p) => p.rect.x === x && p.rect.y === y + 24);
        drawPlate(x, y, pl && pl.on);
      } else if (tile === "E") drawFlag(x, y, t);
    }
  }

  if (echo) drawEcho();

  drawHero(P, facing, false);
  if (rec) {
    const pulse = 0.5 + 0.5 * Math.sin(t / 150);
    ctx.strokeStyle = "#5ac8ff"; ctx.lineWidth = 3;
    rr(P.x - 3, P.y - 3, P.w + 6, P.h + 6, 7); ctx.stroke();
    ctx.globalAlpha = 0.4 + 0.6 * pulse;
    ctx.fillStyle = "#ff3b3b";
    ctx.beginPath(); ctx.arc(P.x + 11, P.y - 10, 4, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (done) drawEndScreen();
  updateHud();
}
