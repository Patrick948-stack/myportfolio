import Link from "next/link";
import { FaArrowRight, FaArrowUpRightFromSquare } from "react-icons/fa6";
import type { WritingItem } from "@/types";
import { dictionaries, markEnglish } from "@/dictionaries";
import { formatDate, inLang, type Lang } from "@/lib/language";
import TiltCard from "@/components/TiltCard";

function readingMinutes(html: string) {
  const words = html
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export default function ArticleCard({ item, lang = "en" }: { item: WritingItem; lang?: Lang }) {
  const t = dictionaries[lang];
  const date = (iso: string) => formatDate(lang, iso, "short");
  if (item.source === "legacy") {
    const post = item.post;
    return (
      <Link href={inLang(lang, `/blog/${post.slug}`)} data-cursor="view" className="block h-full">
        <CardShell
          tags={post.tags}
          title={post.title}
          excerpt={post.excerpt}
          coverImage={post.coverImage}
        >
          <span>{date(post.date)}</span>
          <span className="flex items-center gap-1 text-[#ff004f]">
            {markEnglish(t, t.blog.minutes(parseInt(post.readingTime)))} <FaArrowRight className="text-[10px]" />
          </span>
        </CardShell>
      </Link>
    );
  }

  const article = item.article;
  const published = date(article.publishedAt ?? article.createdAt);

  if (article.type === "link") {
    return (
      <a
        href={article.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="link"
        className="block h-full"
      >
        <CardShell
          tags={article.tags}
          title={article.title}
          excerpt={article.excerpt}
          coverImage={article.coverImage}
        >
          <span>{published}</span>
          <span className="flex items-center gap-1 text-[#ff004f]">
            {markEnglish(t, t.blog.readOnSite)} <FaArrowUpRightFromSquare className="text-[10px]" />
          </span>
        </CardShell>
      </a>
    );
  }

  return (
    <Link href={inLang(lang, `/blog/${article.slug}`)} data-cursor="view" className="block h-full">
      <CardShell
        tags={article.tags}
        title={article.title}
        excerpt={article.excerpt}
        coverImage={article.coverImage}
      >
        <span>{published}</span>
        <span className="flex items-center gap-1 text-[#ff004f]">
          {markEnglish(t, t.blog.minutes(readingMinutes(article.contentHtml)))} <FaArrowRight className="text-[10px]" />
        </span>
      </CardShell>
    </Link>
  );
}

function CardShell({
  tags,
  title,
  excerpt,
  coverImage,
  children,
}: {
  tags?: string[];
  title: string;
  excerpt: string;
  coverImage?: string;
  children: React.ReactNode;
}) {
  return (
    <TiltCard
      maxTilt={6}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#141414] transition-colors duration-300 hover:border-[#ff004f]/50"
    >
      {coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverImage} alt="" className="h-40 w-full object-cover" />
      )}
      <div className="flex flex-1 flex-col p-8">
        {tags && tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#ff004f]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#ff004f]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        <h3 lang="en" className="mb-3 text-xl font-semibold leading-snug text-white">{title}</h3>
        <p lang="en" className="mb-6 flex-1 text-sm leading-relaxed text-[#ababab]">{excerpt}</p>
        <div className="flex items-center justify-between text-xs text-[#666] group-hover:gap-2">
          {children}
        </div>
      </div>
    </TiltCard>
  );
}
