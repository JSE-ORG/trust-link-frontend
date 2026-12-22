export interface ContactErrors {
  base?: string;
  email?: string;
  phone?: string;
}

export interface BuyerContactInput {
  email: string;
  phone?: string;
  emailReceipt?: boolean;
}

const BUYER_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BUYER_PHONE_REGEX = /^\+[1-9]\d{1,14}$/;

/**
 * Validates buyer contact fields shared across payment forms.
 */
export function validateBuyerContact(
  contact: BuyerContactInput,
  t?: (key: string) => string
): ContactErrors {
  const errors: ContactErrors = {};
  const email = contact.email.trim();
  const phone = contact.phone?.trim() ?? "";

  if (contact.emailReceipt) {
    if (!email || !BUYER_EMAIL_REGEX.test(email)) {
      errors.email = t ? t("payment.contactErrorEmail") : "Enter a valid email address.";
    }
    return errors;
  }

  if (contact.phone !== undefined && !email && !phone) {
    errors.base = t
      ? t("payment.contactErrorBase")
      : "Enter an email address or phone number.";
    return errors;
  }

  if (email && !BUYER_EMAIL_REGEX.test(email)) {
    errors.email = t ? t("payment.contactErrorEmail") : "Enter a valid email address.";
  }

  if (phone && !BUYER_PHONE_REGEX.test(phone)) {
    errors.phone = t
      ? t("payment.contactErrorPhone")
      : "Enter a valid international phone number (e.g. +12125551234).";
  }

  return errors;
}
