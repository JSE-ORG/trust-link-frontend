"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { EscrowCreateFormFields } from "@/components/escrow/EscrowCreateFormFields";
import { EscrowCreateFormResult } from "@/components/escrow/EscrowCreateFormResult";
import ShareModal from "@/components/escrow/ShareModal";
import { createEscrow, type EscrowInput } from "@/lib/api";
import { downloadQrCode } from "@/lib/utils/downloadQrCode";
import {
  EscrowCreateSchema,
  type EscrowCreateValues,
  shippingOptions,
  type ShippingWindow,
} from "@/lib/validations";

const DRAFT_STORAGE_KEY = "escrow.create.draft";

export interface EscrowCreateFormProps {
  onSuccess?: (url: string) => void;
  className?: string;
  initialValues?: Partial<EscrowCreateValues>;
}

export default function EscrowCreateForm({
  onSuccess,
  className = "",
  initialValues,
}: EscrowCreateFormProps = {}) {
  const [values, setValues] = useState<EscrowCreateValues>(() => {
    const defaults: EscrowCreateValues = {
      itemName: initialValues?.itemName ?? "",
      priceUSDC: initialValues?.priceUSDC ?? "",
      description: initialValues?.description ?? "",
      shippingWindow: initialValues?.shippingWindow ?? shippingOptions[0],
    };
    if (typeof window === "undefined" || initialValues) return defaults;
    try {
      const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<EscrowCreateValues>;
      return {
        itemName: typeof parsed.itemName === "string" ? parsed.itemName : "",
        priceUSDC: typeof parsed.priceUSDC === "string" ? parsed.priceUSDC : "",
        description:
          typeof parsed.description === "string" ? parsed.description : "",
        shippingWindow: shippingOptions.includes(
          parsed.shippingWindow as ShippingWindow
        )
          ? (parsed.shippingWindow as ShippingWindow)
          : shippingOptions[0],
      };
    } catch {
      return defaults;
    }
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof EscrowCreateValues, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitLocked, setSubmitLocked] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const submittingRef = useRef(false);
  const qrRef = useRef<HTMLDivElement>(null);
  const hasRestoredRef = useRef(true);

  useEffect(() => {
    if (!hasRestoredRef.current || typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
    } catch {
      // ignore storage quota/security errors
    }
  }, [values]);

  const updateField = <K extends keyof EscrowCreateValues>(
    field: K,
    value: EscrowCreateValues[K]
  ): void => {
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
      await downloadQrCode(
        qrRef.current?.querySelector("svg"),
        "escrow-qr.png"
      );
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
      if (!response.url || !/^https?:\/\//i.test(response.url))
        throw new Error("The escrow service returned an invalid URL.");
      try {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      setResultUrl(response.url);
      setIsModalOpen(true);
      onSuccess?.(response.url);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitLocked(false);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`mx-auto w-full max-w-2xl rounded-[32px] border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8 ${className}`}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <EscrowCreateFormFields
          values={values}
          errors={errors}
          disabled={isSubmitting || submitLocked}
          onChange={updateField}
        />
        {submitError ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {submitError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting || submitLocked}
          className="inline-flex w-full items-center justify-center rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating link..." : "Create escrow link"}
        </button>
      </form>
      {resultUrl ? (
        <EscrowCreateFormResult
          resultUrl={resultUrl}
          copyStatus={copyStatus}
          onCopy={copyResultUrl}
          onDownloadQR={downloadQR}
          qrRef={qrRef}
        />
      ) : null}
      {resultUrl ? (
        <ShareModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          url={resultUrl}
        />
      ) : null}
    </div>
  );
}
