import type { DisputeFormValues, DisputeTranslator } from "./dispute";
import {
  DISPUTE_FIELD_LIMITS,
  EMAIL_REGEX,
  getDisputeError,
  getDisputeFileError,
  MAX_DISPUTE_FILES,
} from "./dispute";

type ErrorRecord = Partial<Record<keyof DisputeFormValues, string>>;

export function validateStep1Data(
  formData: DisputeFormValues,
  t?: DisputeTranslator
): ErrorRecord {
  const newErrors: ErrorRecord = {};

  const name = formData.name?.trim() ?? "";
  if (!name) {
    newErrors.name = getDisputeError("nameRequired", t);
  } else if (name.length > DISPUTE_FIELD_LIMITS.name) {
    newErrors.name = getDisputeError("nameTooLong", t);
  }

  const email = formData.email?.trim() ?? "";
  if (!email) {
    newErrors.email = getDisputeError("emailRequired", t);
  } else if (email.length > DISPUTE_FIELD_LIMITS.email) {
    newErrors.email = getDisputeError("emailTooLong", t);
  } else if (!EMAIL_REGEX.test(email)) {
    newErrors.email = getDisputeError("emailInvalid", t);
  }

  const orderNumber = formData.orderNumber?.trim() ?? "";
  if (!orderNumber) {
    newErrors.orderNumber = getDisputeError("orderNumberRequired", t);
  } else if (orderNumber.length > DISPUTE_FIELD_LIMITS.orderNumber) {
    newErrors.orderNumber = getDisputeError("orderNumberTooLong", t);
  }

  return newErrors;
}

export function validateStep2Data(
  formData: DisputeFormValues,
  t?: DisputeTranslator
): ErrorRecord {
  const newErrors: ErrorRecord = {};

  const reason = formData.reason?.trim() ?? "";
  if (!reason) {
    newErrors.reason = getDisputeError("reasonRequired", t);
  } else if (reason.length > DISPUTE_FIELD_LIMITS.reason) {
    newErrors.reason = getDisputeError("reasonTooLong", t);
  }

  const description = formData.description?.trim() ?? "";
  if (!description) {
    newErrors.description = getDisputeError("descriptionRequired", t);
  } else if (description.length < 20) {
    newErrors.description = getDisputeError("descriptionTooShort", t);
  } else if (description.length > DISPUTE_FIELD_LIMITS.description) {
    newErrors.description = getDisputeError("descriptionTooLong", t);
  }

  return newErrors;
}

export function validateStep3Data(
  formData: DisputeFormValues,
  t?: DisputeTranslator
): ErrorRecord {
  const newErrors: ErrorRecord = {};

  if (formData.files.length === 0) {
    newErrors.files = getDisputeError("filesRequired", t);
    return newErrors;
  }

  if (formData.files.length > MAX_DISPUTE_FILES) {
    newErrors.files = getDisputeError("filesTooMany", t);
    return newErrors;
  }

  const fileError = formData.files
    .map((file) => getDisputeFileError(file, t))
    .find((message): message is string => message !== null);

  if (fileError) {
    newErrors.files = fileError;
  }

  return newErrors;
}

export function validateStep4Data(
  formData: DisputeFormValues,
  t?: DisputeTranslator
): ErrorRecord {
  const newErrors: ErrorRecord = {};

  if (!formData.agreeToTerms) {
    newErrors.agreeToTerms = getDisputeError("agreeToTerms", t);
  }

  return newErrors;
}
