import { z } from "zod";

/** Maximum number of evidence files accepted per dispute. */
export const MAX_DISPUTE_FILES = 5;

/** Maximum size, in bytes, accepted for a single evidence file (10 MB). */
export const MAX_DISPUTE_FILE_SIZE = 10 * 1024 * 1024;

/** MIME types accepted as dispute evidence. */
export const ALLOWED_DISPUTE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

/**
 * Single source of truth for the email rule, shared between the Zod schema and
 * the step-by-step validators so client-side checks can never drift from the
 * submit-time schema.
 */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Per-field maximum lengths, shared by the schema and the step validators. */
export const DISPUTE_FIELD_LIMITS = {
  name: 100,
  email: 254,
  orderNumber: 64,
  reason: 200,
  description: 2000,
} as const;

/** Human-readable validation messages, shared across the schema and validators. */
export const DISPUTE_ERRORS = {
  nameRequired: "Name is required",
  nameTooLong: "Name is too long",
  emailRequired: "Email is required",
  emailInvalid: "Email is invalid",
  emailTooLong: "Email is too long",
  orderNumberRequired: "Order number is required",
  orderNumberTooLong: "Order number is too long",
  reasonRequired: "Reason is required",
  reasonTooLong: "Reason is too long",
  descriptionRequired: "Description is required",
  descriptionTooShort: "Description must be at least 20 characters",
  descriptionTooLong: "Description is too long",
  filesRequired: "Please upload at least one file as evidence",
  filesTooMany: `You can upload a maximum of ${MAX_DISPUTE_FILES} files`,
  fileTooLarge: "Each file must be 10 MB or smaller.",
  fileType: "Please upload an image (JPG, PNG, WebP) or PDF.",
  agreeToTerms: "You must agree to the terms",
} as const;

export type DisputeErrorKey = keyof typeof DISPUTE_ERRORS;

export type DisputeTranslator = (
  key: string,
  options?: Record<string, unknown>
) => string;

/**
 * Resolves a dispute validation error message using an optional translator,
 * falling back to the default English message in {@link DISPUTE_ERRORS}.
 */
export function getDisputeError(
  key: DisputeErrorKey,
  t?: DisputeTranslator
): string {
  const fallback = DISPUTE_ERRORS[key];
  if (!t) return fallback;
  return t(`dispute.errors.${key}`, {
    defaultValue: fallback,
    maxFiles: MAX_DISPUTE_FILES,
  });
}

/** True when `type` is an accepted evidence MIME type. */
export function isAllowedDisputeMimeType(type: string): boolean {
  return (ALLOWED_DISPUTE_MIME_TYPES as readonly string[]).includes(type);
}

/**
 * Validates a single evidence file, returning the first error message found, or
 * `null` when the file is acceptable. Shared by the schema and step validators.
 */
export function getDisputeFileError(
  file: File,
  t?: DisputeTranslator
): string | null {
  if (file.size > MAX_DISPUTE_FILE_SIZE) {
    return getDisputeError("fileTooLarge", t);
  }
  if (!isAllowedDisputeMimeType(file.type)) {
    return getDisputeError("fileType", t);
  }
  return null;
}

export function createDisputeFormSchema(t?: DisputeTranslator) {
  const disputeFileSchema = z
    .instanceof(File)
    .refine(
      (file) => file.size <= MAX_DISPUTE_FILE_SIZE,
      getDisputeError("fileTooLarge", t)
    );

  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, getDisputeError("nameRequired", t))
        .max(DISPUTE_FIELD_LIMITS.name, getDisputeError("nameTooLong", t)),
      email: z
        .string()
        .trim()
        .min(1, getDisputeError("emailRequired", t))
        .max(DISPUTE_FIELD_LIMITS.email, getDisputeError("emailTooLong", t))
        .regex(EMAIL_REGEX, getDisputeError("emailInvalid", t)),
      orderNumber: z
        .string()
        .trim()
        .min(1, getDisputeError("orderNumberRequired", t))
        .max(
          DISPUTE_FIELD_LIMITS.orderNumber,
          getDisputeError("orderNumberTooLong", t)
        ),
      reason: z
        .string()
        .trim()
        .min(1, getDisputeError("reasonRequired", t))
        .max(DISPUTE_FIELD_LIMITS.reason, getDisputeError("reasonTooLong", t)),
      description: z
        .string()
        .trim()
        .min(1, getDisputeError("descriptionRequired", t))
        .min(20, getDisputeError("descriptionTooShort", t))
        .max(
          DISPUTE_FIELD_LIMITS.description,
          getDisputeError("descriptionTooLong", t)
        ),
      files: z
        .array(disputeFileSchema)
        .min(1, getDisputeError("filesRequired", t))
        .max(MAX_DISPUTE_FILES, getDisputeError("filesTooMany", t)),
      agreeToTerms: z
        .boolean()
        .refine((val) => val === true, getDisputeError("agreeToTerms", t)),
    })
    .strict();
}

export const DisputeFormSchema = createDisputeFormSchema();

export type DisputeFormValues = z.infer<typeof DisputeFormSchema>;
