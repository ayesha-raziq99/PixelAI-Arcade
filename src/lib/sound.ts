// Pure Web Audio API 8-bit chiptune sound effect synthesizer

export type SfxName =
  | 'click'
  | 'coin'
  | 'correct'
  | 'wrong'
  | 'run'
  | 'levelUp'
  | 'achievement'
  | 'start';

const SOUND_PREF_KEY = 'pixelai_sound_enabled';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

try {
  const stored = window.localStorage.getItem(SOUND_PREF_KEY);
  if (stored !== null) {
    soundEnabled = stored === 'true';
  }
} catch {
  // ignore storage errors
}

function getContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  startTime: number,
  type: OscillatorType = 'square',
  gainPeak = 0.08,
  endFreq?: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
  }
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, String(next));
  } catch {
    // ignore storage errors
  }
  if (next) {
    playSfx('click');
  }
}

export function playSfx(name: SfxName): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  switch (name) {
    case 'click':
      playTone(ctx, 560, 0.055, now, 'square', 0.045, 720);
      break;
    case 'start':
      playTone(ctx, 523.25, 0.08, now, 'square', 0.07);
      playTone(ctx, 659.25, 0.08, now + 0.07, 'square', 0.07);
      playTone(ctx, 783.99, 0.08, now + 0.14, 'square', 0.07);
      playTone(ctx, 1046.5, 0.2, now + 0.21, 'triangle', 0.09);
      break;
    case 'coin':
      playTone(ctx, 987.77, 0.07, now, 'square', 0.07);
      playTone(ctx, 1318.51, 0.18, now + 0.065, 'square', 0.07);
      break;
    case 'correct':
      playTone(ctx, 587.33, 0.08, now, 'square', 0.065);
      playTone(ctx, 783.99, 0.08, now + 0.08, 'square', 0.065);
      playTone(ctx, 1174.66, 0.18, now + 0.16, 'triangle', 0.09);
      break;
    case 'wrong':
      playTone(ctx, 260, 0.12, now, 'sawtooth', 0.07, 180);
      playTone(ctx, 185, 0.22, now + 0.11, 'sawtooth', 0.07, 110);
      break;
    case 'run':
      playTone(ctx, 320, 0.06, now, 'square', 0.05, 640);
      playTone(ctx, 480, 0.06, now + 0.06, 'square', 0.05, 960);
      break;
    case 'levelUp': {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, idx) => {
        playTone(ctx, n, idx === notes.length - 1 ? 0.34 : 0.085, now + idx * 0.08, 'square', 0.075);
      });
      break;
    }
    case 'achievement': {
      const notes = [659.25, 880, 987.77, 1318.51];
      notes.forEach((n, idx) => {
        playTone(ctx, n, idx === notes.length - 1 ? 0.3 : 0.08, now + idx * 0.07, 'triangle', 0.09);
      });
      break;
    }
  }
}
