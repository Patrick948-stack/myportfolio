import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SoundProvider } from "@/components/SoundProvider";
import ProjectOrbit from "@/components/ProjectOrbit";

const project = { id: "a", title: "A", href: "#", alt: "A" };
const images = { portraitSrc: "/p.webp", depthSrc: "/d.webp" };

describe("ProjectOrbit", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  });

  it("is hidden from screen readers and loads nothing until it is near", () => {
    const { container } = render(<ProjectOrbit projects={[project]} {...images} />, { wrapper: SoundProvider });
    expect(container.querySelector(".orbit-stage")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("shows the photo, and no pause button, when WebGL is missing", () => {
    let arrive: (entries: { isIntersecting: boolean }[]) => void = () => {};
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: typeof arrive, options?: object) {
        if (options) arrive = callback;
      }
      observe() {}
      disconnect() {}
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(<ProjectOrbit projects={[project]} {...images} />, { wrapper: SoundProvider });
    // A fast jump down the page reports both at once. The last one counts.
    act(() => arrive([{ isIntersecting: false }, { isIntersecting: true }]));
    expect(container.querySelector("img")).toHaveAttribute("src", "/p.webp");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows nothing when a side has no projects", () => {
    const { container } = render(<ProjectOrbit projects={[]} {...images} />, { wrapper: SoundProvider });
    expect(container).toBeEmptyDOMElement();
  });
});
