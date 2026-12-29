"use client";
import { useMemo } from "react";
import { drawingFor } from "@/data/binary-art";

/**
 * The digits of a drawing. They have to be the same on the server and in the
 * browser, so they come from a simple formula instead of Math.random().
 */
export function digitsFor(id: string) {
  let seed = [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  const digit = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return (seed >>> 16) & 1 ? "1" : "0";
  };
  const drawing = drawingFor(id).join("\n");
  /** The digits of one color, with spaces where the other colors go. */
  const layer = (kind: string) => drawing.replace(/[^\n]/g, (mark) => (mark === kind ? digit() : " "));
  return { dim: layer("."), bright: layer("#"), pink: layer("*") };
}

/** A project's drawing in ones and zeros. The name beside it says what it is. */
export default function BinaryArt({ id, className = "" }: { id: string; className?: string }) {
  const { dim, bright, pink } = useMemo(() => digitsFor(id), [id]);
  return (
    <div aria-hidden className={`binary relative w-max whitespace-pre select-none ${className}`}>
      <span className="block text-white/16">{dim}</span>
      <span data-digits className="absolute inset-0 text-white/90">{bright}</span>
      <span data-digits className="absolute inset-0 text-[#ff2e6d]">{pink}</span>
    </div>
  );
}

/** Flips a few of a drawing's digits, without changing the picture. */
export function flipDigits(art: Element) {
  for (const layer of art.querySelectorAll("[data-digits]")) {
    const text = layer.firstChild;
    if (!text?.nodeValue) continue;
    text.nodeValue = text.nodeValue.replace(/[01]/g, (digit) => (Math.random() < 0.08 ? (digit === "0" ? "1" : "0") : digit));
  }
}
