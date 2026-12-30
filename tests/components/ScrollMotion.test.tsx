import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import Reveal from "@/components/Reveal";
import Seam from "@/components/Seam";

afterEach(() => vi.unstubAllGlobals());

function watch() {
  const observers: { fire: (seen: boolean) => void; observe: ReturnType<typeof vi.fn> }[] = [];
  vi.stubGlobal("IntersectionObserver", class {
    observe = vi.fn();
    disconnect = vi.fn();
    constructor(callback: (updates: { isIntersecting: boolean }[]) => void) {
      observers.push({ fire: (isIntersecting) => callback([{ isIntersecting }]), observe: this.observe });
    }
  });
  return observers;
}

describe("Reveal", () => {
  it("leaves the motion to CSS where the browser can follow the scroll", () => {
    const observers = watch();
    vi.stubGlobal("CSS", { supports: () => true });
    render(<Reveal delay={0.1} className="mt-8">Hello</Reveal>);
    expect(observers).toHaveLength(0);
    expect(screen.getByText("Hello")).toHaveClass("reveal", "mt-8");
  });

  it("fades in once in other browsers, when it comes on screen", () => {
    const observers = watch();
    vi.stubGlobal("CSS", { supports: () => false });
    render(<Reveal>Hello</Reveal>);
    act(() => observers[0].fire(false));
    expect(screen.getByText("Hello")).not.toHaveAttribute("data-seen");
    act(() => observers[0].fire(true));
    expect(screen.getByText("Hello")).toHaveAttribute("data-seen");
  });
});

describe("Seam", () => {
  it("is decoration: hidden from screen readers and never in the way of a click", () => {
    const { container } = render(<Seam />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstChild).toHaveClass("pointer-events-none", "h-0");
  });
});
