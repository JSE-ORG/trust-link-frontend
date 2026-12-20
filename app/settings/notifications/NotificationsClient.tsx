"use client";

import { Eye, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import EmailPreview from "@/components/notifications/EmailPreview";
import { Skeleton } from "@/components/ui/Skeleton";
import useWallet from "@/hooks/useWallet";
import {
  getVendorNotificationPreferences,
  patchVendorNotifications,
  VendorNotificationPreferences,
} from "@/lib/api";
import {
  getSoundAlertsEnabled,
  playNotificationChime,
  setSoundAlertsEnabled,
} from "@/lib/notifications";
  isNotificationSoundEnabled,
  playNotificationChime,
  setNotificationSoundEnabled,
} from "@/lib/notificationSound";

type EventKey = keyof VendorNotificationPreferences;

const EVENTS: { key: EventKey; label: string }[] = [
  { key: "funded",    label: "Funded"    },
  { key: "shipped",   label: "Shipped"   },
  { key: "delivered", label: "Delivered" },
  { key: "disputed",  label: "Disputed"  },
  { key: "completed", label: "Completed" },
];

const DEFAULT_PREFS: VendorNotificationPreferences = {
  funded:    { email: false, sms: false },
  shipped:   { email: false, sms: false },
  delivered: { email: false, sms: false },
  disputed:  { email: false, sms: false },
  completed: { email: false, sms: false },
};

