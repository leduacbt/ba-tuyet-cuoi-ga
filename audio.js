/* ============================================================
 * audio.js — Retro 8-bit Web Audio Synthesizer
 * Zero external audio files needed!
 * - Comedic chicken "bawk/cluck" + wing whoosh on flap
 * - Crisp coin ding on pipe pass
 * - Sparkling arpeggio on Diamond / Drumstick pickup
 * - Milestone mini-fanfare
 * - Comedic bonk + descending chicken squawk on crash
 * - Optional cheerful 8-bit village melody loop
 * ============================================================ */

window.GAME_AUDIO = (function () {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = false;
  let musicTimer = null;
  let musicStep = 0;

  try {
    const savedSfx = localStorage.getItem('batuyet_sfx');
    if (savedSfx !== null) sfxEnabled = savedSfx === '1';
  } catch (_) {}

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(type, startFreq, endFreq, duration, gainPeak = 0.14, delay = 0) {
    if (!sfxEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t0);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noiseBurst(duration, gainPeak = 0.08, cutoff = 1200, delay = 0) {
    if (!sfxEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const sampleCount = Math.floor(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, t0);
    filter.Q.setValueAtTime(1.4, t0);
    const g = ac.createGain();
    g.gain.setValueAtTime(gainPeak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(ac.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  // Cheerful Vietnamese-pentatonic-inspired 8-bit chiptune loop (C D E G A)
  const MELODY = [
    523.25, 0, 659.25, 587.33, 523.25, 0, 392.00, 0,
    440.00, 523.25, 587.33, 0, 659.25, 0, 523.25, 0,
    783.99, 0, 659.25, 587.33, 659.25, 523.25, 440.00, 0,
    587.33, 523.25, 440.00, 392.00, 523.25, 0, 0, 0,
  ];
  const BASS = [
    130.81, 0, 196.00, 0, 130.81, 0, 196.00, 0,
    110.00, 0, 164.81, 0, 146.83, 0, 196.00, 0,
    130.81, 0, 196.00, 0, 110.00, 0, 164.81, 0,
    146.83, 0, 196.00, 0, 130.81, 0, 130.81, 0,
  ];

  function tickMusic() {
    if (!musicEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const t0 = ac.currentTime;
    const mf = MELODY[musicStep % MELODY.length];
    const bf = BASS[musicStep % BASS.length];
    if (mf > 0) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(mf, t0);
      g.gain.setValueAtTime(0.022, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t0);
      o.stop(t0 + 0.15);
    }
    if (bf > 0) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(bf, t0);
      g.gain.setValueAtTime(0.04, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t0);
      o.stop(t0 + 0.17);
    }
    musicStep++;
  }

  return {
    unlock() {
      ensureCtx();
    },
    isSfxEnabled() {
      return sfxEnabled;
    },
    isMusicEnabled() {
      return musicEnabled;
    },
    toggleSfx() {
      sfxEnabled = !sfxEnabled;
      try { localStorage.setItem('batuyet_sfx', sfxEnabled ? '1' : '0'); } catch (_) {}
      if (sfxEnabled) this.click();
      return sfxEnabled;
    },
    toggleMusic() {
      musicEnabled = !musicEnabled;
      if (musicEnabled) {
        ensureCtx();
        if (musicTimer) clearInterval(musicTimer);
        musicTimer = setInterval(tickMusic, 185);
      } else {
        if (musicTimer) {
          clearInterval(musicTimer);
          musicTimer = null;
        }
      }
      return musicEnabled;
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    pauseMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    resumeMusic() {
      if (musicEnabled && !musicTimer) {
        musicTimer = setInterval(tickMusic, 185);
      }
    },
    click() {
      tone('square', 660, 880, 0.055, 0.07);
    },
    flap() {
      // Hilarious mini chicken cluck + soft wing flap whoosh
      const jitter = 0.92 + Math.random() * 0.16;
      tone('triangle', 320 * jitter, 580 * jitter, 0.085, 0.13);
      tone('square', 470 * jitter, 300 * jitter, 0.06, 0.055, 0.04);
      noiseBurst(0.065, 0.06, 1300);
    },
    score() {
      tone('square', 987.77, 987.77, 0.065, 0.09);
      tone('square', 1318.51, 1318.51, 0.14, 0.09, 0.065);
    },
    pickup(isDiamond) {
      if (isDiamond) {
        tone('square', 880, 880, 0.06, 0.09, 0);
        tone('square', 1174.66, 1174.66, 0.06, 0.09, 0.05);
        tone('square', 1567.98, 1760, 0.16, 0.1, 0.1);
      } else {
        tone('triangle', 587.33, 783.99, 0.08, 0.13, 0);
        tone('square', 987.77, 1174.66, 0.11, 0.09, 0.055);
      }
    },
    milestone() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone('square', n, n, 0.11, 0.075, i * 0.065));
    },
    hit() {
      // Comedic bonk + frantic chicken squawk!
      tone('sawtooth', 240, 85, 0.16, 0.14, 0);
      noiseBurst(0.12, 0.13, 600, 0);
      tone('square', 820, 420, 0.14, 0.09, 0.06);
      tone('square', 640, 220, 0.22, 0.08, 0.18);
    },
    thud() {
      tone('triangle', 120, 45, 0.14, 0.16);
      noiseBurst(0.09, 0.08, 280);
    },
  };
})();
