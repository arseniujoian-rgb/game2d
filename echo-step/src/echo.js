const MAXREC = 600;  // max recording length in frames (10 s at 60 fps)

let echo = null;     // { f: [{x, y}, ...], i: current frame index }
let rec = null;      // array of frames while recording, otherwise null
let recCount = 0;    // how many echoes the player has recorded in this level

function resetEcho() {
  echo = null;
  rec = null;
  recCount = 0;
}

// Returns the echo's box for this frame and advances its loop.
function echoStep() {
  if (!echo) return null;
  const f = echo.f[echo.i];
  echo.i = (echo.i + 1) % echo.f.length;
  return { x: f.x, y: f.y, w: 22, h: 22 };
}

// Used when the echo touches spikes: its loop starts over.
function echoLoopReset() {
  if (echo) echo.i = 0;
}

function startRec() {
  respawn();
  rec = [];
}

function stopRec() {
  // Ignore accidental very short recordings.
  if (rec && rec.length > 20) {
    echo = { f: rec, i: 0 };
    recCount++;
  }
  rec = null;
  respawn();
}

function cancelRec() {
  rec = null;
}

// Call once per frame after the player has moved.
function recordFrame() {
  if (!rec) return;
  rec.push({ x: P.x, y: P.y });
  if (rec.length >= MAXREC) stopRec();
}
