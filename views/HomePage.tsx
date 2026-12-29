import type { Metadata } from "next";
import Hero from "@/components/Hero";
import { addresses, type Lang } from "@/lib/language";
import { getLocalContent } from "@/lib/site-content";

export const homeMetadata = (lang: Lang): Metadata => ({ alternates: addresses(lang, "/") });

export default async function HomePage({ lang }: { lang: Lang }) {
  return (
    <main>
      <Hero content={await getLocalContent("hero", lang)} />
    </main>
  );
}
