/**
 * TPSLAY 2026 — Встроенный синтезатор звуковых эффектов церемонии (WebAudio)
 * Работает без внешних MP3-файлов и не зависит от интернета.
 */

const TPSAudio = (() => {
  let ctx = null;
  let unlocked = false;
  let sfxEnabled = true;
  let drumrollTimer = null;

  function ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  async function unlock() {
    const c = ensureContext();
    if (!c) return false;
    try {
      if (c.state === "suspended") await c.resume();
      // Короткий неслышимый импульс для разблокировки звука в TV-браузерах
      const osc = c.createOscillator();
      const gain = c.createGain();
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + 0.02);
      unlocked = true;
      return true;
    } catch {
      return false;
    }
  }

  function setEnabled(flag) {
    sfxEnabled = Boolean(flag);
    if (!sfxEnabled) stopSuspense();
  }

  function isUnlocked() {
    return unlocked;
  }

  function isEnabled() {
    return sfxEnabled;
  }

  function playTone({ freq = 220, endFreq = null, type = "sine", duration = 0.4, volume = 0.14, delay = 0 }) {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function playNoiseHit({ duration = 0.08, volume = 0.09, filterFreq = 1200, delay = 0 }) {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const bufferSize = Math.max(256, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.value = 1.4;
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0);
  }

  function playIntroSting() {
    if (!sfxEnabled) return;
    playTone({ freq: 110, endFreq: 55, type: "triangle", duration: 0.9, volume: 0.24 });
    playTone({ freq: 220, type: "sawtooth", duration: 0.7, volume: 0.06, delay: 0.05 });
    playTone({ freq: 330, type: "sine", duration: 0.9, volume: 0.1, delay: 0.12 });
    playTone({ freq: 440, type: "sine", duration: 1.0, volume: 0.09, delay: 0.2 });
  }

  function playNomineeSwitch() {
    if (!sfxEnabled) return;
    playNoiseHit({ duration: 0.14, volume: 0.07, filterFreq: 900 });
    playTone({ freq: 180, endFreq: 320, type: "sine", duration: 0.18, volume: 0.08 });
  }

  function playLineupChord() {
    if (!sfxEnabled) return;
    playTone({ freq: 98, type: "triangle", duration: 1.1, volume: 0.2 });
    playTone({ freq: 146.83, type: "sine", duration: 1.1, volume: 0.11, delay: 0.04 });
    playTone({ freq: 233.08, type: "sine", duration: 1.0, volume: 0.08, delay: 0.08 });
  }

  function startSuspense() {
    stopSuspense();
    if (!sfxEnabled) return;
    let step = 0;
    drumrollTimer = setInterval(() => {
      if (!sfxEnabled) {
        stopSuspense();
        return;
      }
      step++;
      const accent = step % 4 === 0 ? 0.11 : 0.06;
      const pitch = 900 + Math.min(step * 25, 1100);
      playNoiseHit({ duration: 0.07, volume: accent, filterFreq: pitch });
      if (step % 8 === 1) {
        playTone({ freq: 82 + Math.min(step, 40), type: "triangle", duration: 0.35, volume: 0.12 });
      }
    }, 105);
  }

  function stopSuspense() {
    if (drumrollTimer) {
      clearInterval(drumrollTimer);
      drumrollTimer = null;
    }
  }

  function playWinnerFanfare() {
    stopSuspense();
    if (!sfxEnabled) return;
    // Триумфальный аккорд + быстрое арпеджио
    playTone({ freq: 130.81, type: "triangle", duration: 1.4, volume: 0.22 });
    playTone({ freq: 261.63, type: "sawtooth", duration: 1.2, volume: 0.06, delay: 0.02 });
    playTone({ freq: 329.63, type: "sine", duration: 1.1, volume: 0.12, delay: 0.06 });
    playTone({ freq: 392.0, type: "sine", duration: 1.1, volume: 0.12, delay: 0.12 });
    playTone({ freq: 523.25, type: "sine", duration: 1.35, volume: 0.14, delay: 0.18 });
    playTone({ freq: 659.25, type: "sine", duration: 1.2, volume: 0.1, delay: 0.26 });
    playNoiseHit({ duration: 0.3, volume: 0.12, filterFreq: 1800, delay: 0.01 });
  }

  return {
    unlock,
    setEnabled,
    isUnlocked,
    isEnabled,
    playIntroSting,
    playNomineeSwitch,
    playLineupChord,
    startSuspense,
    stopSuspense,
    playWinnerFanfare
  };
})();
