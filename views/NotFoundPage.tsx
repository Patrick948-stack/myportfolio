"use client";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

/** `post` is for a missing blog post, which sends people back to the list. */
export default function NotFoundPage({ post = false }: { post?: boolean }) {
  const { t, to } = useLanguage();
  const words = t.notFound;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0a0b0d] px-[10%] text-center text-white">
      <p className="text-sm uppercase tracking-[0.3em] text-[#ff004f]">404</p>
      <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{post ? words.postTitle : words.pageTitle}</h1>
      <p className="mt-4 max-w-md text-balance text-[#ababab]">{post ? words.postText : words.pageText}</p>
      <Link
        href={to(post ? "/blog" : "/")}
        data-cursor="link"
        className="mt-8 rounded-full border border-[#ff004f] px-8 py-3 text-sm font-medium transition-colors duration-300 hover:bg-[#ff004f]"
      >
        {post ? words.postLink : words.pageLink}
      </Link>
    </main>
  );
}
