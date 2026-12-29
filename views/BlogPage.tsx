import type { Metadata } from "next";
import { getPublicArticles } from "@/lib/articles";
import { dictionaries } from "@/dictionaries";
import { addresses, type Lang } from "@/lib/language";
import { getLocalContent } from "@/lib/site-content";
import Reveal from "@/components/Reveal";
import FeaturedWriting from "@/components/blog/FeaturedWriting";
import ArticleCard from "@/components/blog/ArticleCard";

export function blogMetadata(lang: Lang): Metadata {
  const t = dictionaries[lang].blog;
  return { title: t.metaTitle, description: t.metaDescription, alternates: addresses(lang, "/blog") };
}

export default async function BlogPage({ lang }: { lang: Lang }) {
  const [items, content] = await Promise.all([getPublicArticles(), getLocalContent("writing", lang)]);

  return (
    <main className="min-h-screen bg-[#0a0b0d] text-white">
      <section className="px-[6%] pt-32 side:pt-24 md:px-[10%] pb-24">
        <Reveal>
          <h1 className="text-4xl font-semibold sm:text-6xl">{dictionaries[lang].blog.title}</h1>
          {content.subtitle && (
            <p className="mt-4 max-w-2xl text-lg text-[#ababab]">{content.subtitle}</p>
          )}
        </Reveal>

        <FeaturedWriting />

        {items.length > 0 && (
          <>
            <h2 className="mt-24 text-3xl font-semibold sm:text-4xl">{content.title}</h2>
            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, i) => {
                const key = item.source === "legacy" ? item.post.slug : item.article.id;
                return (
                  <Reveal key={key} delay={(i % 3) * 0.08}>
                    <ArticleCard item={item} lang={lang} />
                  </Reveal>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
