"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { useNetwork } from "@/components/providers/NetworkProvider";

export const TESTNET_BANNER_DISMISS_KEY = "trustlink.testnet_banner_dismissed";

export default function TestnetBanner() {
  const { isTestnet } = useNetwork();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(TESTNET_BANNER_DISMISS_KEY) === "1");
    } catch {
      // sessionStorage unavailable (private mode) — keep banner visible
    }
  }, []);

  if (!isTestnet || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(TESTNET_BANNER_DISMISS_KEY, "1");
    } catch {
      // sessionStorage unavailable — still hide for this render
    }
  };

  return (
    <div
      className="relative bg-yellow-100 px-4 py-2 text-center text-xs font-medium text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200 border-b border-yellow-200 dark:border-yellow-800"
      role="alert"
    >
      You are on Testnet — funds have no real value
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss testnet banner"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-yellow-800 transition hover:bg-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-800 dark:text-yellow-200 dark:hover:bg-yellow-900/60 dark:focus-visible:ring-yellow-200"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
