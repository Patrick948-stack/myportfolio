"use client";
import { usePathname } from "next/navigation";
import { inLang, otherLang, splitPath } from "@/lib/language";
import { useLanguage } from "./LanguageProvider";

/**
 * A link to this page in the other language. It is a plain link because each
 * language is its own document, so the browser loads the page anew either way.
 */
export default function LanguageSwitch({ section }: { section?: string }) {
  const { lang, t } = useLanguage();
  const other = otherLang(lang);
  const page = inLang(other, splitPath(usePathname() ?? "/").path);

  /** Adds the chosen project and the section on screen, which can change without a render. */
  function aim({ currentTarget }: { currentTarget: HTMLAnchorElement }) {
    const search = new URLSearchParams(window.location.search);
    search.delete("intro");
    const query = search.size ? `?${search}` : "";
    currentTarget.href = page + query + (section ? `#${section}` : "");
    // Changing language isn't a first visit, so the landing page skips its intro.
    try {
      sessionStorage.setItem("intro", "1");
    } catch {}
  }

  return (
    <a
      href={page}
      hrefLang={other}
      lang={other}
      aria-label={t.switchLanguage}
      data-cursor="link"
      onPointerDown={aim}
      onClick={aim}
      className="relative flex h-8 w-[4.25rem] items-center rounded-full border border-white/15 bg-[#141414] text-xs font-medium transition-colors duration-200 hover:border-[#ff004f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
    >
      <span aria-hidden className={`absolute left-[3px] h-6 w-[1.875rem] rounded-full bg-white ${lang === "fr" ? "translate-x-[1.875rem]" : ""}`} />
      {(["en", "fr"] as const).map((name) => (
        <span key={name} aria-hidden className={`relative flex-1 text-center ${name === lang ? "text-[#0a0b0d]" : "text-[#ababab]"}`}>
          {name.toUpperCase()}
        </span>
      ))}
    </a>
  );
}
