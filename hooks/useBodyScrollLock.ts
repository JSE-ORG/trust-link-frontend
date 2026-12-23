import { useEffect } from "react";

/**
 * Locks `document.body.style.overflow` to `"hidden"` while `locked` is true
 * and restores the previous overflow value when unlocked or unmounted.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [locked]);
}
