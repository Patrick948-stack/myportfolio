import type { Lang } from "@/lib/language";
import { en, type Dictionary } from "./en";
import { fr } from "./fr";

export type { Dictionary };
export const dictionaries: Record<Lang, Dictionary> = { en, fr };

/** A filter tag as visitors read it. A tag this site doesn't know stays as typed. */
export const tagName = (t: Dictionary, tag: string) => (Object.hasOwn(t.tags, tag) ? t.tags[tag as keyof Dictionary["tags"]] : tag);

/** Marks a link to something that exists only in English. Adds nothing on English pages. */
export const markEnglish = (t: Dictionary, label: string) => (t.inEnglish ? `${label} ${t.inEnglish}` : label);
