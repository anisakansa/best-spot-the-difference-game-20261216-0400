// Synthesized sound effects with WebAudio — no audio files, nothing loaded.
// A soft pentatonic chime climbs with the combo, a low thud marks a wrong
// click, and a little arpeggio celebrates a cleared level.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gain) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function soundFind(combo) {
  const step = PENTA[Math.min(combo, PENTA.length - 1)];
  tone(step, 0, 0.28, 'sine', 0.16);
  tone(step * 2, 0.02, 0.18, 'triangle', 0.05);
}

export function soundWrong() {
  tone(146.83, 0, 0.22, 'triangle', 0.14);
  tone(110, 0.03, 0.26, 'sine', 0.12);
}

export function soundHint() {
  tone(1567.98, 0, 0.3, 'sine', 0.07);
  tone(2093, 0.09, 0.34, 'sine', 0.05);
}

export function soundWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.13));
}

export function soundLose() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.11));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
