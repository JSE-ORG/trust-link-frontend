import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/analytics", () => ({
  track: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/lib/utils/downloadQrCode", () => ({
  downloadQrCode: vi.fn().mockResolvedValue(undefined),
}));

import EscrowLinkShareButtons from "../EscrowLinkShareButtons";

const defaultProps = {
  url: "https://trustlink.example.com/pay/42",
  title: "Logo Design",
  amount: 250,
  escrowId: "42",
  isCopying: false,
  copyStatus: "idle" as const,
  errorMsg: null,
  onCopy: vi.fn(),
  onNativeShare: vi.fn(),
  qrRef: React.createRef<HTMLDivElement>(),
};

describe("EscrowLinkShareButtons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Reflect.deleteProperty(navigator, "share");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens universal wa.me URL with noopener,noreferrer when sharing on WhatsApp", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const user = userEvent.setup();

    render(<EscrowLinkShareButtons {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: "Share on WhatsApp" }));

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        expect.stringMatching(/^https:\/\/wa\.me\/\?text=/),
        "_blank",
        "noopener,noreferrer"
      );
    });
  });

  it("opens Twitter web intent URL with UTM parameters and noopener,noreferrer", async () => {
    const openSpy = vi
      .spyOn(window, "open")
      .mockImplementation(() => ({} as Window));
    const user = userEvent.setup();

    render(<EscrowLinkShareButtons {...defaultProps} />);
    await user.click(
      screen.getByRole("button", { name: "Share on X / Twitter" })
    );

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        expect.stringContaining("https://twitter.com/intent/tweet?text="),
        "_blank",
        "noopener,noreferrer"
      );
    });

    const calledUrl = openSpy.mock.calls[0]?.[0] as string;
    expect(decodeURIComponent(calledUrl)).toContain("utm_source=twitter");
    expect(decodeURIComponent(calledUrl)).toContain("utm_medium=share");
  });

  it("falls back to copying tweet text when Twitter popup is blocked", async () => {
    vi.spyOn(window, "open").mockImplementation(() => null);
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<EscrowLinkShareButtons {...defaultProps} />);
    await user.click(
      screen.getByRole("button", { name: "Share on X / Twitter" })
    );

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        expect.stringContaining("utm_source=twitter")
      );
    });
  });
});
