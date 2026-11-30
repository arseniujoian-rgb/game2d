let score = 0;        // total score accumulated across cleared levels
let levelScore = 0;   // score earned in the current level attempt
let enemies = [];     // patrolling clockwork soot-puffs
let popups = [];      // floating "+100" / "+50" score texts
let stompCombo = 0;   // consecutive stomps without touching the ground

function spawnEnemies(grid) {
  enemies = [];
  popups = [];
  stompCombo = 0;
  grid.forEach((row, r) =>
    [...row].forEach((c, x) => {
      if (c === "M") {
        const sx = x * T + 5;
        const sy = (r + 1) * T - 20;
        enemies.push({
          x: sx,
          y: sy,
          prevX: sx,
          prevY: sy,
          w: 22,
          h: 20,
          vx: -1.1,
          vy: 0,
          on: false,
          dead: false,
          deadTimer: 0,
        });
      }
    })
  );
}

function updateEnemies(prevY) {
  if (P.on) stompCombo = 0;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const m = enemies[i];
    m.prevX = m.x;
    m.prevY = m.y;

    if (m.dead) {
      m.deadTimer--;
      if (m.deadTimer <= 0) enemies.splice(i, 1);
      continue;
    }

    // Apply gravity so enemies never float in mid-air
    m.vy = Math.min(m.vy + GRAVITY, 12);
    m.y += m.vy;
    m.on = false;
    if (hit(m.x, m.y, m.w, m.h)) {
      if (m.vy > 0) {
        m.y = Math.floor((m.y + m.h) / T) * T - m.h;
        m.on = true;
      }
      m.vy = 0;
    }

    // Patrol horizontally once grounded and turn around at walls, spikes, or ledges
    if (m.on) {
      const nextX = m.x + m.vx;
      const frontX = m.vx > 0 ? nextX + m.w + 1 : nextX - 1;
      const hitWall = hit(nextX, m.y, m.w, m.h);
      const hasFloor = hit(frontX, m.y + m.h + 2, 1, 1);
      const hitSpikes = onSpike({ x: nextX, y: m.y, w: m.w, h: m.h });

      if (hitWall || !hasFloor || hitSpikes) {
        m.vx = -m.vx;
      } else {
        m.x = nextX;
      }
    }

    // Check collision with the player
    if (ov(P, m)) {
      const stomped = P.vy >= 0 && prevY + P.h <= m.y + 10;
      if (stomped) {
        m.dead = true;
        m.deadTimer = 22;
        P.y = m.y - P.h;
        P.vy = -7.5;
        stompCombo++;
        SFX.stomp(stompCombo);
        const pts = 100 * stompCombo;
        levelScore += pts;
        popups.push({ x: m.x + m.w / 2, y: m.y - 6, text: "+" + pts, t: 36 });
      } else {
        die();
        return;
      }
    }
  }

  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].y -= 0.6;
    popups[i].t--;
    if (popups[i].t <= 0) popups.splice(i, 1);
  }
}