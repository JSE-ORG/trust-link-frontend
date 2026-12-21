"use client";

import { ChevronDown, Copy, ExternalLink, LogOut, Wallet } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { NetworkContext } from "@/components/providers/NetworkProvider";
import { Skeleton } from "@/components/ui/Skeleton";
import useWallet from "@/hooks/useWallet";
import { getStellarExpertAccountUrl, getStellarExpertUrl } from "@/lib/explorer";
import { isFreighterInstalled } from "@/lib/stellar/freighter";
import { truncateAddress } from "@/utils/truncateAddress";

export interface WalletConnectButtonProps {
  /**
   * Rendering style:
   * - "default": Standard larger button with generous padding for hero/step cards.
   * - "navbar": Compact variant aligned for fixed h-14 (56px) navigation headers without CLS.
   */
  variant?: "default" | "navbar";
  className?: string;
}

export default function WalletConnectButton({
  variant = "default",
  className = "",
}: WalletConnectButtonProps) {
  const {
    isConnected,
    publicKey,
    isInstalled,
    connect,
    disconnect,
    isLoading,
    walletReady,
    error,
  } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<"first" | "last" | null>(null);
  const networkContext = useContext(NetworkContext);

  const isNavbar = variant === "navbar";

  const handleCopyAddress = async () => {
    if (!publicKey) return;
    try {
      await navigator.clipboard.writeText(publicKey);
      toast.success("Address copied to clipboard");
    } catch {
      toast.error("Failed to copy address");
    }
  };

  const explorerUrl = publicKey
    ? getStellarExpertAccountUrl(publicKey, networkContext?.network)
    : "";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !pendingFocusRef.current) return;
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length > 0) {
      const target =
        pendingFocusRef.current === "last" ? items[items.length - 1] : items[0];
      target.focus();
    }
    pendingFocusRef.current = null;
  }, [isOpen]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      pendingFocusRef.current = "first";
      setIsOpen(true);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      pendingFocusRef.current = "last";
      setIsOpen(true);
    } else if ((event.key === "Enter" || event.key === " ") && !isOpen) {
      pendingFocusRef.current = "first";
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
        items[nextIndex].focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prevIndex =
          currentIndex >= 0
            ? (currentIndex - 1 + items.length) % items.length
            : items.length - 1;
        items[prevIndex].focus();
        break;
      }
      case "Home": {
        event.preventDefault();
        items[0].focus();
        break;
      }
      case "End": {
        event.preventDefault();
        items[items.length - 1].focus();
        break;
      }
      case "Escape": {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
        break;
      }
      case "Tab": {
        setIsOpen(false);
        break;
      }
    }
  };

  if (!walletReady) {
    return (
      <Skeleton
        className={isNavbar ? "h-8 w-28 rounded-full" : "h-10 w-40 rounded-full"}
        aria-hidden
      />
    );
  }

  const FREIGHTER_INSTALL_URL = "https://www.freighter.app/";

  const handleConnectClick = async () => {
    const installed = await isFreighterInstalled();
    if (!installed) {
      toast.error("Freighter wallet extension is not installed.", {
        action: {
          label: "Install Freighter",
          onClick: () => {
            window.open(FREIGHTER_INSTALL_URL, "_blank", "noopener,noreferrer");
          },
        },
      });
      return;
    }
    await connect();
  };

  if (!isInstalled) {
    if (isNavbar) {
      return (
        <a
          href={FREIGHTER_INSTALL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex h-8 items-center gap-1.5 rounded-full bg-warning px-3 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 ${className}`}
        >
          <ExternalLink size={14} />
          Install Freighter
        </a>
      );
    }

    return (
      <div className={`inline-flex flex-col items-start gap-2 ${className}`}>
        <a
          href={FREIGHTER_INSTALL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-warning px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
        >
          <ExternalLink size={16} />
          Install Freighter
        </a>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Freighter browser extension is required to connect your Stellar wallet.
        </p>
      </div>
    );
  }

  if (!isConnected) {
    if (isLoading) {
      return (
        <Skeleton
          className={isNavbar ? "h-8 w-28 rounded-full" : "h-11 w-40 rounded-full"}
          aria-hidden
        />
      );
    }

    return (
      <button
        type="button"
        onClick={handleConnectClick}
        className={
          isNavbar
            ? `inline-flex h-8 items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer ${className}`
            : `inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-900 cursor-pointer ${className}`
        }
      >
        <Wallet size={isNavbar ? 14 : 18} />
        Connect Wallet
      </button>
    );
  }

  const truncated = publicKey ? truncateAddress(publicKey, 4, 4) : "Connected";

  return (
    <div className={`relative inline-flex ${className}`} ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        className={
          isNavbar
            ? "inline-flex h-8 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 text-xs font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            : "inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
        }
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="h-2 w-2 rounded-full bg-green-500 shrink-0" aria-hidden="true" />
        <span>{truncated}</span>
        <ChevronDown
          size={isNavbar ? 14 : 16}
          className={isOpen ? "rotate-180 transition-transform" : "transition-transform"}
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          aria-orientation="vertical"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950 z-50"
        >
          <div className="space-y-1 p-3">
            <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Account</p>
            <p
              className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100"
              title={publicKey ?? ""}
            >
              {publicKey}
            </p>
            {error ? <p className="text-xs text-destructive">{error.message}</p> : null}
          </div>
          <div className="border-t border-zinc-100 dark:border-zinc-800 p-1 space-y-0.5">
            <button
              type="button"
              onClick={async () => {
                if (!publicKey) return;
                try {
                  await navigator.clipboard.writeText(publicKey);
                  toast.success("Address copied to clipboard");
                } catch {
                  toast.error("Unable to copy address");
                }
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              role="menuitem"
            >
              <Copy size={16} className="inline-block mr-2" />
              Copy Address
            </button>
            <a
              href={getStellarExpertUrl(publicKey ?? "")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              role="menuitem"
            >
              <ExternalLink size={16} className="inline-block mr-2" />
              View on Stellar Expert
            </a>
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={handleCopyAddress}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 focus:bg-zinc-100 focus:outline-none dark:text-zinc-300 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 cursor-pointer"
            >
              <Copy size={16} />
              Copy Address
            </button>
            {publicKey ? (
              <a
                role="menuitem"
                tabIndex={-1}
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 focus:bg-zinc-100 focus:outline-none dark:text-zinc-300 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 cursor-pointer"
              >
                <ExternalLink size={16} />
                View on Stellar Expert
              </a>
            ) : null}
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                disconnect();
                setIsOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 focus:bg-zinc-100 focus:outline-none dark:text-zinc-300 dark:hover:bg-zinc-900 dark:focus:bg-zinc-900 cursor-pointer"
            >
              <LogOut size={16} />
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
