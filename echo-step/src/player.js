const GRAVITY = 0.5, SPEED = 3, JUMP = -9.6;

let P;                       // the player: { x, y, w, h, vx, vy, on, coy }
let spawn = { x: 0, y: 0 };  // set by main.js when a level loads
let jumpBuf = 0;             // frames left in which a jump press still counts

function respawn() {
  P = { x: spawn.x, y: spawn.y, w: 22, h: 22, vx: 0, vy: 0, on: false, coy: 0 };
  jumpBuf = 0;
}

// Move the player along one axis ("x" or "y"), pixel by pixel,
// stopping at the first solid tile. Returns true if it hit something.
function movePlayerAxis(axis) {
  let rem = axis === "x" ? P.vx : P.vy;
  const sign = Math.sign(rem);
  while (Math.abs(rem) > 0) {
    const step = Math.abs(rem) < 1 ? rem : sign;
    P[axis] += step;
    if (hit(P.x, P.y, P.w, P.h)) {
      P[axis] -= step;
      return true;
    }
    rem -= step;
  }
  return false;
}

// eb = the echo's box this frame (or null). The echo is a one-way platform.
function updatePlayer(keys, eb) {
  P.vx = ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * SPEED;

  // Coyote time: you can still jump for 6 frames after leaving a ledge.
  P.coy = P.on ? 6 : P.coy - 1;
  if (jumpBuf > 0 && P.coy > 0) {
    P.vy = JUMP;
    P.coy = 0;
    jumpBuf = 0;
  }
  jumpBuf--;

  // Releasing jump early cuts the jump short.
  if (!keys.jump && P.vy < -3) P.vy = -3;
  P.vy = Math.min(P.vy + GRAVITY, 12);

  movePlayerAxis("x");

  const oldY = P.y;
  const falling = P.vy >= 0;
  P.on = false;
  if (movePlayerAxis("y")) {
    if (P.vy > 0) P.on = true;
    P.vy = 0;
  }

  // Land on top of the echo if we fell onto it from above.
  if (
    eb && falling &&
    P.x + P.w > eb.x && P.x < eb.x + eb.w &&
    oldY + P.h <= eb.y + 1 && P.y + P.h >= eb.y
  ) {
    P.y = eb.y - P.h;
    P.vy = 0;
    P.on = true;
  }
}