export default function NotificationSettingsPage() {
  const { token, connect } = useWallet();
  const [prefs, setPrefs] = useState<VendorNotificationPreferences>(DEFAULT_PREFS);
  const [savedPrefs, setSavedPrefs] = useState<VendorNotificationPreferences>(DEFAULT_PREFS);
  const [loadedToken, setLoadedToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [previewEvent, setPreviewEvent] = useState<EventKey | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    isNotificationSoundEnabled()
  );

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setNotificationSoundEnabled(next);
  };

  // Identifies the latest load; responses from older (superseded or
  // cancelled) loads are ignored so they cannot overwrite current state.
  const latestLoadRef = useRef(0);
  const savingLoadRef = useRef<number | null>(null);

  const isDirty = EVENTS.some(({ key }) =>
    prefs[key].email !== savedPrefs[key].email || prefs[key].sms !== savedPrefs[key].sms,
  );
  const canEdit = !!token && loadedToken === token && !isLoading && !loadError;

  const loadPreferences = useCallback(async (authToken: string) => {
    const loadId = ++latestLoadRef.current;
    setIsLoading(true);
    setLoadError(null);
    setLoadedToken(null);
    setIsSaving(false);
    savingLoadRef.current = null;
    try {
      const next = await getVendorNotificationPreferences(authToken);
      if (loadId === latestLoadRef.current) {
        setPrefs(next);
        setSavedPrefs(next);
        setLoadedToken(authToken);
      }
    } catch {
      if (loadId === latestLoadRef.current) {
        setLoadError("Failed to load notification preferences.");
      }
    } finally {
      if (loadId === latestLoadRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      latestLoadRef.current += 1;
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPreferences(token);
    return () => {
      // Cancel this token's load when the token changes or on unmount.
      latestLoadRef.current += 1;
    };
  }, [token, loadPreferences]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate the persisted browser-local toggle after mount
    setSoundEnabled(getSoundAlertsEnabled());
  }, []);

  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setSoundAlertsEnabled(next);
  }

  function toggle(event: EventKey, channel: "email" | "sms") {
    setPrefs((prev) => ({
      ...prev,
      [event]: { ...prev[event], [channel]: !prev[event][channel] },
    }));
  }

  async function handleSave() {
    if (!token || loadedToken !== token) {
      toast.error("Connect your wallet to save preferences.");
      return;
    }
    if (!canEdit || !isDirty || savingLoadRef.current !== null) return;
    // Toggles replace objects rather than mutate them, so this is the exact
    // snapshot sent even if the user keeps editing while the request is pending.
    const submittedPrefs = prefs;
    const loadId = latestLoadRef.current;
    savingLoadRef.current = loadId;
    setIsSaving(true);
    try {
      await patchVendorNotifications(submittedPrefs, token);
      if (loadId !== latestLoadRef.current) return;
      setSavedPrefs(submittedPrefs);
      toast.success("Notification preferences saved.");
    } catch {
      if (loadId !== latestLoadRef.current) return;
      toast.error("Failed to save preferences. Please try again.");
    } finally {
      if (loadId === latestLoadRef.current) {
        savingLoadRef.current = null;
        setIsSaving(false);
      }
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold text-zinc-950 dark:text-white">
        Notification Preferences
      </h1>
      <p className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
        Choose how you want to be notified for each escrow event.
      </p>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-zinc-200 bg-white px-6 py-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Sound alerts
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Play an audio chime when new escrow notifications arrive.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={playNotificationChime}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Test chime
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Sound alerts"
            onClick={handleToggleSound}
            className={`relative inline-flex h-6 w-11 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
              soundEnabled
                ? "bg-zinc-900 dark:bg-zinc-100"
                : "bg-zinc-200 dark:bg-zinc-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out dark:bg-zinc-900 ${
                soundEnabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        {/* Header row */}
        <div className="grid grid-cols-[1fr_80px_80px_72px] items-center border-b border-zinc-100 px-6 py-3 dark:border-zinc-800">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Event
          </span>
          <span className="text-center text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Email
          </span>
          <span className="text-center text-xs font-semibold uppercase tracking-wide text-zinc-500">
            SMS
          </span>
          <span className="text-center text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Preview
          </span>
        </div>

        {/* Event rows */}
        {!token ? (
          <div className="flex flex-col items-center gap-4 px-6 py-10 text-center" role="status">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Connect your wallet to manage notification preferences.
            </p>
            <button
              type="button"
              onClick={() => void connect()}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              Connect wallet
            </button>
          </div>
        ) : isLoading || (!loadError && loadedToken !== token) ? (
          <div className="space-y-px">
            {EVENTS.map(({ key }) => (
              <div
                key={key}
                className="grid grid-cols-[1fr_80px_80px_72px] items-center px-6 py-4"
              >
                <Skeleton className="h-4 w-24" />
                <div className="flex justify-center">
                  <Skeleton className="h-6 w-11 rounded-full" />
                </div>
                <div className="flex justify-center">
                  <Skeleton className="h-6 w-11 rounded-full" />
                </div>
                <div className="flex justify-center">
                  <Skeleton className="h-6 w-14 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {loadError}
            </p>
            {token && (
              <button
                type="button"
                onClick={() => void loadPreferences(token)}
                className="rounded-2xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Retry
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {EVENTS.map(({ key, label }) => (
              <div
                key={key}
                className="grid grid-cols-[1fr_80px_80px_72px] items-center px-6 py-4"
              >
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {label}
                </span>
                {(["email", "sms"] as const).map((channel) => (
                  <div key={channel} className="flex justify-center">
                    <button
                      role="switch"
                      aria-checked={prefs[key][channel]}
                      aria-label={`${label} ${channel}`}
                      onClick={() => toggle(key, channel)}
                      className={`relative inline-flex h-6 w-11 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                        prefs[key][channel]
                          ? "bg-zinc-900 dark:bg-zinc-100"
                          : "bg-zinc-200 dark:bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out dark:bg-zinc-900 ${
                          prefs[key][channel] ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ))}
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setPreviewEvent(key)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    aria-label={`Preview ${label} email`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Save button */}
        <div className="border-t border-zinc-100 px-6 py-4 dark:border-zinc-800">
          <p role="status" className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
            {canEdit ? (isDirty ? "Unsaved changes" : isSaving ? "Saving preferences…" : "All changes saved") : ""}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={!canEdit || !isDirty || isSaving}
              className="rounded-2xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {isSaving ? "Saving…" : "Save preferences"}
            </button>
            <button
              type="button"
              onClick={() => setPrefs(savedPrefs)}
              disabled={!canEdit || !isDirty || isSaving}
              className="rounded-2xl border border-zinc-200 px-6 py-2.5 text-sm font-semibold text-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300"
            >
              Discard changes
            </button>
          </div>
        </div>
      </div>

      {/* Sound alerts (browser-local, independent of wallet preferences) */}
      <div className="mt-6 rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Sound alerts
            </p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Play a chime when new notifications arrive while the dashboard is open.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Sound alerts"
            onClick={toggleSound}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
              soundEnabled
                ? "bg-zinc-900 dark:bg-zinc-100"
                : "bg-zinc-200 dark:bg-zinc-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out dark:bg-zinc-900 ${
                soundEnabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
        <div className="border-t border-zinc-100 px-6 py-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => playNotificationChime()}
            className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Test chime
          </button>
        </div>
      </div>

      {token && previewEvent && (
        <EmailPreview
          eventKey={previewEvent}
          open={!!previewEvent}
          onOpenChange={(open) => {
            if (!open) setPreviewEvent(null);
          }}
        />
      )}
    </div>
  );
}
