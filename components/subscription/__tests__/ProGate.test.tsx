import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ProGate from "../ProGate";

const mockUseSubscription = vi.fn();

vi.mock("@/components/providers/SubscriptionProvider", () => ({
  useSubscription: () => mockUseSubscription(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (_key: string, options?: { defaultValue?: string }) =>
      options?.defaultValue ?? _key,
  }),
}));

describe("ProGate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders a loading skeleton with accessible status while loading", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: true });

    render(
      <ProGate feature="Analytics">
        <div>Pro content</div>
      </ProGate>
    );

    const status = screen.getByRole("status", { name: "Loading Analytics" });
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.queryByText("Pro content")).not.toBeInTheDocument();
  });

  it("renders children directly when user is on Pro plan", () => {
    mockUseSubscription.mockReturnValue({ isPro: true, isLoading: false });

    render(
      <ProGate feature="Analytics">
        <div>Pro content</div>
      </ProGate>
    );

    expect(screen.getByText("Pro content")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Upgrade to Pro/i })
    ).not.toBeInTheDocument();
  });

  it("replaces children with upgrade gate in block variant for Free users", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });

    render(
      <ProGate feature="Analytics" variant="block">
        <div>Pro content</div>
      </ProGate>
    );

    expect(screen.queryByText("Pro content")).not.toBeInTheDocument();
    expect(screen.getByText("Analytics is a Pro feature")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Upgrade to Pro/i })
    ).toHaveAttribute("href", "/pricing");
  });

  it("renders blurred children behind overlay gate in overlay variant for Free users", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });

    const { container } = render(
      <ProGate feature="CSV Export" variant="overlay">
        <div>Pro content</div>
      </ProGate>
    );

    expect(screen.getByText("Pro content")).toBeInTheDocument();
    expect(container.querySelector(".blur-sm")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(screen.getByText("CSV Export is a Pro feature")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Upgrade to Pro/i })
    ).toHaveAttribute("href", "/pricing");
  });

  it("uses translation keys for loading aria-label and gate copy", () => {
    mockUseSubscription.mockReturnValue({ isPro: false, isLoading: false });

    render(
      <ProGate feature="Analytics">
        <div>Pro content</div>
      </ProGate>
    );

    expect(screen.getByText("Analytics is a Pro feature")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Upgrade to Pro to unlock this and all other Pro features."
      )
    ).toBeInTheDocument();
  });
});
