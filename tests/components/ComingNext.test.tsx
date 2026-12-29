import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ComingNext from "@/components/ComingNext";
import { LanguageProvider } from "@/components/LanguageProvider";
import type { ComingNextProject } from "@/types";

const project = (id: string, done = false): ComingNextProject => ({
  id,
  name: `Name ${id}`,
  needBehind: `Why ${id}`,
  description: `Idea ${id}`,
  techStack: ["Python"],
  todos: [
    { id: "1", text: "First step", done },
    { id: "2", text: "Second step", done: false },
  ],
});
const items = Array.from({ length: 21 }, (_, i) => project(`p${i}`, i === 1));

describe("ComingNext", () => {
  it("offers each project once to the keyboard and screen readers", () => {
    const { container } = render(<ComingNext content={{ items }} />);
    expect(container.querySelectorAll("[data-column] button")).toHaveLength(42);
    const reachable = screen.getAllByRole("button", { name: /^Name/ });
    expect(reachable.map((button) => button.textContent?.match(/Name p\d+/)?.[0])).toEqual(items.map(({ name }) => name));
    for (const button of container.querySelectorAll("[aria-hidden] button")) expect(button).toHaveAttribute("tabindex", "-1");
  });

  it("opens the plan of the chosen project and closes it", () => {
    render(<ComingNext content={{ items }} />);
    fireEvent.click(screen.getByRole("button", { name: "Name p3" }));
    const dialog = screen.getByRole("dialog", { name: "Name p3" });
    expect(within(dialog).getByText("Why p3")).toBeInTheDocument();
    expect(within(dialog).getByText("Idea p3")).toBeInTheDocument();
    expect(within(dialog).getByText("2 steps")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Name p1" }));
    expect(screen.getByText("1 of 2 steps done")).toBeInTheDocument();
  });

  it("doesn't open a plan at the end of a drag", () => {
    render(<ComingNext content={{ items }} />);
    const card = screen.getByRole("button", { name: "Name p0" });
    // jsdom's pointer events have no position, so these are mouse events by another name.
    const pointer = (type: string, clientX: number) => fireEvent(card, new MouseEvent(type, { clientX, button: 0, bubbles: true }));
    pointer("pointerdown", 200);
    pointer("pointermove", 120);
    pointer("pointerup", 120);
    fireEvent.click(card);
    expect(screen.queryByRole("dialog")).toBeNull();
    pointer("pointerdown", 200);
    pointer("pointerup", 200);
    fireEvent.click(card);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("can be paused, speaks French, and disappears when empty", () => {
    const { container, rerender } = render(<LanguageProvider lang="fr"><ComingNext content={{ items }} /></LanguageProvider>);
    expect(screen.getByRole("heading", { name: "À venir" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
    rerender(<LanguageProvider lang="fr"><ComingNext content={{ items: [] }} /></LanguageProvider>);
    expect(container).toBeEmptyDOMElement();
  });
});
