import { getAllSlugs } from "@/lib/blog";
import PostPage, { postMetadata, type PostProps } from "@/views/PostPage";

export const generateStaticParams = () => getAllSlugs().map((slug) => ({ slug }));
export const generateMetadata = (props: PostProps) => postMetadata(props);

export default function Page(props: PostProps) {
  return <PostPage lang="fr" {...props} />;
}
