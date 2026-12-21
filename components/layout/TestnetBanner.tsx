"use client";

import { X } from "lucide-react";
import { startTransition, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useNetwork } from "@/components/providers/NetworkProvider";

const DISMISSED_STORAGE_KEY = "testnet_banner_dismissed";

export default function TestnetBanner() {
  const { t } = useTranslation();
  const { isTestnet } = useNetwork();
  const [dismissed, setDismissed] = useState(false);
  const previousIsTestnet = useRef(isTestnet);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedDismissal =
      window.sessionStorage.getItem(DISMISSED_STORAGE_KEY) === "true";
    startTransition(() => setDismissed(storedDismissal));
  }, []);

  useEffect(() => {
    const wasTestnet = previousIsTestnet.current;
    previousIsTestnet.current = isTestnet;

    if (isTestnet && !wasTestnet) {
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(DISMISSED_STORAGE_KEY);
      }
      startTransition(() => setDismissed(false));
    }
  }, [isTestnet]);

  if (!isTestnet || dismissed) return null;

  const handleDismiss = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(DISMISSED_STORAGE_KEY, "true");
    }
    setDismissed(true);
  };

  return (
    <div
      className="flex items-center justify-center gap-3 bg-yellow-100 px-4 py-2 text-center text-xs font-medium text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200 border-b border-yellow-200 dark:border-yellow-800"
      role="alert"
    >
      <span>
        {t(
          "network.testnetBanner.message",
          "You are on Testnet — funds have no real value"
        )}
      </span>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label={t(
          "network.testnetBanner.dismiss",
          "Dismiss testnet notification"
        )}
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-yellow-800 transition-colors hover:bg-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-700 dark:text-yellow-200 dark:hover:bg-yellow-800/50"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
