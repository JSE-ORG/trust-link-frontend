import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import KeyboardShortcutHelp from "../KeyboardShortcutHelp";

describe("KeyboardShortcutHelp", () => {
  it("opens on ? and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<KeyboardShortcutHelp />);

    await user.keyboard("?");

    expect(
      await screen.findByRole("dialog", { name: "Keyboard shortcuts" })
    ).toBeInTheDocument();
    expect(screen.getByText("Open the command palette")).toBeInTheDocument();
    expect(
      screen.getByText("Move between tabs where supported")
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open while typing in a text input", async () => {
    const user = userEvent.setup();
    render(
      <>
        <input aria-label="Search" />
        <KeyboardShortcutHelp />
      </>
    );

    await user.type(screen.getByRole("textbox", { name: "Search" }), "?");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open while typing in a contenteditable region", () => {
    render(
      <>
        <div contentEditable role="textbox" aria-label="Editor" />
        <KeyboardShortcutHelp />
      </>
    );

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Editor" }), {
      key: "?",
    });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
