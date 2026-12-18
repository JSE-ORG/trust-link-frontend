import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NetworkProvider } from "@/components/providers/NetworkProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

import Navbar from "../Navbar";
import TestnetBanner from "../TestnetBanner";

// These tests are about the network indicator, not the wallet; the real button needs a WalletProvider.
vi.mock("@/components/wallet/WalletConnectButton", () => ({
  default: () => <button type="button">Connect Wallet</button>,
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

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: query === "(prefers-color-scheme: dark)",
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

function renderWithProvider(ui: React.ReactElement) {
  return render(<ThemeProvider><NetworkProvider>{ui}</NetworkProvider></ThemeProvider>);
}

describe("Network Components", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    localStorage.clear();
  });

  describe("Navbar Network Indicator", () => {
    it("renders Testnet indicator and toggle when env is testnet", () => {
      vi.stubEnv("NEXT_PUBLIC_STELLAR_NETWORK", "testnet");
      renderWithProvider(<Navbar />);
      expect(screen.getByLabelText("Switch to Mainnet")).toBeInTheDocument();
      expect(screen.getByText("Testnet")).toBeInTheDocument();
    });

    it("renders Mainnet indicator and toggle when env is mainnet", () => {
      vi.stubEnv("NEXT_PUBLIC_STELLAR_NETWORK", "mainnet");
      renderWithProvider(<Navbar />);
      expect(screen.getByLabelText("Switch to Testnet")).toBeInTheDocument();
      expect(screen.getByText("Mainnet")).toBeInTheDocument();
    });
    
    it("renders Mainnet indicator and toggle when env is public", () => {
      vi.stubEnv("NEXT_PUBLIC_STELLAR_NETWORK", "public");
      renderWithProvider(<Navbar />);
      expect(screen.getByLabelText("Switch to Testnet")).toBeInTheDocument();
      expect(screen.getByText("Mainnet")).toBeInTheDocument();
    });
  });

  describe("TestnetBanner", () => {
    it("renders banner message when on Testnet", () => {
      vi.stubEnv("NEXT_PUBLIC_STELLAR_NETWORK", "testnet");
      renderWithProvider(<TestnetBanner />);
      expect(screen.getByRole("alert")).toHaveTextContent("You are on Testnet — funds have no real value");
    });

    it("does not render banner on Mainnet", () => {
      vi.stubEnv("NEXT_PUBLIC_STELLAR_NETWORK", "mainnet");
      renderWithProvider(<TestnetBanner />);
      expect(screen.queryByRole("alert")).toBeNull();
    });
  });
});
