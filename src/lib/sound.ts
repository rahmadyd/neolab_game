let audioCtx: AudioContext | null = null;
let musicInterval: ReturnType<typeof setInterval> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.09, "sine", 0.08, 0); // C5
  playTone(659.25, 0.09, "sine", 0.08, 0.06); // E5
  playTone(783.99, 0.14, "sine", 0.08, 0.12); // G5
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  // Gentle encouraging boop, never harsh
  playTone(261.63, 0.13, "triangle", 0.05, 0);
  playTone(220, 0.15, "triangle", 0.04, 0.08);
}

export function playLevelCompleteSound(enabled: boolean, stars: number) {
  if (!enabled) return;
  playTone(523.25, 0.11, "sine", 0.08, 0);
  playTone(659.25, 0.11, "sine", 0.08, 0.09);
  playTone(783.99, 0.14, "sine", 0.08, 0.18);
  if (stars >= 2) {
    playTone(1046.5, 0.24, "sine", 0.09, 0.28);
  }
}

export function playCoinSound(enabled: boolean) {
  if (!enabled) return;
  playTone(987.77, 0.08, "sine", 0.06, 0);
  playTone(1318.51, 0.14, "sine", 0.06, 0.06);
}

export function startGentleMusic(enabled: boolean) {
  stopGentleMusic();
  if (!enabled) return;
  const notes = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 392.0, 329.63];
  let step = 0;
  musicInterval = setInterval(() => {
    playTone(notes[step % notes.length], 0.35, "sine", 0.02, 0);
    step++;
  }, 550);
}

export function stopGentleMusic() {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
}

export function triggerHaptic(
  enabled: boolean,
  pattern: number | number[] = 14
) {
  if (!enabled) return;
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
  }
}
