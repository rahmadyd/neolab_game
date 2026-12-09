let audioCtx: AudioContext | null = null;

export type MusicTrackId = "landing" | "game";

interface MusicTrack {
  intervalMs: number;
  notes: number[];
  bassNotes: number[];
  noteDuration: number;
  gain: number;
  wave: OscillatorType;
}

const MUSIC_TRACKS: Record<MusicTrackId, MusicTrack> = {
  landing: {
    intervalMs: 520,
    notes: [
      523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33,
      698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 392.0,
    ],
    bassNotes: [130.81, 110.0, 87.31, 98.0],
    noteDuration: 0.62,
    gain: 0.016,
    wave: "sine",
  },
  game: {
    intervalMs: 300,
    notes: [
      440.0, 523.25, 659.25, 523.25, 587.33, 698.46, 880.0, 698.46, 659.25,
      783.99, 987.77, 783.99, 587.33, 698.46, 880.0, 659.25,
    ],
    bassNotes: [110.0, 98.0, 87.31, 98.0],
    noteDuration: 0.26,
    gain: 0.018,
    wave: "triangle",
  },
};

let musicInterval: ReturnType<typeof setInterval> | null = null;
let activeTrackId: MusicTrackId | null = null;
let musicStep = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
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
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0,
  requireRunning = false
) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (requireRunning && ctx.state !== "running") return;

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
  } catch {}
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

export function resumeAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  } catch {}
}

export function startBackgroundMusic(trackId: MusicTrackId) {
  if (musicInterval && activeTrackId === trackId) return;
  stopBackgroundMusic();
  activeTrackId = trackId;
  musicStep = 0;
  resumeAudio();

  const track = MUSIC_TRACKS[trackId];
  const tick = () => {
    const note = track.notes[musicStep % track.notes.length];
    playTone(note, track.noteDuration, track.wave, track.gain, 0, true);
    if (musicStep % 4 === 0) {
      const bass =
        track.bassNotes[Math.floor(musicStep / 4) % track.bassNotes.length];
      playTone(
        bass,
        track.noteDuration * 2.5,
        "sine",
        track.gain * 0.9,
        0,
        true
      );
    }
    musicStep++;
  };

  tick();
  musicInterval = setInterval(tick, track.intervalMs);
}

export function stopBackgroundMusic() {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  activeTrackId = null;
  musicStep = 0;
}

export function triggerHaptic(
  enabled: boolean,
  pattern: number | number[] = 14
) {
  if (!enabled) return;
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(pattern);
    }
  } catch {}
}
