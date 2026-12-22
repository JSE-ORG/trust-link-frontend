import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import RouteGroupErrorBoundary from "./error";

describe("Dashboard error boundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a retry button with explicit type="button" that calls reset()', async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();
    const user = userEvent.setup();

    render(<RouteGroupErrorBoundary error={new Error("boom")} reset={reset} />);

    const retryButton = screen.getByRole("button", { name: /try again/i });
    expect(retryButton).toHaveAttribute("type", "button");

    await user.click(retryButton);
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
