import type { Metadata } from "next";

export type Lang = "en" | "fr";

/** Approved 2026-12-29. Shows the EN/FR switch and lets search engines in; false hides both. */
const APPROVED = true;
// NEXT_PUBLIC_SHOW_FRENCH=1 turns it on for one preview, without a code change.
export const FRENCH_IS_ON: boolean = APPROVED || process.env.NEXT_PUBLIC_SHOW_FRENCH === "1";

export const otherLang = (lang: Lang): Lang => (lang === "en" ? "fr" : "en");

/** The address alone decides the language. `path` is the same page's English address. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const french = pathname.match(/^\/fr(\/.*)?$/);
  return french ? { lang: "fr", path: french[1] || "/" } : { lang: "en", path: pathname };
}

/** Files and the admin have one address, whatever the language. */
const SHARED = /^\/(admin|api|images)(\/|$)|\.(pdf|webp|png|jpe?g|svg|mp4|json)$/i;

/** The same address in a language. Leaves other sites, #sections, and files alone. */
export function inLang(lang: Lang, href: string): string {
  const [path] = href.split(/[?#]/);
  if (lang === "en" || !/^\/(?!\/)/.test(path) || SHARED.test(path) || splitPath(path).lang === "fr") return href;
  return path === "/" ? `/fr${href.slice(1)}` : `/fr${href}`;
}

/** Tells search engines which address is the main one, and where the other language is. */
export function addresses(lang: Lang, path: string): Metadata["alternates"] {
  return {
    canonical: inLang(lang, path),
    ...(FRENCH_IS_ON && { languages: { en: path, fr: inLang("fr", path), "x-default": path } }),
  };
}

const LOCALES = { en: "en-US", fr: "fr-FR" };

export const formatDate = (lang: Lang, iso: string, month: "short" | "long") =>
  new Date(iso).toLocaleDateString(LOCALES[lang], { month, day: "numeric", year: "numeric" });
