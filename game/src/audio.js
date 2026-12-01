// Sprout & Seasons — tiny synthesized sounds. No audio files: every
// sound is a short WebAudio oscillator blip, so the game stays offline.

let audioCtx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function ensureAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + when;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(gain, t + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    // Sound is decoration; a failure never breaks the game.
  }
}

export const sounds = {
  plant() { tone(320, 0.12, 'triangle', 0.14); tone(210, 0.14, 'triangle', 0.1, 0.05); },
  water() { tone(620, 0.08, 'sine', 0.07); tone(540, 0.08, 'sine', 0.06, 0.07); tone(470, 0.1, 'sine', 0.06, 0.14); },
  harvest() { tone(523, 0.1, 'triangle', 0.13); tone(659, 0.1, 'triangle', 0.13, 0.08); tone(784, 0.16, 'triangle', 0.13, 0.16); },
  coin() { tone(988, 0.09, 'sine', 0.1); tone(1319, 0.14, 'sine', 0.09, 0.07); },
  click() { tone(440, 0.06, 'square', 0.05); },
  season() { tone(392, 0.14, 'triangle', 0.11); tone(523, 0.2, 'triangle', 0.11, 0.12); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'triangle', 0.11, i * 0.16)); },
};
