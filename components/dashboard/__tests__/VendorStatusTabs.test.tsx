import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Escrow } from "@/types";

import { STATUS_TABS } from "../vendorListShared";
import VendorStatusTabs from "../VendorStatusTabs";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => (key === "dashboard.allFilter" ? "All" : key),
  }),
}));

function makeEscrow(id: string, status: Escrow["status"]): Escrow {
  return {
    id,
    vendorId: "GVENDOR",
    amount: 100,
    item: `Item ${id}`,
    status,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    history: [],
  };
}

describe("VendorStatusTabs", () => {
  const escrows: Escrow[] = [
    makeEscrow("1", "PENDING"),
    makeEscrow("2", "FUNDED"),
    makeEscrow("3", "FUNDED"),
    makeEscrow("4", "SHIPPED"),
  ];

  const onStatusFilterChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all status tabs with accurate counts and active selection", () => {
    render(
      <VendorStatusTabs
        escrows={escrows}
        statusFilter="FUNDED"
        onStatusFilterChange={onStatusFilterChange}
      />
    );

    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(STATUS_TABS.length);
    expect(tabs[0]).toHaveTextContent("All (4)");
    expect(tabs[0]).toHaveAttribute("aria-selected", "false");

    const fundedTab = screen.getByRole("tab", { name: "Funded (2)" });
    expect(fundedTab).toHaveAttribute("aria-selected", "true");
    expect(fundedTab.className).toContain("bg-zinc-900");
  });

  it("calls onStatusFilterChange when clicking or pressing Enter/Space on a tab", () => {
    render(
      <VendorStatusTabs
        escrows={escrows}
        statusFilter="ALL"
        onStatusFilterChange={onStatusFilterChange}
      />
    );

    const shippedTab = screen.getByRole("tab", { name: "Shipped (1)" });
    fireEvent.click(shippedTab);
    fireEvent.keyDown(shippedTab, { key: "Enter" });
    fireEvent.keyDown(shippedTab, { key: " " });

    expect(onStatusFilterChange).toHaveBeenCalledTimes(3);
    expect(onStatusFilterChange).toHaveBeenCalledWith("SHIPPED");
  });

  it("supports ArrowRight and ArrowLeft roving focus with wrapping", () => {
    render(
      <VendorStatusTabs
        escrows={escrows}
        statusFilter="ALL"
        onStatusFilterChange={onStatusFilterChange}
      />
    );

    const tabs = screen.getAllByRole("tab");
    tabs[0].focus();
    expect(tabs[0]).toHaveFocus();

    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(tabs[1]).toHaveFocus();

    fireEvent.keyDown(tabs[0], { key: "ArrowLeft" });
    expect(tabs[tabs.length - 1]).toHaveFocus();
  });
});
