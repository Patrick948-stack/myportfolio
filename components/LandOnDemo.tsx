"use client";
import { useEffect } from "react";

/**
 * A link such as #try-it scrolls down before the cover picture has loaded.
 * The picture then pushes the page down and the scroll stops too early, so
 * this aims again once it is in, unless the visitor has started to scroll.
 */
export default function LandOnDemo() {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    const cover = document.querySelector<HTMLImageElement>("article img");
    if (!target || !cover) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    for (const name of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(name, () => listeners.abort(), { passive: true, signal });
    }
    const aim = () => {
      target.scrollIntoView();
      listeners.abort();
    };
    if (cover.complete) aim();
    else cover.addEventListener("load", aim, { signal });
    return () => listeners.abort();
  }, []);
  return null;
}
