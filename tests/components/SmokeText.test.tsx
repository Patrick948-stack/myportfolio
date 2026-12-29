import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SmokeText from "@/components/SmokeText";
import { ramp } from "@/lib/dots";

describe("SmokeText", () => {
  it("leaves the heading visible when the browser cannot draw", async () => {
    // jsdom has no canvas, which is exactly the failure this guards against.
    const { unmount } = render(
      <>
        <h2 data-smoke="form">My Work</h2>
        <SmokeText />
      </>
    );
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByRole("heading", { name: "My Work" })).toBeVisible();
    expect(document.querySelector("body > canvas")).toBeNull();
    unmount();
  });

  it("ramps smoothly and stays within 0 and 1", () => {
    expect(ramp(-1, 0, 1)).toBe(0);
    expect(ramp(0.5, 0, 1)).toBe(0.5);
    expect(ramp(2, 0, 1)).toBe(1);
  });
});
