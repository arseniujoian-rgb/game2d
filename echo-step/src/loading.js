// Loading screen: waits for the pixel font, fills a progress bar, then
// waits for any key / click so the browser lets the audio start.
let started = false;   // main.js only runs game logic once this is true
let loadReady = false; // the loading bar is full and the game can be started

(function () {
  const box = document.getElementById("loading");
  const fill = document.getElementById("load-fill");
  const msg = document.getElementById("load-msg");
  const tip = document.getElementById("load-tip");
  const bar = box.querySelector(".bar");
  const bunny = document.getElementById("load-bunny");

  // Little hero sprite (already built by render.js)
  bunny.getContext("2d").drawImage(SPR.hero, 0, 0);

  const TIPS = [
    "Tip: press E to drop an anchor and start recording your echo.",
    "Tip: your echo can hold a pressure plate while you walk through the gate.",
    "Tip: stomp soot-puffs in mid-air to chain combo points.",
    "Tip: jump just after leaving a ledge, you get a little coyote time.",
    "Tip: you can open treasure chests from any side.",
  ];
  tip.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];

  const STAGES = [
    [0, "Winding clockwork soot-puffs…"],
    [0.35, "Polishing the crystal caves…"],
    [0.7, "Fluffing the clouds…"],
    [0.92, "Waking up the kitty…"],
  ];

  let fontsReady = false;
  const fontsDone = () => { fontsReady = true; };
  if (document.fonts && document.fonts.ready) {
    // Never wait forever (e.g. when the Google font can't be reached offline)
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]).then(fontsDone, fontsDone);
  } else {
    fontsDone();
  }

  const MIN_MS = 1500;
  const t0 = performance.now();

  function setProgress(p) {
    const pct = Math.round(p * 20) * 5; // chunky 5% steps to match the pixel look
    fill.style.width = pct + "%";
    bar.setAttribute("aria-valuenow", String(pct));
    let label = STAGES[0][1];
    STAGES.forEach(([from, text]) => { if (p >= from) label = text; });
    msg.textContent = label;
  }

  function tick(now) {
    const lin = Math.min((now - t0) / MIN_MS, 1);
    const eased = 1 - Math.pow(1 - lin, 2);
    const p = fontsReady ? eased : Math.min(eased, 0.9);
    setProgress(p);
    if (p >= 1) {
      loadReady = true;
      box.classList.add("ready");
      msg.textContent = "Press any key or click to start";
      return;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  window.startGame = function () {
    if (started || !loadReady) return;
    started = true;
    box.classList.add("out");
    setTimeout(() => { box.hidden = true; }, 320);
  };

  box.addEventListener("pointerdown", () => window.startGame());
})();