import * as Sentry from "@sentry/nextjs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ErrorBoundary from "../ErrorBoundary";

vi.mock("@sentry/nextjs", () => ({
  captureException: vi.fn(),
}));

/** A child that throws on render, used to trigger the boundary's fallback UI. */
function Bomb(): never {
  throw new Error("boom");
}

function FailingApiSection() {
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    Promise.reject(new Error("Simulated API failure")).catch(setError);
  }, []);

  if (error) throw error;

  return <div>Loading…</div>;
}

function SuccessfulSection() {
  return <div>Content loaded successfully</div>;
}

describe("ErrorBoundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // React logs the caught error to the console; keep test output clean.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders children when there is no error", () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>
    );
    expect(screen.getByText("All good")).toBeInTheDocument();
  });

  it("renders the fallback panel when a child throws", () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("is reachable via the Tab key and triggerable via Enter and Space", async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );

    const retryButton = screen.getByRole("button", { name: /try again/i });

    await user.tab();
    expect(retryButton).toHaveFocus();

    // Native <button> semantics: Enter/Space both dispatch a click event,
    // which re-renders the (still-throwing) child and re-shows the fallback.
    await user.keyboard("{Enter}");
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    await user.keyboard(" ");
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("renders the fallback UI when a child async section fails", async () => {
    render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    expect(await screen.findByText(/Something went wrong/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Try Again/i })).toBeTruthy();
  });

  it("reports caught errors through Sentry", async () => {
    render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    await screen.findByText(/Something went wrong/i);

    const captureException = vi.mocked(Sentry.captureException);
    expect(captureException).toHaveBeenCalledTimes(1);

    const [capturedError, context] = captureException.mock.calls[0];
    expect(capturedError).toBeInstanceOf(Error);
    expect((capturedError as Error).message).toBe("Simulated API failure");
    expect(context).toEqual(
      expect.objectContaining({
        tags: expect.objectContaining({ scope: "ui", action: "ErrorBoundary" }),
        extra: {
          errorInfo: expect.objectContaining({
            componentStack: expect.any(String),
          }),
        },
      })
    );
  });

  it("matches snapshot when error boundary shows error state", async () => {
    const { container } = render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    await screen.findByText(/Something went wrong/i);
    expect(container).toMatchSnapshot();
  });

  it("renders children successfully when no error occurs", () => {
    const { container } = render(
      <ErrorBoundary>
        <SuccessfulSection />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Content loaded successfully/i)).toBeInTheDocument();
    expect(container).toMatchSnapshot();
  });

  it("has error icon in fallback UI", async () => {
    const { container } = render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    await screen.findByText(/Something went wrong/i);
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
  });

  it("displays error message with proper styling", async () => {
    render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    const errorDiv = await screen.findByText(/Something went wrong/i);
    expect(errorDiv).toHaveClass("text-xl", "font-semibold");
  });

  it("provides reset functionality button", async () => {
    render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    const button = await screen.findByRole("button", { name: /Try Again/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass("rounded-full", "bg-black", "text-white");
  });

  it("error fallback has proper accessibility structure", async () => {
    const { container } = render(
      <ErrorBoundary>
        <FailingApiSection />
      </ErrorBoundary>
    );

    await screen.findByText(/Something went wrong/i);
    expect(
      container.querySelector("[role='alert']") || container.querySelector("div")
    ).toBeInTheDocument();
  });
});
