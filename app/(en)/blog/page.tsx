import BlogPage, { blogMetadata } from "@/views/BlogPage";

// Reads the live database, which a build has no access to.
export const dynamic = "force-dynamic";
export const metadata = blogMetadata("en");

export default function Page() {
  return <BlogPage lang="en" />;
}
