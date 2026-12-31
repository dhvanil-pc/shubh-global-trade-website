import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PostView } from "@/components/blog/post-view";
import { JsonLd } from "@/components/shared/json-ld";
import { postPath } from "@/config/routes";
import { getBlog, getPost, movedTo, type LivePost } from "@/lib/blog";
import { postMetadata } from "@/lib/seo/metadata";
import { postData } from "@/lib/seo/structured-data";
import { getSettings } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** The post with the name of its category, or the way to its new address, or "page not found". */
async function findPost({ params }: PageProps): Promise<{ post: LivePost; category?: string }> {
  const { slug } = await params;
  const [post, { categories }] = await Promise.all([getPost(slug), getBlog()]);
  if (post) return { post, category: categories.find(({ id }) => id === post.categoryId)?.name };
  const now = await movedTo(slug);
  if (now) permanentRedirect(postPath(now));
  notFound();
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { post, category } = await findPost(props);
  return postMetadata(post, category);
}

export default async function PostPage(props: PageProps) {
  const [{ post, category }, settings] = await Promise.all([findPost(props), getSettings()]);
  return (
    <>
      <JsonLd data={postData(post, settings, category)} />
      <PostView post={post} />
    </>
  );
}
