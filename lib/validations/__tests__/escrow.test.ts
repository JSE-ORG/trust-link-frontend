import { afterEach, describe, expect, it } from "vitest";

import i18n from "@/lib/i18n";

import { ESCROW_LIMITS, EscrowCreateSchema, shippingOptions } from "../escrow";

describe("EscrowCreateSchema", () => {
  describe("itemName", () => {
    it("should reject empty strings", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "",
        priceUSDC: "10.50",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject whitespace-only strings", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "   ",
        priceUSDC: "10.50",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should trim and accept valid item names", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "  Valid Item  ",
        priceUSDC: "10.50",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.itemName).toBe("Valid Item");
      }
    });

    it("should reject item names exceeding max length", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "a".repeat(ESCROW_LIMITS.itemNameMaxLength + 1),
        priceUSDC: "10.50",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("description", () => {
    it("should reject empty strings", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.50",
        description: "",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject whitespace-only strings", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.50",
        description: "   ",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should trim and accept valid descriptions", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.50",
        description: "  Valid Description  ",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.description).toBe("Valid Description");
      }
    });

    it("should reject descriptions exceeding max length", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.50",
        description: "a".repeat(ESCROW_LIMITS.descriptionMaxLength + 1),
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("priceUSDC", () => {
    it("should accept valid decimal prices", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.50",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(true);
    });

    it("should accept prices with up to 6 decimal places", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.123456",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(true);
    });

    it("should reject prices with more than 6 decimal places", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.1234567",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject scientific notation", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "1e10",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject very small numbers", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "0.000000001",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject prices with whitespace", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "1 0",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject negative prices", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "-10",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject zero price", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "0",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should reject prices exceeding maximum", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "1000001",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(false);
    });

    it("should trim whitespace from price", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "  10.50  ",
        description: "Test",
        shippingWindow: "1-3 days",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.priceUSDC).toBe("10.50");
      }
    });
  });

  describe("shippingWindow", () => {
    it("should accept valid shipping windows", () => {
      const validWindows = ["Same day", "1-3 days", "1 week", "Custom"];
      validWindows.forEach((window) => {
        const result = EscrowCreateSchema.safeParse({
          itemName: "Test Item",
          priceUSDC: "10.50",
          description: "Test",
          shippingWindow: window,
        });
        expect(result.success).toBe(true);
      });
    });

    it("should reject invalid shipping windows with localized error", () => {
      const result = EscrowCreateSchema.safeParse({
        itemName: "Test Item",
        priceUSDC: "10.50",
        description: "Test",
        shippingWindow: "Invalid Window",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Select a valid shipping window.");
      }
    });
  });
});

describe("EscrowCreateSchema — localised messages", () => {
  const validPayload = {
    itemName: "Awesome Widget",
    priceUSDC: "123.45",
    description: "A sturdier build of the classic widget.",
    shippingWindow: shippingOptions[1],
  };

  type ParseResult = ReturnType<typeof EscrowCreateSchema.safeParse>;

  function messages(result: ParseResult): string[] {
    if (result.success) {
      throw new Error("Expected the payload to be rejected.");
    }
    return result.error.issues.map((issue) => issue.message);
  }

  function firstMessage(result: ParseResult): string {
    return messages(result)[0];
  }

  function parse(overrides: Partial<Record<keyof typeof validPayload, string>> = {}): ParseResult {
    return EscrowCreateSchema.safeParse({ ...validPayload, ...overrides });
  }

  afterEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("returns English messages by default", () => {
    expect(firstMessage(parse({ itemName: " " }))).toBe(
      "Item name is required."
    );
  });

  it("never leaks a raw translation key", () => {
    const keys = [
      { itemName: " " },
      { itemName: "w".repeat(ESCROW_LIMITS.itemNameMaxLength + 1) },
      { priceUSDC: "" },
      { priceUSDC: "abc" },
      { priceUSDC: "0.0000001" },
      { priceUSDC: "9999999" },
      { description: " " },
      { description: "d".repeat(ESCROW_LIMITS.descriptionMaxLength + 1) },
      { shippingWindow: "whenever" },
    ];

    for (const override of keys) {
      for (const message of messages(parse(override))) {
        expect(message).not.toMatch(/escrow\.errors/);
        expect(message).not.toBe("");
      }
    }
  });

  it("resolves messages at parse time, not when the schema is built", async () => {
    await i18n.changeLanguage("fr");

    expect(firstMessage(parse({ itemName: " " }))).toBe(
      "Le nom de l'article est requis."
    );
    expect(firstMessage(parse({ priceUSDC: "" }))).toBe("Le prix est requis.");
    expect(firstMessage(parse({ description: " " }))).toBe(
      "La description est requise."
    );
    expect(firstMessage(parse({ shippingWindow: "whenever" }))).toBe(
      "Sélectionnez un délai de livraison valide."
    );
  });

  it("translates the length and range messages", async () => {
    await i18n.changeLanguage("fr");

    expect(
      firstMessage(
        parse({ itemName: "w".repeat(ESCROW_LIMITS.itemNameMaxLength + 1) })
      )
    ).toContain("caractères");
    expect(firstMessage(parse({ priceUSDC: "9999999" }))).toContain("USDC");
    expect(
      firstMessage(
        parse({ description: "d".repeat(ESCROW_LIMITS.descriptionMaxLength + 1) })
      )
    ).toContain("caractères");
  });

  it("interpolates the configured limits into the message", () => {
    expect(
      firstMessage(
        parse({ itemName: "w".repeat(ESCROW_LIMITS.itemNameMaxLength + 1) })
      )
    ).toContain(String(ESCROW_LIMITS.itemNameMaxLength));
    expect(
      firstMessage(
        parse({ description: "d".repeat(ESCROW_LIMITS.descriptionMaxLength + 1) })
      )
    ).toContain(String(ESCROW_LIMITS.descriptionMaxLength));
    expect(firstMessage(parse({ priceUSDC: "9999999" }))).toContain(
      String(ESCROW_LIMITS.priceMaxUSDC)
    );
  });

  it("falls back to English for unknown locales", async () => {
    await i18n.changeLanguage("de");

    expect(firstMessage(parse({ itemName: " " }))).toBe(
      "Item name is required."
    );
  });
});
