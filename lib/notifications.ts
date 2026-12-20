import { ESCROW_STATUS_PRESENTATION } from "@/components/escrow/escrow-status";
import type { AppNotification, Escrow } from "@/types";

const STORAGE_KEY = "notifications.read";
const SOUND_ENABLED_KEY = "notification.sound.enabled";

/**
 * Extracts and sorts notification events from a list of escrows by timestamp descending.
 *
 * @param escrows - Array of escrow records containing event history.
 * @returns Sorted array of unread/read-agnostic notification items.
 */
export function deriveNotifications(escrows: Escrow[]): Omit<AppNotification, "read">[] {
  const notifications: Omit<AppNotification, "read">[] = [];

  for (const escrow of escrows) {
    for (const event of escrow.history ?? []) {
      notifications.push({
        id: event.id,
        escrowId: escrow.id,
        escrowItem: escrow.item,
        type: event.status,
        message: event.description,
        timestamp: event.timestamp,
      });
    }
  }

  return notifications.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/**
 * Retrieves the set of read notification IDs from browser local storage.
 * Safe for SSR (returns empty Set on server).
 *
 * @returns Set of read notification ID strings.
 */
export function getReadIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

/**
 * Persists the set of read notification IDs to browser local storage.
 * Safe for SSR (no-op on server).
 *
 * @param ids - Set of read notification ID strings.
 */
export function saveReadIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

/**
 * Reads the persisted "Sound alerts" preference.
 * Safe for SSR (returns false on server or when storage is unavailable).
 *
 * @returns Whether the browser chime is enabled.
 */
export function getSoundAlertsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(SOUND_ENABLED_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * Persists the "Sound alerts" preference.
 * Safe for SSR (no-op on server; storage failures are ignored).
 *
 * @param enabled - Whether the browser chime should play.
 */
export function setSoundAlertsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SOUND_ENABLED_KEY, String(enabled));
  } catch {
    // Storage may be unavailable (e.g. private mode); the toggle just won't persist.
  }
}

/**
 * Plays a short synthesized chime via the Web Audio API.
 * Autoplay and audio-device failures are swallowed so they can never
 * interrupt the notification flow.
 */
export function playNotificationChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioContextCtor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return;
    const context = new AudioContextCtor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, context.currentTime);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.4);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.4);
    oscillator.onended = () => void context.close();
    if (context.state === "suspended") {
      void context.resume().catch(() => undefined);
    }
  } catch {
    // Blocked autoplay or a missing audio device must fail silently.
  }
}

const STATUS_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(ESCROW_STATUS_PRESENTATION).map(([status, pres]) => [status, pres.notificationLabel])
);

/**
 * Returns a human-friendly label corresponding to an escrow status code.
 *
 * @param type - The status code (e.g. "PENDING", "FUNDED").
 * @returns The user-facing label or the original status type if unrecognized.
 */
export function statusLabel(type: string): string {
  return STATUS_LABELS[type] ?? type;
}

/**
 * Formats an ISO timestamp as a relative time string (e.g. "5m ago", "2h ago", "just now").
 *
 * @param timestamp - The ISO date-time string.
 * @returns Formatted relative time string.
 */
export function relativeTime(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
