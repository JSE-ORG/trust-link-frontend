import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

function ScrollLockHarness({ locked }: { locked: boolean }) {
  useBodyScrollLock(locked);
  return null;
}

describe("useBodyScrollLock", () => {
  beforeEach(() => {
    document.body.style.overflow = "";
  });

  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("does not modify body overflow when initially unlocked", () => {
    document.body.style.overflow = "scroll";
    render(<ScrollLockHarness locked={false} />);
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("locks body overflow to hidden while active and restores previous value on unlock", () => {
    document.body.style.overflow = "scroll";
    const { rerender } = render(<ScrollLockHarness locked={true} />);

    expect(document.body.style.overflow).toBe("hidden");

    rerender(<ScrollLockHarness locked={false} />);
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("restores previous body overflow on unmount", () => {
    document.body.style.overflow = "auto";
    const { unmount } = render(<ScrollLockHarness locked={true} />);

    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("auto");
  });
});
