let li = 0;          // current level index
let plates = [];     // pressure plates in the current level
let done = false;    // true after the last level
const keys = {};

function load(i) {
  li = i;
  grid = LV[i].m;
  plates = [];
  doorsOpen = false;
  resetEcho();
  grid.forEach((row, r) =>
    [...row].forEach((c, x) => {
      if (c === "P") spawn = { x: x * T + 5, y: (r + 1) * T - 22 };
      if (c === "p") plates.push({ on: false, rect: { x: x * T, y: r * T + 24, w: T, h: 8 } });
    })
  );
  respawn();
}

function die() {
  cancelRec();
  respawn();
}

function nextLevel() {
  cancelRec();
  if (li + 1 < LV.length) load(li + 1);
  else done = true;
}

function update() {
  if (done) return;

  const eb = echoStep();

  // Plates are pressed by the player or the echo; doors need all plates pressed.
  plates.forEach((p) => (p.on = ov(P, p.rect) || (eb && ov(eb, p.rect))));
  doorsOpen = plates.length > 0 && plates.every((p) => p.on);

  // A closing door crushes the player.
  if (hit(P.x, P.y, P.w, P.h)) return die();

  updatePlayer(keys, eb);
  recordFrame();

  if (onSpike(P)) return die();
  if (eb && onSpike(eb)) echoLoopReset();

  let win = false;
  tiles(P, (t, c, r) => {
    if (t === "E" && ov(P, { x: c * T + 4, y: r * T + 4, w: T - 8, h: T - 8 })) win = true;
  });
  if (win) nextLevel();
}

// ---- Input ----
addEventListener("keydown", (e) => {
  const k = e.code;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k)) e.preventDefault();
  if (k === "ArrowLeft" || k === "KeyA") keys.left = true;
  if (k === "ArrowRight" || k === "KeyD") keys.right = true;
  if (k === "Space" || k === "ArrowUp" || k === "KeyW") {
    if (!keys.jump) jumpBuf = 8;
    keys.jump = true;
  }
  if (e.repeat) return;
  if (k === "KeyE" && !done) rec ? stopRec() : startRec();
  if (k === "KeyR") {
    load(done ? 0 : li);
    done = false;
  }
});

addEventListener("keyup", (e) => {
  const k = e.code;
  if (k === "ArrowLeft" || k === "KeyA") keys.left = false;
  if (k === "ArrowRight" || k === "KeyD") keys.right = false;
  if (k === "Space" || k === "ArrowUp" || k === "KeyW") keys.jump = false;
});

// ---- Game loop (fixed 60 updates per second) ----
load(0);
let last = performance.now(), acc = 0;
function loop(t) {
  acc += Math.min(t - last, 100);
  last = t;
  while (acc >= 1000 / 60) {
    update();
    acc -= 1000 / 60;
  }
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
