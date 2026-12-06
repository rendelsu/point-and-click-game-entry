// Procedural sound for The Fog Bell: every noise is synthesized with WebAudio, so the
// game ships no audio files. The context starts on the first click, as browsers require.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, seconds, type, gain, delay = 0) {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export function playBlip() {
  tone(620, 0.07, 'triangle', 0.05);
}

export function playPickup() {
  tone(523, 0.1, 'triangle', 0.07);
  tone(784, 0.14, 'triangle', 0.07, 0.07);
}

export function playError() {
  tone(165, 0.16, 'square', 0.035);
}

export function playMeow() {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(520, t0);
  osc.frequency.exponentialRampToValueAtTime(760, t0 + 0.12);
  osc.frequency.exponentialRampToValueAtTime(430, t0 + 0.3);
  amp.gain.setValueAtTime(0.03, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + 0.36);
}

export function playBell() {
  tone(196, 2.8, 'sine', 0.16);
  tone(294, 2.2, 'sine', 0.09);
  tone(392, 1.7, 'sine', 0.06);
  tone(523, 1.1, 'sine', 0.035);
  tone(196, 2.8, 'sine', 0.12, 1.4);
  tone(294, 2.0, 'sine', 0.07, 1.4);
}
