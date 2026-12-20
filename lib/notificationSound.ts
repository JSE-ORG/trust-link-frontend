/**
 * Lightweight Web Audio API notification chime and preference helpers.
 */

export const NOTIFICATION_SOUND_KEY = "notification.sound.enabled" as const;

export function isNotificationSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(NOTIFICATION_SOUND_KEY) === "true";
  } catch {
    return false;
  }
}

export function setNotificationSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTIFICATION_SOUND_KEY, String(enabled));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Plays a short two-tone chime using the Web Audio API.
 * Fails silently if the browser blocks autoplay or lacks AudioContext support.
 */
export function playNotificationChime(): void {
  if (typeof window === "undefined") return;

  const AudioCtx =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.11;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.26);
    });

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Gracefully ignore autoplay or Web Audio errors
  }
}
