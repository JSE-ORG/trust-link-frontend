"use client";

import React, { FormEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useFocusTrap } from "@/hooks/useFocusTrap";
import useWallet from "@/hooks/useWallet";
import { shipEscrow } from "@/lib/api";

/**
 * Props for the ShipTrackingModal component.
 */
interface ShipTrackingModalProps {
  /** The unique identifier of the escrow to be shipped. */
  escrowId: string;
  /** The name of the vendor shipping the item. */
  vendorName: string;
  /** Whether the modal is currently open. */
  open: boolean;
  /** Callback triggered when the modal should be closed. */
  onClose: () => void;
  /** Callback triggered upon successful shipment submission. */
  onSuccess: (escrowId: string) => void;
}

/**
 * A modal dialog that allows vendors to input shipping tracking information.
 *
 * @param {ShipTrackingModalProps} props - The component properties.
 * @returns {React.ReactElement | null} The ship tracking modal or null if not open.
 */
export default function ShipTrackingModal({
  escrowId,
  vendorName,
  open,
  onClose,
  onSuccess,
}: ShipTrackingModalProps) {
  const { t } = useTranslation();
  const { token } = useWallet();
  const [trackingId, setTrackingId] = useState("");
  const [carrier, setCarrier] = useState("Terminal Africa");
  const [customCarrier, setCustomCarrier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  useFocusTrap(modalRef, open, { onEscape: onClose, autoFocus: true });

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTrackingId = trackingId.trim();
    if (!trimmedTrackingId) {
      setError(t("dashboard.shipment.trackingIdRequired"));
      return;
    }

    if (trimmedTrackingId.length > 64) {
      setError(t("dashboard.shipment.trackingIdTooLong"));
      return;
    }

    const trimmedCustomCarrier = customCarrier.trim();
    if (carrier === "Other" && !trimmedCustomCarrier) {
      setError(t("dashboard.shipment.customCarrierRequired"));
      return;
    }

    if (!token) {
      setError(t("dashboard.reconnectPrompt"));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await shipEscrow(
        escrowId,
        {
          trackingId: trimmedTrackingId,
          carrier: carrier === "Other" ? trimmedCustomCarrier : carrier,
        },
        token
      );

      onSuccess(escrowId);
      onClose();
      setTrackingId("");
      setCarrier("Terminal Africa");
      setCustomCarrier("");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : t("dashboard.shipment.submitError")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClose();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Dismiss backdrop"
      />
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-xl overflow-hidden rounded-[2rem] bg-white p-6 shadow-2xl dark:bg-zinc-950 dark:text-white"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              {t("dashboard.shipment.title")}
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {t("dashboard.shipment.description", { vendorName })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:hover:bg-white/5 dark:hover:text-white dark:focus-visible:ring-zinc-300"
            aria-label={t("dashboard.shipment.closeModal")}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="trackingId"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {t("dashboard.shipment.trackingId")}
            </label>
            <input
              id="trackingId"
              value={trackingId}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                setTrackingId(event.target.value)
              }
              maxLength={64}
              required
              aria-invalid={!!error}
              aria-describedby={error ? "tracking-error" : "tracking-hint"}
              className="mt-2 w-full rounded-3xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus-visible:ring-zinc-300"
              placeholder={t("dashboard.shipment.trackingIdPlaceholder")}
            />
            <p
              id="tracking-hint"
              className="mt-2 text-xs text-zinc-500 dark:text-zinc-400"
            >
              {t("dashboard.shipment.trackingIdHint")}
            </p>
          </div>

          <div>
            <label
              htmlFor="carrier"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {t("dashboard.shipment.carrier")}
            </label>
            <select
              id="carrier"
              value={carrier}
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                setCarrier(event.target.value);
                setError(null);
              }}
              className="mt-2 w-full rounded-3xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus-visible:ring-zinc-300"
            >
              <option value="Terminal Africa">
                {t("dashboard.shipment.terminalAfrica")}
              </option>
              <option value="GIGL">{t("dashboard.shipment.gigl")}</option>
              <option value="Other">
                {t("dashboard.shipment.otherCarrier")}
              </option>
            </select>
          </div>

          {carrier === "Other" && (
            <div>
              <label
                htmlFor="customCarrier"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                {t("dashboard.shipment.customCarrier")}
              </label>
              <input
                id="customCarrier"
                value={customCarrier}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setCustomCarrier(event.target.value)
                }
                maxLength={64}
                required
                className="mt-2 w-full rounded-3xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus-visible:ring-zinc-300"
                placeholder={t("dashboard.shipment.customCarrierPlaceholder")}
              />
            </div>
          )}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ${carrier === "Other" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
          >
            <div className="min-h-0 overflow-hidden">
              {carrier === "Other" && (
                <div className="pb-1">
                  <label
                    htmlFor="customCarrier"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {t("dashboard.shipment.customCarrier")}
                  </label>
                  <input
                    id="customCarrier"
                    value={customCarrier}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      setCustomCarrier(event.target.value);
                      if (
                        error === t("dashboard.shipment.customCarrierRequired")
                      )
                        setError(null);
                    }}
                    placeholder={t(
                      "dashboard.shipment.customCarrierPlaceholder"
                    )}
                    aria-invalid={
                      error === t("dashboard.shipment.customCarrierRequired")
                    }
                    aria-describedby={
                      error === t("dashboard.shipment.customCarrierRequired")
                        ? "tracking-error"
                        : undefined
                    }
                    className="mt-2 w-full rounded-3xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus-visible:ring-zinc-300"
                  />
                </div>
              )}
            </div>
          </div>

          {error ? (
            <div
              id="tracking-error"
              role="alert"
              className="rounded-3xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-200"
            >
              {error}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-3xl border border-zinc-300 px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-300"
            >
              {t("dashboard.cancel")}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-3xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? t("dashboard.shipment.submitting")
                : t("dashboard.shipment.submit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
