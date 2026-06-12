let soundEnabled = false;

/**
 * Enable or disable sound effects.
 */
export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

/**
 * Check if sound effects are enabled.
 */
export function isSoundEnabled(): boolean {
  return soundEnabled;
}

/**
 * Play a keystroke sound effect.
 * Uses Web Audio API to generate a short click sound.
 */
export function playKeystroke(): void {
  if (!soundEnabled) return;
  if (typeof window === "undefined" || !window.AudioContext) return;

  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.value = 800;
    osc.type = "sine";
    gain.gain.value = 0.05;

    osc.start();
    osc.stop(ctx.currentTime + 0.02);

    // Clean up after sound plays
    setTimeout(() => ctx.close(), 100);
  } catch {
    // Audio not available — fail silently
  }
}

/**
 * Play a completion sound effect.
 * Uses Web Audio API to generate a short chime.
 */
export function playComplete(): void {
  if (!soundEnabled) return;
  if (typeof window === "undefined" || !window.AudioContext) return;

  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.value = 523.25; // C5
    osc.type = "sine";
    gain.gain.value = 0.1;

    osc.start();
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.start();
    osc.stop(ctx.currentTime + 0.4);

    setTimeout(() => ctx.close(), 500);
  } catch {
    // Audio not available — fail silently
  }
}
