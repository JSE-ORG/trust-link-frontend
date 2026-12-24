import { fireEvent, render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { beforeEach, describe, expect, it, vi } from "vitest";

import VendorBulkActionBar from "../VendorBulkActionBar";

expect.extend(toHaveNoViolations);

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) => {
      if (key === "dashboard.selectedCount") {
        return `${options?.count ?? 0} selected`;
      }
      if (key === "dashboard.bulkActions") return "Bulk actions";
      if (key === "dashboard.exportSelected") return "Export Selected";
      if (key === "dashboard.clearSelection") return "Clear Selection";
      return key;
    },
  }),
}));

describe("VendorBulkActionBar", () => {
  const onExportSelected = vi.fn();
  const onClearSelection = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders toolbar with accessible live selection count", () => {
    const { rerender } = render(
      <VendorBulkActionBar
        selectedCount={1}
        onExportSelected={onExportSelected}
        onClearSelection={onClearSelection}
      />
    );

    expect(
      screen.getByRole("toolbar", { name: "Bulk actions" })
    ).toBeInTheDocument();

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("aria-atomic", "true");
    expect(status).toHaveTextContent("1 selected");

    rerender(
      <VendorBulkActionBar
        selectedCount={5}
        onExportSelected={onExportSelected}
        onClearSelection={onClearSelection}
      />
    );
    expect(screen.getByRole("status")).toHaveTextContent("5 selected");
  });

  it("calls onExportSelected when export button is clicked", () => {
    render(
      <VendorBulkActionBar
        selectedCount={2}
        onExportSelected={onExportSelected}
        onClearSelection={onClearSelection}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Export Selected" }));
    expect(onExportSelected).toHaveBeenCalledTimes(1);
  });

  it("calls onClearSelection on click and Enter/Space keyboard activation", () => {
    render(
      <VendorBulkActionBar
        selectedCount={3}
        onExportSelected={onExportSelected}
        onClearSelection={onClearSelection}
      />
    );

    const clearBtn = screen.getByRole("button", { name: "Clear Selection" });
    fireEvent.click(clearBtn);
    fireEvent.keyDown(clearBtn, { key: "Enter" });
    fireEvent.keyDown(clearBtn, { key: " " });

    expect(onClearSelection).toHaveBeenCalledTimes(3);
  });

  it("has no WCAG accessibility violations", async () => {
    const { container } = render(
      <VendorBulkActionBar
        selectedCount={2}
        onExportSelected={onExportSelected}
        onClearSelection={onClearSelection}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
