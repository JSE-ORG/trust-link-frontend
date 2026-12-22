import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProfileSettingsClient from "./ProfileSettingsClient";

vi.mock("@/hooks/useWallet", () => ({
  default: () => ({ publicKey: null }),
}));

const STORAGE_KEY = "vendor.profile";

function fillAndSubmit(businessName: string) {
  fireEvent.change(screen.getByLabelText(/Business Name/), {
    target: { value: businessName },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
}

describe("ProfileSettingsClient storage failures", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ["QuotaExceededError", /storage is full/i],
    ["SecurityError", /blocking site storage/i],
  ])("shows an inline error for %s and keeps edits", (name, message) => {
    const setItem = vi
      .spyOn(localStorage, "setItem")
      .mockImplementation(() => {
        throw new DOMException("denied", name);
      });

    render(<ProfileSettingsClient />);
    expect(() => fillAndSubmit("Acme Goods")).not.toThrow();

    expect(setItem).toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByText("Profile saved in this browser.")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Business Name/)).toHaveValue("Acme Goods");
    expect(screen.getByRole("button", { name: "Save Changes" })).toBeEnabled();
  });

  it("clears the error and reports success after a successful retry", () => {
    const setItem = vi
      .spyOn(localStorage, "setItem")
      .mockImplementationOnce(() => {
        throw new DOMException("full", "QuotaExceededError");
      });

    render(<ProfileSettingsClient />);
    fillAndSubmit("Acme Goods");
    expect(screen.getByRole("alert")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(setItem).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Profile saved in this browser.")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}")).toMatchObject({
      businessName: "Acme Goods",
    });
  });

  it("falls back to a generic retry message for unknown errors", () => {
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("boom");
    });

    render(<ProfileSettingsClient />);
    fillAndSubmit("Acme Goods");

    expect(screen.getByRole("alert")).toHaveTextContent(/please try again/i);
    expect(screen.getByLabelText(/Business Name/)).toHaveValue("Acme Goods");
  });

  describe("accessibility and validation failures", () => {
    it("marks required fields and exposes aria-required", () => {
      render(<ProfileSettingsClient />);
      const businessNameInput = screen.getByLabelText(/Business Name/);
      expect(businessNameInput).toHaveAttribute("required");
      expect(businessNameInput).toHaveAttribute("aria-required", "true");
    });

    it("announces failed submission and moves focus predictably to the first invalid control", () => {
      render(<ProfileSettingsClient />);
      const businessNameInput = screen.getByLabelText(/Business Name/);
      fireEvent.change(businessNameInput, { target: { value: "" } });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      fireEvent.click(submitButton);

      expect(businessNameInput).toHaveAttribute("aria-invalid", "true");
      expect(businessNameInput).toHaveAttribute("aria-describedby", "businessName-error");
      expect(businessNameInput).toHaveFocus();
      const businessNameError = screen.getByText("Business name is required.");
      expect(businessNameError).toBeInTheDocument();
      expect(businessNameError).toHaveAttribute("id", "businessName-error");
      expect(businessNameError).toHaveAttribute("role", "alert");
      expect(
        screen.getByText("Please correct the errors in the form before saving.")
      ).toHaveAttribute("role", "alert");
    });

    it("focuses invalid email when business name is valid but email is invalid", () => {
      render(<ProfileSettingsClient />);
      const businessNameInput = screen.getByLabelText(/Business Name/);
      const emailInput = screen.getByLabelText(/Contact Email/);

      fireEvent.change(businessNameInput, { target: { value: "Acme Goods" } });
      fireEvent.change(emailInput, { target: { value: "invalid-email" } });

      fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

      expect(businessNameInput).toHaveAttribute("aria-invalid", "false");
      expect(businessNameInput).not.toHaveAttribute("aria-describedby");
      expect(emailInput).toHaveAttribute("aria-invalid", "true");
      expect(emailInput).toHaveAttribute("aria-describedby", "email-error");
      expect(emailInput).toHaveFocus();
      const emailError = screen.getByText("Enter a valid email address.");
      expect(emailError).toHaveAttribute("id", "email-error");
      expect(emailError).toHaveAttribute("role", "alert");
    });

    it("links invalid website input to its alert error message via aria-describedby", () => {
      render(<ProfileSettingsClient />);
      const businessNameInput = screen.getByLabelText(/Business Name/);
      const websiteInput = screen.getByLabelText(/Website/);

      fireEvent.change(businessNameInput, { target: { value: "Acme Goods" } });
      fireEvent.change(websiteInput, { target: { value: "not a valid url" } });

      fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

      expect(websiteInput).toHaveAttribute("aria-invalid", "true");
      expect(websiteInput).toHaveAttribute("aria-describedby", "website-error");
      const websiteError = screen.getByText("Enter a valid http or https website URL.");
      expect(websiteError).toHaveAttribute("id", "website-error");
      expect(websiteError).toHaveAttribute("role", "alert");
    });

    it("updates bio character counter live and blocks saving beyond 300 characters", () => {
      render(<ProfileSettingsClient />);
      const businessNameInput = screen.getByLabelText(/Business Name/);
      const bioInput = screen.getByLabelText(/Short Bio/);

      expect(screen.getByText("0 / 300")).toBeInTheDocument();

      fireEvent.change(businessNameInput, { target: { value: "Acme Goods" } });
      fireEvent.change(bioInput, { target: { value: "a".repeat(260) } });
      expect(screen.getByText("260 / 300")).toHaveClass("text-amber-600");

      fireEvent.change(bioInput, { target: { value: "a".repeat(301) } });
      expect(screen.getByText("301 / 300")).toHaveClass("text-red-600");

      fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
      expect(bioInput).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByText("Bio must be 300 characters or fewer.")).toHaveAttribute("role", "alert");
    });

    it("normalizes bare domains by prepending https:// before saving", () => {
      render(<ProfileSettingsClient />);
      fireEvent.change(screen.getByLabelText(/Business Name/), {
        target: { value: "Acme Goods" },
      });
      fireEvent.change(screen.getByLabelText(/Website/), {
        target: { value: "shop.example.com" },
      });

      fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

      expect(screen.getByText("Profile saved in this browser.")).toBeInTheDocument();
      expect(screen.getByLabelText(/Website/)).toHaveValue("https://shop.example.com");
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}")).toMatchObject({
        website: "https://shop.example.com",
      });
    });

    it.each(["mailto:user@example.com", "ftp://example.com", "javascript:alert(1)"])(
      "rejects non-http URI scheme %s instead of prepending https://",
      (invalidUrl) => {
        render(<ProfileSettingsClient />);
        fireEvent.change(screen.getByLabelText(/Business Name/), {
          target: { value: "Acme Goods" },
        });
        const websiteInput = screen.getByLabelText(/Website/);
        fireEvent.change(websiteInput, { target: { value: invalidUrl } });

        fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        expect(websiteInput).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByText("Enter a valid http or https website URL.")).toHaveAttribute(
          "role",
          "alert"
        );
      }
    );
  });
});
