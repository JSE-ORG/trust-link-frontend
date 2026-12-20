import { describe, expect, it } from "vitest";

import { validateBuyerContact } from "./payment";

describe("validateBuyerContact", () => {
  it("accepts a valid email without phone", () => {
    expect(
      validateBuyerContact({ email: "buyer@example.com", phone: "", emailReceipt: false })
    ).toEqual({});
  });

  it("accepts a valid E.164 phone without email", () => {
    expect(
      validateBuyerContact({ email: "", phone: "+12125551234", emailReceipt: false })
    ).toEqual({});
  });

  it("requires at least email or phone when phone field is present and receipt is false", () => {
    const errors = validateBuyerContact({
      email: "   ",
      phone: "  ",
      emailReceipt: false,
    });
    expect(errors.base).toBeDefined();
  });

  it("rejects invalid email formats", () => {
    const errors = validateBuyerContact({
      email: "not-an-email",
      phone: "",
      emailReceipt: false,
    });
    expect(errors.email).toBeDefined();
  });

  it("rejects invalid phone formats", () => {
    const errors = validateBuyerContact({
      email: "",
      phone: "12345",
      emailReceipt: false,
    });
    expect(errors.phone).toBeDefined();
  });

  it("requires a valid email when emailReceipt is true", () => {
    expect(
      validateBuyerContact({ email: "", emailReceipt: true }).email
    ).toBeDefined();
    expect(
      validateBuyerContact({ email: "bad", emailReceipt: true }).email
    ).toBeDefined();
    expect(
      validateBuyerContact({ email: "buyer@example.com", emailReceipt: true })
    ).toEqual({});
  });
});
