"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useState, useSyncExternalStore } from "react";

import NotificationBell from "@/components/notifications/NotificationBell";
import { useNetwork } from "@/components/providers/NetworkProvider";
import { WalletContext } from "@/components/providers/WalletProvider";
import { COMMAND_PALETTE_OPEN_EVENT } from "@/components/ui/CommandPalette";
import ThemeToggle from "@/components/ui/ThemeToggle";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";
import { CORE_NAV, isNavigationActive } from "@/lib/navigation";
import { SESSION_EXPIRED_EVENT, SESSION_KEY } from "@/lib/session";

/**
 * Site navigation bar.
 *
 * CLS notes:
 * - The <header> has an explicit h-14 (56 px) height so the sticky bar never
 *   changes size between the server-rendered shell and after hydration.
 * - The network toggle button has a min-w-[88px] so its width is stable
 *   regardless of whether it shows "Mainnet" (shorter) or "Testnet" (longer).
 * - WalletConnectButton renders a compact variant that strictly preserves the 56px height.
 * - NotificationBell only mounts for authenticated sessions, so it never
 *   shifts the fixed-height header for anonymous visitors.
 */
export default function Navbar() {
  const pathname = usePathname();
  const { toggleNetwork, isMainnet } = useNetwork();
  const wallet = useContext(WalletContext);
  const [hasStoredSession, setHasStoredSession] = useState(false);

  // Mirrors NotificationProvider's session signal: the context token covers
  // sign-in without a reload, while the storage read covers a returning
  // session restored after mount (and re-checks when the session expires).
  useEffect(() => {
    const syncSession = () => {
      setHasStoredSession(Boolean(window.localStorage.getItem(SESSION_KEY)));
    };
    syncSession();
    window.addEventListener(SESSION_EXPIRED_EVENT, syncSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, syncSession);
  }, []);

  const showNotificationBell = Boolean(wallet?.token) || hasStoredSession;
  const isMac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent),
    () => false
  );

  const openCommandPalette = () => {
    window.dispatchEvent(new Event(COMMAND_PALETTE_OPEN_EVENT));
  };

  const shortcutLabel = isMac ? "⌘K" : "Ctrl+K";

  return (
    <header className="sticky top-0 z-50 w-full h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-full items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            aria-label="TrustLink home"
            className="rounded-md font-bold text-zinc-950 dark:text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            TrustLink
          </Link>
        </div>

        <nav
          aria-label="Desktop navigation"
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 md:flex"
        >
          {CORE_NAV.map(({ href, label }) => {
            const active = isNavigationActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:px-3 lg:text-sm ${
                  active
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {showNotificationBell && <NotificationBell />}
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={`Open search (${shortcutLabel})`}
            className="hidden sm:flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-zinc-600 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <Search className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <kbd className="text-xs font-mono">{shortcutLabel}</kbd>
          </button>
          <div className="hidden md:flex items-center">
            <WalletConnectButton variant="navbar" />
          </div>
          <button
            type="button"
            onClick={toggleNetwork}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleNetwork();
              }
            }}
            className="flex items-center gap-2 px-3 py-1 min-w-[88px] rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            role="switch"
            aria-checked={isMainnet}
            aria-label={`Switch to ${isMainnet ? "Testnet" : "Mainnet"}`}
          >
            <span
              className={`h-2 w-2 flex-shrink-0 rounded-full ${
                isMainnet ? "bg-green-500" : "bg-yellow-500"
              }`}
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {isMainnet ? "Mainnet" : "Testnet"}
            </span>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
