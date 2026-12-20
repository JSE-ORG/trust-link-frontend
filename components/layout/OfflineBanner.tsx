"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { startTransition,useEffect, useState } from "react";

export default function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);

  useEffect(() => {
    startTransition(() => setIsOnline(navigator.onLine));

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  async function handleRetry() {
    setIsChecking(true);
    setRetryMessage(null);

    try {
      const response = await fetch("/manifest.webmanifest", { cache: "no-store" });
      if (navigator.onLine && response.ok) {
        setIsOnline(true);
        setRetryMessage(null);
        return;
      }
      setRetryMessage("Still offline. Please check your connection and try again.");
    } catch {
      setRetryMessage("Still offline. Please check your connection and try again.");
    } finally {
      setIsChecking(false);
    }
  }

  if (isOnline) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-wrap items-center justify-center gap-2 bg-red-600 px-4 py-2 text-sm font-medium text-white dark:bg-red-700"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      You are offline. Some features may be unavailable until your connection is restored.
      {retryMessage ? (
        <span className="text-xs font-normal" role="status">
          {retryMessage}
        </span>
      ) : null}
      <button
        type="button"
        onClick={handleRetry}
        disabled={isChecking}
        aria-label="Retry connectivity check"
        className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <RefreshCw className={`h-3 w-3 ${isChecking ? "animate-spin" : ""}`} />
        {isChecking ? "Checking…" : "Retry"}
      </button>
    </div>
  );
}
