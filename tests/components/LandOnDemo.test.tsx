import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import LandOnDemo from "@/components/LandOnDemo";

const scroll = vi.fn();
beforeEach(() => {
  scroll.mockClear();
  Element.prototype.scrollIntoView = scroll;
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(false);
});
afterEach(() => {
  vi.restoreAllMocks();
  window.location.hash = "";
});

const show = (hash: string) => {
  window.location.hash = hash;
  // eslint-disable-next-line @next/next/no-img-element -- a stand-in for the cover
  render(<article><img src="/a.webp" alt="Cover" /><section id="try-it" /><LandOnDemo /></article>);
  return screen.getByAltText("Cover");
};

it("aims at the demo again once the cover has loaded", () => {
  const cover = show("#try-it");
  expect(scroll).not.toHaveBeenCalled();
  fireEvent.load(cover);
  expect(scroll).toHaveBeenCalledTimes(1);
});

it("leaves the page alone once the visitor scrolls", () => {
  const cover = show("#try-it");
  fireEvent.wheel(window);
  fireEvent.load(cover);
  expect(scroll).not.toHaveBeenCalled();
});

it("does nothing without a link to the demo", () => {
  fireEvent.load(show(""));
  expect(scroll).not.toHaveBeenCalled();
});
