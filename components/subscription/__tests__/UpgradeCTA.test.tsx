import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import UpgradeCTA from "../UpgradeCTA";

const mockUseSubscription = vi.fn();

vi.mock("@/components/providers/SubscriptionProvider", () => ({
  useSubscription: () => mockUseSubscription(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, defaultValue?: string) => defaultValue ?? key,
  }),
}));

describe("UpgradeCTA", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("does not render while subscription is loading", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: true });
    render(<UpgradeCTA />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not render when user is on Pro plan", () => {
    mockUseSubscription.mockReturnValue({ isPro: true, isLoading: false });
    render(<UpgradeCTA />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders upgrade banner with link to /pricing for Free users", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });
    render(<UpgradeCTA />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/pricing");
  });

  it("dismisses banner and persists dismissal state to localStorage", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });
    render(<UpgradeCTA />);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.localStorage.getItem("dashboard.upgradeCta.dismissed")).toBe(
      "1"
    );
  });

  it("does not mount if already dismissed in localStorage", () => {
    window.localStorage.setItem("dashboard.upgradeCta.dismissed", "1");
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });

    render(<UpgradeCTA />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders localized dismiss button aria-label via i18n", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });
    render(<UpgradeCTA />);

    const dismissButton = screen.getByRole("button", { name: "Dismiss" });
    expect(dismissButton).toHaveAttribute("aria-label", "Dismiss");
  });
});
