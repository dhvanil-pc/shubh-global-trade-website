import type { Metadata } from "next";
import { absoluteUrl } from "@/config/routes";
import { getPageSeo, getSettings } from "@/lib/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
}

/** Complete metadata for one page. The canonical address always comes from the central routes. */
async function buildMetadata({ title, description, path }: PageMetadataInput): Promise<Metadata> {
  const { companyName } = await getSettings();
  const url = absoluteUrl(path);
  const image = { url: "/images/brand/share.jpg", width: 1200, height: 630, alt: companyName };
  return {
    title: { absolute: title },
    description,
    applicationName: companyName,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: companyName,
      title,
      description,
      url,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** Fixed pages: the words from the SEO Settings page of the admin panel. */
export const pageMetadata = async (path: string) => buildMetadata(await getPageSeo(path));

interface CatalogMetadataItem {
  name: string;
  shortDescription: string;
  seoTitle: string | null;
  seoDescription: string | null;
}

/** Products and services: the owner's search wording if given, otherwise the name and summary. */
export async function catalogMetadata(item: CatalogMetadataItem, path: string): Promise<Metadata> {
  const { companyName } = await getSettings();
  return buildMetadata({
    title: item.seoTitle || `${item.name} | ${companyName}`,
    description: item.seoDescription || item.shortDescription,
    path,
  });
}
