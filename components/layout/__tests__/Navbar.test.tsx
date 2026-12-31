import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "../Navbar";

const { route } = vi.hoisted(() => ({ route: { pathname: "/dashboard" } }));
const mockToggleNetwork = vi.fn();
let mockIsMainnet = true;

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

vi.mock("@/components/providers/NetworkProvider", () => ({
  useNetwork: () => ({
    toggleNetwork: mockToggleNetwork,
    isMainnet: mockIsMainnet,
  }),
}));

vi.mock("@/components/wallet/WalletConnectButton", () => ({
  default: ({ variant }: { variant?: string }) => (
    <button
      type="button"
      data-testid="wallet-connect-button"
      data-variant={variant}
    >
      Connect Wallet
    </button>
  ),
}));

vi.mock("@/components/ui/ThemeToggle", () => ({
  default: () => <button type="button">Theme</button>,
}));

vi.mock("@/components/notifications/NotificationBell", () => ({
  default: () => <button type="button">Notifications</button>,
}));

vi.mock("@/components/providers/NotificationProvider", () => ({
  useNotifications: () => ({
    notifications: [],
    unreadCount: 0,
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    isLoading: false,
    error: null,
    hasLoaded: true,
    refetch: vi.fn().mockResolvedValue(undefined),
  }),
}));

describe("Navbar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsMainnet = true;
  });

  it("renders the TrustLink brand", () => {
    render(<Navbar />);
    expect(screen.getByText("TrustLink")).toBeInTheDocument();
  });

  it("shows Mainnet when isMainnet is true", () => {
    render(<Navbar />);
    expect(screen.getByText("Mainnet")).toBeInTheDocument();
  });

  it("shows Testnet when isMainnet is false", () => {
    mockIsMainnet = false;
    render(<Navbar />);
    expect(screen.getByText("Testnet")).toBeInTheDocument();
  });

  it("calls toggleNetwork on button click", () => {
    render(<Navbar />);
    fireEvent.click(screen.getByRole("switch"));
    expect(mockToggleNetwork).toHaveBeenCalledTimes(1);
  });

  it("has correct aria-label for mainnet", () => {
    render(<Navbar />);
    expect(screen.getByRole("switch")).toHaveAttribute(
      "aria-label",
      "Switch to Testnet"
    );
  });

  it("has correct aria-label for testnet", () => {
    mockIsMainnet = false;
    render(<Navbar />);
    expect(screen.getByRole("switch")).toHaveAttribute(
      "aria-label",
      "Switch to Mainnet"
    );
  });

  it("sets aria-checked based on isMainnet", () => {
    render(<Navbar />);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("calls toggleNetwork on Enter key", () => {
    render(<Navbar />);
    fireEvent.keyDown(screen.getByRole("switch"), { key: "Enter" });
    expect(mockToggleNetwork).toHaveBeenCalledTimes(1);
  });

  it("calls toggleNetwork on Space key", () => {
    render(<Navbar />);
    fireEvent.keyDown(screen.getByRole("switch"), { key: " " });
    expect(mockToggleNetwork).toHaveBeenCalledTimes(1);
  });

  it("renders the ThemeToggle", () => {
    render(<Navbar />);
    expect(screen.getByText("Theme")).toBeInTheDocument();
  });

  it("renders the notification bell in the header actions", () => {
    window.localStorage.setItem("wallet.jwt", "test-jwt");
    render(<Navbar />);
    expect(
      screen.getByRole("button", { name: "Notifications" })
    ).toBeInTheDocument();
    window.localStorage.removeItem("wallet.jwt");
  });

  it("exposes all core destinations alongside the existing controls and wallet button", () => {
    render(<Navbar />);
    expect(
      screen.getByRole("navigation", { name: "Desktop navigation" })
    ).toHaveClass("hidden", "md:flex");
    for (const [label, href] of [
      ["Dashboard", "/dashboard"],
      ["Create Link", "/create"],
      ["Track Order", "/tracking"],
      ["Inbox", "/notifications"],
      ["Profile", "/profile"],
    ]) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute(
        "href",
        href
      );
    }

    const walletBtn = screen.getByTestId("wallet-connect-button");
    expect(walletBtn).toBeInTheDocument();
    expect(walletBtn).toHaveAttribute("data-variant", "navbar");

    const header = screen.getByRole("banner");
    expect(header).toHaveClass("h-14", "sticky");
  });

  it.each([
    ["/dashboard/analytics", "Dashboard"],
    ["/track/order", "Track Order"],
    ["/settings/profile", "Profile"],
  ])("marks %s as the current destination", (pathname, label) => {
    route.pathname = pathname;
    render(<Navbar />);
    expect(screen.getByRole("link", { name: label })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(
      screen
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current") === "page")
    ).toHaveLength(1);
  });

  it("exposes the TrustLink brand as a client-side link to the home page", () => {
    render(<Navbar />);

    const brand = screen.getByRole("link", { name: "TrustLink home" });
    expect(brand).toHaveAttribute("href", "/");
    expect(brand).toHaveTextContent("TrustLink");
  });

  it("is the first keyboard stop in the header and carries a visible focus ring", async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const brand = screen.getByRole("link", { name: "TrustLink home" });
    await user.tab();

    expect(brand).toHaveFocus();
    expect(brand.className).toMatch(/focus-visible:ring-2/);
    expect(brand.className).toMatch(/focus-visible:ring-blue-500/);
  });

  it("keeps the brand link pointing to home from nested routes without aria-current", () => {
    route.pathname = "/dashboard";
    render(<Navbar />);

    const brand = screen.getByRole("link", { name: "TrustLink home" });
    expect(brand).toHaveAttribute("href", "/");
    expect(brand).not.toHaveAttribute("aria-current");
  });
});
