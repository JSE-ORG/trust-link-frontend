"use client";

import { startTransition, useEffect, useState } from "react";

import useWallet from "@/hooks/useWallet";
import {
  EMPTY_LOCAL_PROFILE,
  type LocalVendorProfile,
  readLocalProfile,
  saveLocalProfile,
} from "@/lib/local-profile";

type ProfileValues = LocalVendorProfile;

type ProfileErrors = Partial<Record<keyof ProfileValues, string>>;

const BIO_MAX_LENGTH = 300;
const BIO_WARN_THRESHOLD = 250;

function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:(?!\d+(?:\/|$))/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function describeStorageError(err: unknown): string {
  const name = err instanceof Error || err instanceof DOMException ? err.name : "";
  if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
    return "Couldn't save your profile: browser storage is full. Free up site data for this browser and try again.";
  }
  if (name === "SecurityError") {
    return "Couldn't save your profile: this browser is blocking site storage. Allow storage for this site (or leave private browsing) and try again.";
  }
  return "Couldn't save your profile. Your changes are still here — please try again.";
}

export default function ProfileSettingsClient() {
  const { publicKey } = useWallet();
  const [values, setValues] = useState<ProfileValues>(EMPTY_LOCAL_PROFILE);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const restored = readLocalProfile();
      startTransition(() => setValues(restored));
    } catch {
      // ignore malformed storage
    }
  }, []);

  const updateField = (field: keyof ProfileValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSaved(false);
  };

  const validate = (v: ProfileValues): ProfileErrors => {
    const errs: ProfileErrors = {};
    if (!v.businessName.trim()) errs.businessName = "Business name is required.";
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) {
      errs.email = "Enter a valid email address.";
    }
    if (v.bio.length > BIO_MAX_LENGTH) {
      errs.bio = `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`;
    }
    if (v.website.trim()) {
      const normalized = normalizeWebsiteUrl(v.website);
      try {
        const url = new URL(normalized);
        if (
          !["http:", "https:"].includes(url.protocol) ||
          !url.hostname ||
          (url.hostname !== "localhost" && !url.hostname.includes("."))
        ) {
          throw new Error("Invalid protocol or hostname");
        }
      } catch {
        errs.website = "Enter a valid http or https website URL.";
      }
    }
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      setSubmissionError("Please correct the errors in the form before saving.");
      const fieldOrder: (keyof ProfileValues)[] = [
        "businessName",
        "displayName",
        "email",
        "bio",
        "website",
        "shippingLocations",
      ];
      const firstInvalid = fieldOrder.find((field) => errs[field]);
      if (firstInvalid) {
        document.getElementById(firstInvalid)?.focus();
      }
      return;
    }
    setSubmissionError(null);
    setIsSaving(true);
    setSaved(false);
    const normalizedValues: ProfileValues = {
      ...values,
      website: normalizeWebsiteUrl(values.website),
    };
    setValues(normalizedValues);
    try {
      saveLocalProfile(normalizedValues);
      setSaveError(null);
      setSaved(true);
    } catch (err) {
      // Keep the edited values in state so the user can retry without retyping.
      setSaveError(describeStorageError(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-3xl font-semibold text-zinc-950 dark:text-white">
          Profile Settings
        </h1>

        <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
          These details are saved only in this browser. Saving does not update your public vendor profile.
        </p>

        {publicKey && (
          <div className="mb-6 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Wallet Address</p>
            <p className="mt-1 break-all font-mono text-sm text-zinc-950 dark:text-zinc-100">
              {publicKey}
            </p>
          </div>
        )}

        {/* noValidate: the form validates itself and announces errors, so the browser's
            native "required" bubble must not pre-empt that and block the submit handler. */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="space-y-5">
            <div>
              <label
                htmlFor="businessName"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Business Name <span className="text-red-500">*</span>
              </label>
              <input
                id="businessName"
                type="text"
                required
                aria-required="true"
                value={values.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
                aria-invalid={Boolean(errors.businessName)}
                aria-describedby={errors.businessName ? "businessName-error" : undefined}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus-visible:ring-zinc-300"
                placeholder="Acme Goods Ltd."
              />
              {errors.businessName && (
                <p id="businessName-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.businessName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="displayName"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                value={values.displayName}
                onChange={(e) => updateField("displayName", e.target.value)}
                aria-invalid={Boolean(errors.displayName)}
                aria-describedby={errors.displayName ? "displayName-error" : undefined}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus-visible:ring-zinc-300"
                placeholder="@acme"
              />
              {errors.displayName && (
                <p id="displayName-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.displayName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Contact Email
              </label>
              <input
                id="email"
                type="email"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus-visible:ring-zinc-300"
                placeholder="hello@acme.com"
              />
              {errors.email && (
                <p id="email-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="bio"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Short Bio
              </label>
              <textarea
                id="bio"
                rows={3}
                value={values.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                aria-invalid={Boolean(errors.bio)}
                aria-describedby={errors.bio ? "bio-error bio-counter" : "bio-counter"}
                className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 outline-none focus:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus-visible:ring-zinc-300"
                placeholder="We sell quality goods via secure escrow."
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                {errors.bio ? (
                  <p id="bio-error" role="alert" className="text-xs text-red-600 dark:text-red-400">
                    {errors.bio}
                  </p>
                ) : (
                  <span />
                )}
                <p
                  id="bio-counter"
                  className={`text-xs ${
                    values.bio.length > BIO_MAX_LENGTH
                      ? "font-medium text-red-600 dark:text-red-400"
                      : values.bio.length >= BIO_WARN_THRESHOLD
                        ? "font-medium text-amber-600 dark:text-amber-400"
                        : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {values.bio.length} / {BIO_MAX_LENGTH}
                </p>
              </div>
            </div>
            {([{ field: "website", label: "Website" }, { field: "shippingLocations", label: "Shipping Locations" }] as const).map(({ field, label }) => (
              <div key={field}>
                <label htmlFor={field} className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">{label}</label>
                <input
                  id={field}
                  type={field === "website" ? "url" : "text"}
                  value={values[field]}
                  onChange={(e) => updateField(field, e.target.value)}
                  aria-invalid={Boolean(errors[field])}
                  aria-describedby={errors[field] ? `${field}-error` : undefined}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus-visible:ring-zinc-300"
                />
                {errors[field] && <p id={`${field}-error`} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors[field]}</p>}
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-2xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isSaving ? "Saving…" : "Save Changes"}
            </button>
            {saved && (
              <p role="status" className="text-sm text-green-600 dark:text-green-400">
                Profile saved in this browser.
              </p>
            )}
          </div>
          {submissionError && (
            <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
              {submissionError}
            </p>
          )}
          {saveError && (
            <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
              {saveError}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
