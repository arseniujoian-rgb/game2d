const MAXREC = 600;   // max recording length in frames (10 s at 60 fps)

let echo = null;      // { f: [{x, y}, ...], i: current frame index }
let rec = null;       // array of frames while recording, otherwise null
let recOrigin = null; // { x, y } exact position where the player pressed E
let recCount = 0;     // how many echoes recorded in this level

function resetEcho() {
  echo = null;
  rec = null;
  recOrigin = null;
  recCount = 0;
}

function echoStep() {
  if (!echo) return null;
  const f = echo.f[echo.i];
  echo.i = (echo.i + 1) % echo.f.length;
  return { x: f.x, y: f.y, w: 22, h: 22 };
}

function echoLoopReset() {
  if (echo) echo.i = 0;
}

function startRec() {
  recOrigin = { x: P.x, y: P.y };
  rec = [{ x: P.x, y: P.y }];
  SFX.recStart();
}

function stopRec() {
  if (rec && rec.length > 5) {
    echo = { f: rec, i: 0 };
    recCount++;
    SFX.recStop();
  }
  if (recOrigin) {
    P.x = recOrigin.x;
    P.y = recOrigin.y;
    P.prevX = recOrigin.x;
    P.prevY = recOrigin.y;
    P.vx = 0;
    P.vy = 0;
    P.on = false;
    P.coy = 0;
    jumpBuf = 0;
  }
  rec = null;
  recOrigin = null;
}

function cancelRec() {
  rec = null;
  recOrigin = null;
}

function recordFrame() {
  if (!rec) return;
  rec.push({ x: P.x, y: P.y });
  if (rec.length >= MAXREC) stopRec();
}