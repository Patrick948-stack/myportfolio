import type { Lang } from "@/lib/language";

export const isBlank = (value: unknown): boolean =>
  value == null || (typeof value === "string" && !value.trim()) || (Array.isArray(value) && value.every(isBlank));

/**
 * Content from the admin in one language. Wherever an item has an `fr` object,
 * its text replaces the English, except for any field that is missing or blank.
 */
export function inLanguage<T>(content: T, lang: Lang): T {
  if (Array.isArray(content)) return content.map((item) => inLanguage(item, lang)) as T;
  if (typeof content !== "object" || content === null) return content;

  const { fr, ...shared } = content as Record<string, unknown>;
  const result = Object.fromEntries(Object.entries(shared).map(([name, value]) => [name, inLanguage(value, lang)]));
  if (lang === "fr" && fr && typeof fr === "object") {
    for (const [name, value] of Object.entries(fr)) if (!isBlank(value)) result[name] = value;
  }
  return result as T;
}
