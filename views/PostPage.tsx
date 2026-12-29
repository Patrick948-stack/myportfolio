import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { getPostBySlug } from "@/lib/blog";
import { dictionaries, markEnglish } from "@/dictionaries";
import { formatDate, type Lang } from "@/lib/language";
import { getPublicNativeArticleBySlug } from "@/lib/articles";
import { mdxComponents } from "@/components/blog/MDXComponents";
import ShareButtons from "@/components/blog/ShareButtons";
import Reveal from "@/components/Reveal";

const SITE_URL = "https://patrickmulikuza.com";

async function loadPost(slug: string) {
  const legacy = getPostBySlug(slug);
  if (legacy) {
    return {
      title: legacy.title,
      excerpt: legacy.excerpt,
      tags: legacy.tags,
      date: legacy.date,
      minutes: parseInt(legacy.readingTime),
      body: { type: "mdx" as const, content: legacy.content },
    };
  }

  const article = await getPublicNativeArticleBySlug(slug);
  if (!article) return null;

  const words = article.contentHtml.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return {
    title: article.title,
    excerpt: article.excerpt,
    tags: article.tags,
    date: article.publishedAt ?? article.createdAt,
    minutes: Math.max(1, Math.round(words / 200)),
    body: { type: "html" as const, content: article.contentHtml },
  };
}

export interface PostProps {
  params: Promise<{ slug: string }>;
}

export async function postMetadata({ params }: PostProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await loadPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} — Patrick Mulikuza`,
    description: post.excerpt,
    // Posts are only in English, so that is the one address for search engines.
    alternates: { canonical: `/blog/${slug}` },
  };
}

export default async function PostPage({ lang, params }: PostProps & { lang: Lang }) {
  const { slug } = await params;
  const post = await loadPost(slug);
  if (!post) notFound();
  const t = dictionaries[lang];

  const url = `${SITE_URL}/blog/${slug}`;

  return (
    <main className="min-h-screen bg-[#0a0b0d] text-white">
      <article className="px-[10%] pt-32 pb-24 side:pt-24">
        <Reveal className="mx-auto max-w-3xl">
          {post.tags && post.tags.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#ff004f]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#ff004f]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <h1 lang="en" className="text-4xl font-semibold leading-tight sm:text-5xl">
            {post.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-8 text-sm text-[#666]">
            <span>
              {formatDate(lang, post.date, "long")} · {markEnglish(t, t.blog.minutes(post.minutes))}
            </span>
            <ShareButtons title={post.title} url={url} />
          </div>

          <div lang="en" className="mt-10">
            {post.body.type === "mdx" ? (
              <MDXRemote
                source={post.body.content}
                components={mdxComponents}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                    rehypePlugins: [rehypeSlug, rehypeHighlight],
                  },
                }}
              />
            ) : (
              <div
                className="prose prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: post.body.content }}
              />
            )}
          </div>
        </Reveal>
      </article>
    </main>
  );
}
