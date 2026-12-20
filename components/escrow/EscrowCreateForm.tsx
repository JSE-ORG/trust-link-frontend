"use client";

import { type FormEvent, useRef, useState } from "react";
import { toast } from "sonner";

import { EscrowCreateFormFields } from "@/components/escrow/EscrowCreateFormFields";
import { EscrowCreateFormResult } from "@/components/escrow/EscrowCreateFormResult";
import ShareModal from "@/components/escrow/ShareModal";
import { createEscrow, type EscrowInput } from "@/lib/api";
import { renderMarkdown } from "@/lib/markdown";
import {
  EscrowCreateSchema,
  EscrowCreateValues,
  shippingOptions,
  type ShippingWindow,
} from "@/lib/validations";
import { formatUSDC } from "@/utils/currency";

const PLATFORM_FEE_PERCENT = 1.5;
import { downloadQrCode } from "@/lib/utils/downloadQrCode";
import { EscrowCreateSchema, type EscrowCreateValues, shippingOptions } from "@/lib/validations";

export interface EscrowCreateFormProps {
  onSuccess?: (url: string) => void;
  className?: string;
  initialValues?: Partial<EscrowCreateValues>;
}

export default function EscrowCreateForm({ onSuccess, className = "", initialValues }: EscrowCreateFormProps = {}) {
  const [values, setValues] = useState<EscrowCreateValues>({
    itemName: initialValues?.itemName ?? "",
    priceUSDC: initialValues?.priceUSDC ?? "",
    description: initialValues?.description ?? "",
    shippingWindow: initialValues?.shippingWindow ?? shippingOptions[0],
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EscrowCreateValues, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitLocked, setSubmitLocked] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const submittingRef = useRef(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const updateField = <K extends keyof EscrowCreateValues>(field: K, value: EscrowCreateValues[K]): void => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const copyResultUrl = async (): Promise<void> => {
    if (!resultUrl) return;
    await navigator.clipboard.writeText(resultUrl);
    setCopyStatus("Link copied to clipboard.");
  };

  const downloadQR = async (): Promise<void> => {
    try {
      await downloadQrCode(qrRef.current?.querySelector("svg"), "escrow-qr.png");
      toast.success("QR code downloaded");
    } catch {
      toast.error("Could not download QR code. Please try again.");
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitLocked(true);
    setCopyStatus(null);
    setSubmitError(null);

    const result = EscrowCreateSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof EscrowCreateValues, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof EscrowCreateValues;
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      submittingRef.current = false;
      setSubmitLocked(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: EscrowInput = {
        itemName: result.data.itemName,
        priceUSDC: result.data.priceUSDC,
        description: result.data.description,
        shippingWindow: result.data.shippingWindow,
      };
      const response = await createEscrow(payload);
      if (!response.url || !/^https?:\/\//i.test(response.url)) throw new Error("The escrow service returned an invalid URL.");
      setResultUrl(response.url);
      setIsModalOpen(true);
      onSuccess?.(response.url);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      submittingRef.current = false;
      setSubmitLocked(false);
      setIsSubmitting(false);
    }
  };

  const downloadQR = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !resultUrl) return;
    // PNG export handled by the shared QrCode component
    toast.success("QR code downloaded");
  };

  const parsedAmount = Number(values.priceUSDC);
  const amount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  const platformFee = (amount * PLATFORM_FEE_PERCENT) / 100;
  const netPayout = amount - platformFee;

  return (
    <div className={`mx-auto w-full max-w-2xl rounded-[32px] border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8 ${className}`}>
      <form onSubmit={onSubmit} className="space-y-5">
        <FormField label="Item name" id="itemName" error={errors.itemName}>
          <input
            id="itemName"
            name="itemName"
            type="text"
            value={values.itemName}
            onChange={(event) => updateField("itemName", event.target.value)}
            disabled={isSubmitting}
            placeholder="Awesome Widget"
            className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-zinc-950 outline-none ring-0 transition focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:ring-zinc-300"
          />
        </FormField>

        <FormField label="Price (USDC)" id="priceUSDC" error={errors.priceUSDC}>
          <input
            id="priceUSDC"
            name="priceUSDC"
            type="number"
            step="0.01"
            value={values.priceUSDC}
            onChange={(event) => updateField("priceUSDC", event.target.value)}
            disabled={isSubmitting}
            placeholder="123.45"
            className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-zinc-950 outline-none ring-0 transition focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:ring-zinc-300"
          />
        </FormField>

        <div
          aria-live="polite"
          className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              Platform fee ({PLATFORM_FEE_PERCENT}%)
            </span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {formatUSDC(platformFee)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-zinc-200 pt-2 text-sm dark:border-zinc-800">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              Net payout
            </span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {formatUSDC(netPayout)}
            </span>
          </div>
        </div>

        <FormField
          label="Description"
          id="description"
          error={errors.description}
        >
          <textarea
            id="description"
            name="description"
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            disabled={isSubmitting}
            placeholder="Brief description (markdown supported: **bold**, *italic*, [link](url))"
            rows={3}
            className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-zinc-950 outline-none ring-0 transition focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:ring-zinc-300"
          />
          {values.description && (
            <div className="mt-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900">
              <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">Preview:</p>
              <div
                className="text-sm text-zinc-700 dark:text-zinc-300"
                dangerouslySetInnerHTML={renderMarkdown(values.description)}
              />
            </div>
          )}
        </FormField>

        <FormField label="Shipping window" id="shippingWindow">
          <select
            id="shippingWindow"
            name="shippingWindow"
            value={values.shippingWindow}
            onChange={(event) =>
              updateField(
                "shippingWindow",
                event.target.value as ShippingWindow
              )
            }
            disabled={isSubmitting}
            className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-zinc-950 outline-none ring-0 transition focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:ring-zinc-300"
          >
            {shippingOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>

        {submitError ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting || submitLocked}
          className="inline-flex w-full items-center justify-center rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
        <EscrowCreateFormFields values={values} errors={errors} disabled={isSubmitting || submitLocked} onChange={updateField} />
        {submitError ? <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p> : null}
        <button type="submit" disabled={isSubmitting || submitLocked} className="inline-flex w-full items-center justify-center rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? "Creating link..." : "Create escrow link"}
        </button>
      </form>
      {resultUrl ? <EscrowCreateFormResult resultUrl={resultUrl} copyStatus={copyStatus} onCopy={copyResultUrl} onDownloadQR={downloadQR} qrRef={qrRef} /> : null}
      {resultUrl ? <ShareModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} url={resultUrl} /> : null}
    </div>
  );
}
