"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const shortcuts = [
  { keys: "⌘ / Ctrl + K", description: "Open the command palette" },
  { keys: "Esc", description: "Close the current dialog" },
  { keys: "Tab", description: "Move focus to the next control" },
  { keys: "Shift + Tab", description: "Move focus to the previous control" },
  { keys: "← / →", description: "Move between tabs where supported" },
  { keys: "?", description: "Open this shortcut guide" },
];

function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, [role='textbox']") !== null
  );
}

export default function KeyboardShortcutHelp() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "?" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTextEntryTarget(event.target)
      ) {
        return;
      }

      event.preventDefault();
      setIsOpen(true);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader className="mb-6">
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Shortcuts available throughout TrustLink.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-3">
          {shortcuts.map(({ keys, description }) => (
            <li
              key={keys}
              className="flex items-center justify-between gap-4 text-sm"
            >
              <span>{description}</span>
              <kbd className="shrink-0 rounded border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900">
                {keys}
              </kbd>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
