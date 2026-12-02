// Tiny WebAudio synth: one blip per action, no assets, no network.
// Created lazily on the first user gesture; M toggles mute.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function blip(kind) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    const freq = { plant: 520, water: 340, harvest: 760, coin: 880, error: 160, day: 440 }[kind] || 440;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch {
    // Audio is decoration; never break the game.
  }
}
