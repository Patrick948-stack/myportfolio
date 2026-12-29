"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { dictionaries, type Dictionary } from "@/dictionaries";
import { inLang, type Lang } from "@/lib/language";

const LanguageContext = createContext<Lang>("en");

export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LanguageContext.Provider value={lang}>{children}</LanguageContext.Provider>;
}

/** The page's language, its words (`t`), and `to`, which keeps a link in that language. */
export function useLanguage(): { lang: Lang; t: Dictionary; to: (href: string) => string } {
  const lang = useContext(LanguageContext);
  return useMemo(() => ({ lang, t: dictionaries[lang], to: (href: string) => inLang(lang, href) }), [lang]);
}
