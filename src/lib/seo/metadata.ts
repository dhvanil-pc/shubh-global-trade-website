import type { Metadata } from "next";
import { absoluteUrl, postPath, ROUTES } from "@/config/routes";
import { getPageSeo, getSiteContent, getSettings } from "@/lib/site";
import { pageContent } from "@/content/pages";
import type { LivePost } from "@/lib/blog";
import { changedAt } from "@/lib/blog/dates";
import { listHref, type ListQuery } from "@/lib/blog/listing";
import { fill } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";
import type { SizedImage } from "@/types/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  /** The page's own photo, for WhatsApp, Facebook and others. Without one the picture of the website is shown. */
  photo?: SharePhoto | null;
  /** On a post of the blog: when it went live and when it was last changed. */
  article?: { publishedTime: string; modifiedTime: string; authors?: string[]; section?: string };
  /** The address of the original, when the same words stand elsewhere first. */
  canonical?: string | null;
  /** For a view that only repeats other pages, such as the results of a search. */
  isHidden?: boolean;
}

type SharePhoto = Pick<CatalogImage, "src" | "alt"> & Partial<Pick<SizedImage, "width" | "height">>;

const SHARE_WIDTH = 1200;

/**
 * The picture beside a shared link. Photos on the site are WebP, which some apps cannot show, so they go
 * through the image service: it answers with a JPEG to everything that does not ask for WebP.
 */
function shareImage(photo: SharePhoto | null | undefined, companyName: string) {
  if (!photo) return { url: "/images/brand/share.jpg", width: SHARE_WIDTH, height: 630, alt: companyName };
  const { src, alt, width, height } = photo;
  // The service makes a large picture smaller and never enlarges one.
  const shown = width && Math.min(width, SHARE_WIDTH);
  return {
    url: `/_next/image?url=${encodeURIComponent(src)}&w=${SHARE_WIDTH}&q=75`,
    ...(shown && height && { width: shown, height: Math.round((height * shown) / width) }),
    alt,
  };
}

/** Complete metadata for one page. The canonical address always comes from the central routes. */
async function buildMetadata(page: PageMetadataInput): Promise<Metadata> {
  const { title, description, path, photo, article, canonical, isHidden } = page;
  const { settings, seo } = await getSiteContent();
  const { companyName } = settings;
  const url = absoluteUrl(path);
  const image = shareImage(photo ?? seo.shareImage, companyName);
  return {
    title: { absolute: title },
    description,
    applicationName: companyName,
    alternates: { canonical: canonical ?? url },
    // Google and Bing look for their code on the homepage only.
    ...(path === ROUTES.home && {
      verification: {
        ...(seo.googleCode && { google: seo.googleCode }),
        ...(seo.bingCode && { other: { "msvalidate.01": seo.bingCode } }),
      },
    }),
    robots: { index: !isHidden, follow: true, "max-image-preview": "large" },
    openGraph: {
      ...(article ? { type: "article", ...article } : { type: "website" }),
      locale: "en_IN",
      siteName: companyName,
      title,
      description,
      url,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Fixed pages: the words and the picture from SEO Settings in the admin panel, then the page's usual photo. */
export async function pageMetadata(path: string, usualPhoto?: CatalogImage): Promise<Metadata> {
  const { title, description, shareImage: chosen } = await getPageSeo(path);
  return buildMetadata({ title, description, path, photo: chosen ?? usualPhoto });
}

interface CatalogMetadataItem {
  name: string;
  shortDescription: string;
  seoTitle: string | null;
  seoDescription: string | null;
  images: CatalogImage[];
}

/** Products and services: the owner's search wording if given, otherwise the name and summary. */
export async function catalogMetadata(item: CatalogMetadataItem, path: string): Promise<Metadata> {
  const { companyName } = await getSettings();
  return buildMetadata({
    title: item.seoTitle || `${item.name} | ${companyName}`,
    description: item.seoDescription || item.shortDescription,
    path,
    photo: item.images[0],
  });
}

/** The list of the blog. Each page of it has its own address; a search or a category is not for Google. */
export async function blogMetadata(query: ListQuery): Promise<Metadata> {
  const { title, description, shareImage: photo } = await getPageSeo(ROUTES.blog);
  return buildMetadata({
    title:
      query.page > 1 ? `${title} | ${fill(pageContent.blog.pageTitle, { page: String(query.page) })}` : title,
    description,
    path: listHref(ROUTES.blog, query),
    photo,
    isHidden: Boolean(query.q || query.category),
  });
}

/** A post of the blog: the words from its SEO settings if given, otherwise its title and summary. */
export async function postMetadata(post: LivePost, category?: string): Promise<Metadata> {
  const { companyName } = await getSettings();
  return buildMetadata({
    title: post.seoTitle || `${post.name} | ${companyName}`,
    description: post.seoDescription || post.shortDescription,
    path: postPath(post.slug),
    canonical: post.canonicalUrl,
    photo: post.shareImage ?? post.image,
    article: {
      publishedTime: post.publishAt,
      modifiedTime: changedAt(post),
      ...(post.author && { authors: [post.author] }),
      ...(category && { section: category }),
    },
  });
}
