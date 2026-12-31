"use client";

import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QrCode } from "@/components/ui/QrCode";
import { track } from "@/lib/analytics";

/** Props for the escrow link sharing dialog. */
interface ShareModalProps {
  /** Whether the dialog is currently visible. */
  isOpen: boolean;
  /** Closes the dialog. */
  onClose: () => void;
  /** The payment URL shown, copied, and shared by the dialog. */
  url: string;
}

/**
 * Displays an escrow payment link with QR code, clipboard, and sharing actions.
 *
 * Copy feedback is kept briefly and reset by a cleaned-up timeout. Native sharing
 */
export default function ShareModal({ isOpen, onClose, url }: ShareModalProps) {
  const { t } = useTranslation();
  /** Success/error announcement shown after a clipboard attempt. */
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  /** Controls the copy icon and success styling while feedback is visible. */
  const [copied, setCopied] = useState(false);
  /** Pending timer for clearing transient clipboard feedback. */
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canShare = typeof navigator !== "undefined" && navigator.share;

  useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyStatus(t("escrow.share.linkCopied", "Link copied!"));
      track("link_copied", { method: "share_modal" });
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => {
        setCopied(false);
        setCopyStatus(null);
      }, 2000);
    } catch {
      setCopied(false);
      setCopyStatus(t("escrow.share.copyFailed", "Failed to copy"));
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    
    try {
      await navigator.share({
        title: t("escrow.share.nativeTitle", "TrustLink Payment"),
        text: t("escrow.share.nativeText", "Pay for your order securely using TrustLink"),
        url: url,
      });
      track("link_shared", { platform: "native", method: "share_modal" });
    } catch (err: unknown) {
      // User cancelled or share failed
      if (!isAbortError(err)) {
        console.error("Share failed:", err);
      }
    }
  };

  const shareWhatsApp = async () => {
    const text = t("escrow.share.whatsappMessage", {
      url,
      defaultValue: `Pay for your order securely using TrustLink: ${url}`,
    });
    
    // Try native share first on mobile
    if (navigator.share) {
      try {
        await navigator.share({
          title: t("escrow.share.nativeTitle", "TrustLink Payment"),
          text: text,
          url: url,
        });
        track("link_shared", { platform: "whatsapp", method: "native" });
        return;
      } catch (err: unknown) {
        if (isAbortError(err)) return;
        console.error("Share failed:", err);
      }
    }
    
    // Fallback: Open universal WhatsApp web link
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    track("link_shared", { platform: "whatsapp", method: "share_modal" });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("escrow.share.title", "Escrow Link Generated!")}
          </DialogTitle>
          <DialogDescription>
            {t(
              "escrow.share.description",
              "Share this link with your buyer so they can securely pay."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col items-center gap-6">
          <QrCode
            value={url}
            size={200}
            className="rounded-3xl border border-zinc-100 bg-white p-4 shadow-inner dark:border-zinc-800"
          />

          <div className="w-full space-y-4">
            <div className="relative">
              <input
                readOnly
                value={url}
                className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            
            {copyStatus && (
              <p
                role="status"
                aria-live="polite"
                className={`text-center text-sm font-medium ${
                  copied ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {copyStatus}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              {canShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="flex items-center justify-center gap-2 rounded-full bg-black px-4 py-2.5 font-medium text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:bg-white dark:text-black dark:hover:bg-zinc-200 dark:focus-visible:ring-zinc-300"
                >
                  <Share2 className="h-4 w-4" />
                  {t("escrow.share.shareButton", "Share")}
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                aria-label={
                  copied
                    ? t("escrow.share.copiedAriaLabel", "Link copied to clipboard")
                    : t("escrow.share.copyAriaLabel", "Copy link to clipboard")
                }
                className={`flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-medium transition ${
                  copied
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                    : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-300"
                }`}
              >
                <span className="relative flex h-4 w-4 items-center justify-center">
                  <Copy
                    className={`absolute h-4 w-4 transition-all duration-200 ${
                      copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Check
                    className={`absolute h-4 w-4 transition-all duration-200 ${
                      copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
                    }`}
                  />
                </span>
                {copied
                  ? t("escrow.share.copied", "Copied!")
                  : t("escrow.share.copyLink", "Copy Link")}
              </button>
              <button
                type="button"
                onClick={shareWhatsApp}
                className="flex items-center justify-center gap-2 rounded-full bg-green-500 px-4 py-2.5 font-medium text-white transition hover:bg-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:focus-visible:ring-zinc-300"
              >
                <MessageCircle className="h-4 w-4" />
                {t("escrow.share.whatsapp", "WhatsApp")}
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Returns whether a browser-share rejection represents user cancellation. */
function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "AbortError"
  );
}
