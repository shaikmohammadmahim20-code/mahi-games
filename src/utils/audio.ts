let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.045,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.04);
}

export const soundFX = {
  choice(enabled: boolean) {
    if (!enabled) return;
    playTone(392, 0.14, 'triangle', 0.032, 0);
    playTone(523.25, 0.16, 'sine', 0.024, 0.05);
  },
  hintFound(enabled: boolean) {
    if (!enabled) return;
    playTone(587.33, 0.18, 'sine', 0.04, 0);
    playTone(783.99, 0.24, 'triangle', 0.035, 0.08);
    playTone(1046.5, 0.32, 'sine', 0.028, 0.16);
  },
  hintChecked(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.11, 'sine', 0.032, 0);
    playTone(659.25, 0.18, 'sine', 0.035, 0.06);
  },
  deductionSolved(enabled: boolean) {
    if (!enabled) return;
    playTone(329.63, 0.28, 'triangle', 0.04, 0);
    playTone(440, 0.32, 'sine', 0.038, 0.09);
    playTone(554.37, 0.36, 'sine', 0.035, 0.18);
    playTone(659.25, 0.45, 'triangle', 0.035, 0.27);
  },
  tensionPulse(enabled: boolean) {
    if (!enabled) return;
    playTone(110, 0.12, 'sine', 0.045, 0);
    playTone(98, 0.18, 'sine', 0.032, 0.15);
  },
  ending(enabled: boolean) {
    if (!enabled) return;
    playTone(261.63, 0.55, 'triangle', 0.035, 0);
    playTone(329.63, 0.55, 'sine', 0.032, 0.12);
    playTone(392, 0.6, 'sine', 0.032, 0.24);
    playTone(523.25, 0.9, 'triangle', 0.032, 0.38);
  },
  wrong(enabled: boolean) {
    if (!enabled) return;
    playTone(185, 0.18, 'sawtooth', 0.02, 0);
    playTone(164.81, 0.26, 'sawtooth', 0.018, 0.11);
  },
};
