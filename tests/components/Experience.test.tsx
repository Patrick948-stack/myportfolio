import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "../test-utils";
import Experience from "@/components/Experience";
import type { AboutContent } from "@/types";

const content: AboutContent = {
  bio: [],
  skills: [{ category: "Languages", iconKey: "code", items: ["Python"] }],
  experiences: [
    { period: "2026", role: "Engineer", org: "Acme", description: "Built rockets.", category: "Robotics", link: "https://example.com" },
    { period: "2025", role: "Intern", org: "Globex", description: "Fixed motors." },
  ],
  educations: [{ year: "2028", institution: "Whitman", location: "WA", degree: "BA" }],
};

function setLayout(wide: boolean) {
  vi.stubGlobal("matchMedia", () => ({
    matches: wide,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
}

const row = (name: RegExp) => screen.getByRole("button", { name });

describe("Experience", () => {
  beforeEach(() => setLayout(true));

  it("opens the newest job and keeps every entry's text in the page", () => {
    renderWithProviders(<Experience content={content} />);
    expect(row(/Acme/)).toHaveAttribute("aria-expanded", "true");
    expect(row(/Globex/)).toHaveAttribute("aria-expanded", "false");
    for (const text of ["Built rockets.", "Fixed motors.", "Python", "WA"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Visit Acme" })).toHaveAttribute("href", "https://example.com");
  });

  it("always keeps one entry open side by side", () => {
    renderWithProviders(<Experience content={content} />);
    fireEvent.click(row(/Whitman/));
    fireEvent.click(row(/Whitman/));
    expect(row(/Whitman/)).toHaveAttribute("aria-expanded", "true");
    expect(row(/Acme/)).toHaveAttribute("aria-expanded", "false");
  });

  it("folds an open row when tapped in the accordion", () => {
    setLayout(false);
    renderWithProviders(<Experience content={content} />);
    fireEvent.click(row(/Acme/));
    expect(row(/Acme/)).toHaveAttribute("aria-expanded", "false");
  });

  it("opens a row only when the pointer rests on it", () => {
    vi.useFakeTimers();
    renderWithProviders(<Experience content={content} />);
    fireEvent.pointerEnter(row(/Globex/));
    fireEvent.pointerLeave(row(/Globex/));
    fireEvent.pointerEnter(row(/Whitman/));
    act(() => vi.advanceTimersByTime(59));
    expect(row(/Acme/)).toHaveAttribute("aria-expanded", "true");
    act(() => vi.advanceTimersByTime(1));
    expect(row(/Whitman/)).toHaveAttribute("aria-expanded", "true");
    expect(row(/Globex/)).toHaveAttribute("aria-expanded", "false");
    vi.useRealTimers();
  });

  it("opens a focused row and lets at most three panels wipe away", () => {
    const jobs = ["A1", "B2", "C3", "D4", "E5"].map((org) => ({ period: "2026", role: "Engineer", org, description: org }));
    const { container } = renderWithProviders(<Experience content={{ ...content, experiences: jobs }} />);
    for (const { org } of jobs) fireEvent.focus(row(new RegExp(org)));
    const states = [...container.querySelectorAll("[data-experience-panel]")].map((el) => el.getAttribute("data-experience-panel"));
    expect(states.slice(0, 5)).toEqual(["closed", "closing", "closing", "closing", "open"]);
  });
});
