// Willowmere Garden — tiny WebAudio synth. No audio files, everything is
// oscillator blips made at runtime. Silent until the first user gesture.
const WGAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (e) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (when || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (when || 0);
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.08, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 2400;
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(t0);
  }

  return {
    unlock: ensure,
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () {
      return muted;
    },
    plant: function () {
      tone(220, 0.12, 'triangle', 0.10);
      tone(330, 0.14, 'triangle', 0.08, 0.06);
    },
    till: function () {
      noise(0.12, 0.10);
      tone(140, 0.10, 'triangle', 0.07);
    },
    water: function () {
      noise(0.35, 0.09);
      tone(520, 0.18, 'sine', 0.05, 0.05);
      tone(660, 0.18, 'sine', 0.04, 0.14);
    },
    harvest: function () {
      tone(523, 0.12, 'triangle', 0.10);
      tone(659, 0.12, 'triangle', 0.10, 0.07);
      tone(784, 0.18, 'triangle', 0.10, 0.14);
    },
    coin: function () {
      tone(988, 0.10, 'sine', 0.09);
      tone(1319, 0.22, 'sine', 0.09, 0.07);
    },
    error: function () {
      tone(160, 0.16, 'square', 0.05);
    },
    day: function () {
      tone(392, 0.14, 'triangle', 0.08);
      tone(523, 0.20, 'triangle', 0.08, 0.10);
    },
    rain: function () {
      noise(0.5, 0.05);
    },
  };
})();
