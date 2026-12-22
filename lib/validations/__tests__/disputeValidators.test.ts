import { describe, expect, it } from "vitest";

import {
  DISPUTE_ERRORS,
  DISPUTE_FIELD_LIMITS,
  type DisputeFormValues,
} from "../dispute";
import { validateStep1Data, validateStep2Data } from "../disputeValidators";

function makeFormData(
  overrides: Partial<DisputeFormValues> = {}
): DisputeFormValues {
  return {
    name: "Alice Johnson",
    email: "alice@example.com",
    orderNumber: "ORD-12345",
    reason: "Item arrived damaged",
    description: "The package arrived with visible damage to the product.",
    files: [],
    agreeToTerms: false,
    ...overrides,
  };
}

describe("validateStep1Data", () => {
  it("returns no errors for valid step 1 input", () => {
    expect(validateStep1Data(makeFormData())).toEqual({});
  });

  it("requires name and enforces max length", () => {
    expect(validateStep1Data(makeFormData({ name: "   " })).name).toBe(
      DISPUTE_ERRORS.nameRequired
    );
    expect(
      validateStep1Data(
        makeFormData({ name: "a".repeat(DISPUTE_FIELD_LIMITS.name + 1) })
      ).name
    ).toBe(DISPUTE_ERRORS.nameTooLong);
    expect(
      validateStep1Data(
        makeFormData({ name: "a".repeat(DISPUTE_FIELD_LIMITS.name) })
      ).name
    ).toBeUndefined();
  });

  it("validates email presence, length, and format", () => {
    expect(validateStep1Data(makeFormData({ email: "" })).email).toBe(
      DISPUTE_ERRORS.emailRequired
    );
    expect(
      validateStep1Data(
        makeFormData({ email: "a".repeat(DISPUTE_FIELD_LIMITS.email + 1) })
      ).email
    ).toBe(DISPUTE_ERRORS.emailTooLong);

    for (const badEmail of ["aliceexample.com", "alice@", "alice @example.com"]) {
      expect(validateStep1Data(makeFormData({ email: badEmail })).email).toBe(
        DISPUTE_ERRORS.emailInvalid
      );
    }
  });

  it("requires orderNumber and enforces max length", () => {
    expect(
      validateStep1Data(makeFormData({ orderNumber: "  " })).orderNumber
    ).toBe(DISPUTE_ERRORS.orderNumberRequired);
    expect(
      validateStep1Data(
        makeFormData({
          orderNumber: "1".repeat(DISPUTE_FIELD_LIMITS.orderNumber + 1),
        })
      ).orderNumber
    ).toBe(DISPUTE_ERRORS.orderNumberTooLong);
  });
});

describe("validateStep2Data", () => {
  it("returns no errors for valid step 2 input", () => {
    expect(validateStep2Data(makeFormData())).toEqual({});
  });

  it("requires reason and enforces max length", () => {
    expect(validateStep2Data(makeFormData({ reason: "" })).reason).toBe(
      DISPUTE_ERRORS.reasonRequired
    );
    expect(
      validateStep2Data(
        makeFormData({ reason: "r".repeat(DISPUTE_FIELD_LIMITS.reason + 1) })
      ).reason
    ).toBe(DISPUTE_ERRORS.reasonTooLong);
  });

  it("validates description presence, minimum length, and max length", () => {
    expect(
      validateStep2Data(makeFormData({ description: "   " })).description
    ).toBe(DISPUTE_ERRORS.descriptionRequired);
    expect(
      validateStep2Data(makeFormData({ description: "Too short" })).description
    ).toBe(DISPUTE_ERRORS.descriptionTooShort);
    expect(
      validateStep2Data(makeFormData({ description: "a".repeat(20) })).description
    ).toBeUndefined();
    expect(
      validateStep2Data(
        makeFormData({
          description: "d".repeat(DISPUTE_FIELD_LIMITS.description + 1),
        })
      ).description
    ).toBe(DISPUTE_ERRORS.descriptionTooLong);
  });
});
