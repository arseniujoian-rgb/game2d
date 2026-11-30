const ENEMY_SPEED = 1.1;

let enemies = [];
let popups = [];
let score = 0;
let levelScore = 0;
let stompCombo = 0;

function spawnEnemies(gridData) {
  enemies = [];
  popups = [];
  stompCombo = 0;
  let dir = -1;
  gridData.forEach((row, r) =>
    [...row].forEach((c, x) => {
      if (c === "M") {
        enemies.push({
          x: x * T + 5,
          y: (r + 1) * T - 20,
          w: 22,
          h: 20,
          vx: ENEMY_SPEED * dir,
          vy: 0,
          dead: false,
          squish: 0,
        });
        dir *= -1;
      }
    })
  );
}

function updateEnemies(prevPlayerY) {
  if (P.on) stompCombo = 0;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const m = enemies[i];

    if (m.dead) {
      m.squish--;
      if (m.squish <= 0) enemies.splice(i, 1);
      continue;
    }

    m.x += m.vx;
    if (hit(m.x, m.y, m.w, m.h)) {
      m.x -= m.vx;
      m.vx = -m.vx;
    } else {
      const frontX = m.vx > 0 ? m.x + m.w + 1 : m.x - 1;
      const footY = m.y + m.h + 2;
      const tileAhead = ch(Math.floor(frontX / T), Math.floor((m.y + m.h - 2) / T));
      if (!hit(frontX, footY, 1, 1) || tileAhead === "^") {
        m.vx = -m.vx;
      }
    }

    m.vy = Math.min(m.vy + GRAVITY, 12);
    m.y += m.vy;
    if (hit(m.x, m.y, m.w, m.h)) {
      m.y -= m.vy;
      m.vy = 0;
    }

    if (m.y > H * T) {
      enemies.splice(i, 1);
      continue;
    }

    if (ov(P, m)) {
      const stomped = P.vy > 0 && prevPlayerY + P.h <= m.y + m.h * 0.65;
      if (stomped) {
        m.dead = true;
        m.squish = 18;
        stompCombo++;
        const pts = 100 * stompCombo;
        levelScore += pts;

        P.y = m.y - P.h;
        P.vy = keys.jump ? JUMP * 0.95 : JUMP * 0.65;
        P.on = false;
        P.coy = 0;

        popups.push({
          x: m.x + m.w / 2,
          y: m.y,
          text: "+" + pts,
          t: 36,
        });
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