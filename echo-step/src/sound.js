// Procedural Web Audio API sound effects & cozy pastel-medieval background music
const SFX = (() => {
  let ctx = null;
  let muted = localStorage.getItem("echoStepMuted") === "true";
  let bgmTimer = null;
  let stepIndex = 0;

  // Cozy music-box melody & bass notes (frequency in Hz, 0 = rest)
  // Tempo: ~135 BPM (each eighth note = 220 ms)
  const MELODY = [
    523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 0,
    493.88, 0, 587.33, 659.25, 523.25, 0, 0, 0,
    440.00, 0, 523.25, 659.25, 587.33, 0, 493.88, 0,
    392.00, 0, 493.88, 587.33, 523.25, 0, 0, 0,
  ];
  const BASS = [
    261.63, 0, 0, 0, 196.00, 0, 0, 0,
    246.94, 0, 0, 0, 261.63, 0, 0, 0,
    220.00, 0, 0, 0, 196.00, 0, 0, 0,
    196.00, 0, 246.94, 0, 261.63, 0, 0, 0,
  ];

  function updateMuteButton() {
    const btn = document.getElementById("mute");
    if (btn) {
      btn.textContent = muted ? "🔇" : "🔊";
      btn.title = muted ? "Unmute sound (M)" : "Mute sound (M)";
    }
  }

  function unlock() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    if (!bgmTimer) {
      bgmTimer = setInterval(tickBgm, 220);
    }
    updateMuteButton();
  }

  // Play a single synthesized tone with optional frequency glide
  function tone(freq, dur, type = "triangle", vol = 0.1, endFreq = null, delay = 0) {
    if (!ctx || muted || ctx.state !== "running") return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function tickBgm() {
    if (!ctx || muted || document.hidden || ctx.state !== "running") return;
    const mNote = MELODY[stepIndex % MELODY.length];
    const bNote = BASS[stepIndex % BASS.length];

    if (mNote > 0) tone(mNote, 0.28, "sine", 0.032);
    if (bNote > 0) tone(bNote, 0.36, "triangle", 0.028);

    stepIndex = (stepIndex + 1) % MELODY.length;
  }

  function toggleMute() {
    unlock();
    muted = !muted;
    localStorage.setItem("echoStepMuted", String(muted));
    updateMuteButton();
  }

  // Unlock audio automatically on first key press or click
  window.addEventListener("keydown", unlock, { passive: true });
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("DOMContentLoaded", () => {
    updateMuteButton();
    const btn = document.getElementById("mute");
    if (btn) btn.addEventListener("click", toggleMute);
  });

  return {
    toggleMute,
    // Crisp upward jump sweep
    jump() {
      tone(190, 0.15, "triangle", 0.11, 480);
    },
    // Shimmering chime when pressing E to place the glowing anchor
    recStart() {
      tone(523.25, 0.12, "sine", 0.10, null, 0);
      tone(783.99, 0.18, "sine", 0.10, null, 0.07);
    },
    // Magical warp arpeggio when pressing E again to snap back & loop
    recStop() {
      tone(783.99, 0.10, "triangle", 0.10, null, 0);
      tone(659.25, 0.10, "triangle", 0.10, null, 0.05);
      tone(1046.50, 0.22, "sine", 0.11, null, 0.10);
    },
    // Bright treasure chest sparkle (+50)
    chest() {
      tone(987.77, 0.09, "square", 0.06, null, 0);
      tone(1318.51, 0.24, "square", 0.06, null, 0.07);
    },
    // Punchy Mario-style stomp with rising pitch on aerial combos
    stomp(combo = 1) {
      const mult = Math.min(1.6, 1 + (combo - 1) * 0.15);
      tone(220 * mult, 0.11, "square", 0.08, 95 * mult, 0);
      tone(330 * mult, 0.12, "triangle", 0.10, 520 * mult, 0.05);
    },
    // Soft castle lock click when pressure plates open the door
    door() {
      tone(440, 0.10, "triangle", 0.09, null, 0);
      tone(659.25, 0.16, "triangle", 0.09, null, 0.08);
    },
    // Descending 8-bit slide on spike/pit/enemy hit
    die() {
      tone(340, 0.14, "sawtooth", 0.07, 220, 0);
      tone(220, 0.26, "sawtooth", 0.07, 90, 0.12);
    },
    // Cozy fanfare when entering the Cat House
    win() {
      tone(523.25, 0.12, "triangle", 0.11, null, 0);
      tone(659.25, 0.12, "triangle", 0.11, null, 0.10);
      tone(783.99, 0.12, "triangle", 0.11, null, 0.20);
      tone(1046.50, 0.32, "triangle", 0.12, null, 0.30);
    },
    // Grand fanfare after beating all 15 levels
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
      notes.forEach((n, i) => {
        tone(n, i === notes.length - 1 ? 0.45 : 0.13, "triangle", 0.12, null, i * 0.12);
      });
    },
  };
})();