let li = 0;
let plates = [];
let done = false;
let enteringHouse = 0;   // frames left while walking into the Cat House
let houseTargetX = 0;
let levelFrames = 0;     // frames elapsed in current level attempt (60 fps)
let totalFrames = 0;     // accumulated frames across cleared levels
const keys = {};

function load(i) {
  li = i;
  grid = LV[i].m;
  W = grid[0].length;
  plates = [];
  doorsOpen = false;
  levelScore = 0;
  levelFrames = 0;
  enteringHouse = 0;
  hitBlocks.clear();
  resetEcho();
  grid.forEach((row, r) =>
    [...row].forEach((c, x) => {
      if (c === "P") spawn = { x: x * T + 5, y: (r + 1) * T - 22 };
      if (c === "p") plates.push({ on: false, rect: { x: x * T, y: r * T + 24, w: T, h: 8 } });
    })
  );
  spawnEnemies(grid);
  respawn();
  camX = Math.max(0, Math.min(Math.max(0, W * T - 640), P.x + P.w / 2 - 250));
  prevCamX = camX;
}

function die() {
  SFX.die();
  cancelRec();
  levelScore = 0;
  levelFrames = 0;
  enteringHouse = 0;
  hitBlocks.clear();
  spawnEnemies(grid);
  respawn();
}

function nextLevel() {
  cancelRec();
  score += levelScore;
  totalFrames += levelFrames;
  levelScore = 0;
  levelFrames = 0;
  enteringHouse = 0;
  if (li + 1 < LV.length) load(li + 1);
  else {
    done = true;
    SFX.victory();
  }
}

function update() {
  prevCamX = camX;
  const maxCam = Math.max(0, W * T - 640);
  const targetCam = Math.max(0, Math.min(maxCam, P.x + P.w / 2 - 250));
  camX += (targetCam - camX) * 0.2;
  if (Math.abs(targetCam - camX) < 0.05) camX = targetCam;

  if (done) return;

  // Walk smoothly into the Cat House doorway before advancing (timer stops here)
  if (enteringHouse > 0) {
    enteringHouse--;
    P.prevX = P.x;
    P.prevY = P.y;
    P.x += (houseTargetX - P.x) * 0.15;
    P.vx = 1;
    if (enteringHouse <= 0) nextLevel();
    return;
  }

  levelFrames++;

  const eb = echoStep();

  const wasOpen = doorsOpen;
  plates.forEach((p) => (p.on = ov(P, p.rect) || (eb && ov(eb, p.rect))));
  doorsOpen = plates.length > 0 && plates.every((p) => p.on);
  if (doorsOpen && !wasOpen) SFX.door();

  if (hit(P.x, P.y, P.w, P.h)) return die();

  const prevY = P.y;
  updatePlayer(keys, eb);
  recordFrame();
  updateEnemies(prevY);

  if (P.y > H * T || onSpike(P)) return die();
  if (eb && (eb.y > H * T || onSpike(eb))) echoLoopReset();

  tiles(P, (t, c, r) => {
    if (t === "E" && ov(P, { x: c * T + 4, y: r * T + 4, w: T - 8, h: T - 8 })) {
      enteringHouse = 50;
      houseTargetX = c * T + 5;
      levelScore += 250;
      SFX.win();
      popups.push({ x: c * T + 16, y: r * T - 24, text: "+250", t: 45 });
    }
  });
}

// ---- Input ----
addEventListener("keydown", (e) => {
  const k = e.code;
  // Loading screen: any normal key starts the game, nothing else is handled yet
  if (!started) {
    if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(k) || k === "Tab") return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k)) e.preventDefault();
    if (!e.repeat) startGame();
    return;
  }
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(k)) e.preventDefault();
  if (k === "ArrowLeft" || k === "KeyA") keys.left = true;
  if (k === "ArrowRight" || k === "KeyD") keys.right = true;
  if (k === "Space" || k === "ArrowUp" || k === "KeyW") {
    if (!keys.jump) jumpBuf = 8;
    keys.jump = true;
  }
  if (e.repeat) return;
  if (k === "KeyE" && !done && enteringHouse === 0) rec ? stopRec() : startRec();
  if (k === "KeyM") SFX.toggleMute();
  if (k === "KeyR") {
    if (done) {
      score = 0;
      totalFrames = 0;
    }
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

// ---- Game loop (fixed 60 Hz logic + smooth frame interpolation) ----
load(0);
const STEP = 1000 / 60;
let last = performance.now(), acc = 0;
function loop(t) {
  let dt = Math.min(t - last, 100);
  last = t;
  // Snap tiny 60Hz vsync jitter so 60fps screens never skip or double-step a frame
  if (Math.abs(dt - STEP) < 1.5) dt = STEP;
  acc += dt;
  if (!started) acc = 0; // game is paused behind the loading screen
  while (acc >= STEP) {
    update();
    acc -= STEP;
  }
  render(acc / STEP);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);