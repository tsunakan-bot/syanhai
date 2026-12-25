import { state } from "./state.js";

let audioCtx = null;

function getContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, type, duration, delay = 0, volume = 0.15) {
  if (state.isMuted) return;
  const ctx = getContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

  gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

export const sound = {
  select() {
    playTone(520, "sine", 0.08, 0, 0.12);
  },
  match() {
    playTone(587.33, "triangle", 0.12, 0, 0.18);    // D5
    playTone(880.00, "triangle", 0.18, 0.08, 0.18); // A5
  },
  item() {
    playTone(440, "sine", 0.1, 0, 0.15);
    playTone(660, "sine", 0.15, 0.07, 0.15);
  },
  boss() {
    playTone(130.81, "sawtooth", 0.35, 0, 0.2);    // C3
    playTone(123.47, "sawtooth", 0.45, 0.25, 0.2); // B2
  },
  clear() {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6
    notes.forEach((n, idx) => playTone(n, "triangle", 0.25, idx * 0.1, 0.2));
  },
  gameOver() {
    const notes = [392.00, 349.23, 329.63, 261.63]; // G4 F4 E4 C4
    notes.forEach((n, idx) => playTone(n, "sawtooth", 0.25, idx * 0.15, 0.15));
  }
};

