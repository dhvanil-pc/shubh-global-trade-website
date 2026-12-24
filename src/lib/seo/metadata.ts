import type { Metadata } from "next";
import { absoluteUrl } from "@/config/routes";
import { settings } from "@/config/settings";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
}

const SHARE_IMAGE = { url: "/images/brand/share.jpg", width: 1200, height: 630, alt: settings.companyName };

/** Complete metadata for one page. The canonical address always comes from the central routes. */
export function buildMetadata({ title, description, path, image }: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const images = [image ? { url: image, alt: title } : SHARE_IMAGE];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: settings.companyName,
      title,
      description,
      url,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images: images.map((entry) => entry.url) },
  };
}

interface CatalogMetadataItem {
  name: string;
  shortDescription: string;
  seoTitle: string | null;
  seoDescription: string | null;
}

/** Products and services: the owner's search wording if given, otherwise the name and summary. */
export function buildCatalogMetadata(item: CatalogMetadataItem, path: string): Metadata {
  return buildMetadata({
    title: item.seoTitle || `${item.name} | ${settings.companyName}`,
    description: item.seoDescription || item.shortDescription,
    path,
  });
}
