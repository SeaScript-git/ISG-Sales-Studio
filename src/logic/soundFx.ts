let audioCtx: AudioContext | null = null;
let sfxEnabled = true;

function getContext(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delaySec = 0,
  endFreq?: number,
): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    /* ignore Web Audio failures */
  }
}

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

export function playPickup(): void {
  tone(440, 0.09, 'triangle', 0.07, 0, 680);
}

export function playDrop(): void {
  tone(520, 0.08, 'sine', 0.07, 0, 340);
}

export function playDash(): void {
  tone(320, 0.14, 'sawtooth', 0.05, 0, 740);
}

export function playDealClosed(streak: number): void {
  const shift = Math.min(4, Math.max(0, streak - 1)) * 35;
  tone(523 + shift, 0.12, 'triangle', 0.09, 0);
  tone(659 + shift, 0.12, 'triangle', 0.09, 0.08);
  tone(784 + shift, 0.22, 'triangle', 0.1, 0.16);
}

export function playConflict(): void {
  tone(210, 0.18, 'sawtooth', 0.08, 0, 140);
  tone(155, 0.24, 'sawtooth', 0.08, 0.14, 110);
}

export function playTick(): void {
  tone(880, 0.04, 'square', 0.03, 0);
}

export function playVictoryFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    tone(n, 0.24, 'triangle', 0.1, idx * 0.11);
  });
}

export function playElevatorDing(): void {
  tone(880, 0.22, 'sine', 0.08, 0);
  tone(1108.73, 0.35, 'sine', 0.08, 0.14);
}

export function playElevatorAscend(): void {
  tone(220, 0.45, 'triangle', 0.06, 0, 520);
}

export function playEasterEggChime(): void {
  tone(587.33, 0.1, 'sine', 0.08, 0);
  tone(783.99, 0.1, 'sine', 0.08, 0.08);
  tone(1046.5, 0.14, 'triangle', 0.09, 0.16);
  tone(1318.51, 0.26, 'sine', 0.09, 0.25);
}

export function playRubberDuckSqueak(): void {
  tone(920, 0.08, 'sine', 0.09, 0, 1480);
  tone(1380, 0.11, 'sine', 0.08, 0.09, 780);
}
