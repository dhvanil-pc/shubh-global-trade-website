import { NextResponse } from "next/server";
import { LEGACY_PRODUCT_SLUGS, productPath, ROUTES } from "@/config/routes";
import { getCatalog } from "@/lib/catalog";

/**
 * Addresses from the old website (/product/commercial-ro).
 * Published products redirect permanently, and so do addresses of products we do not know: the list is the
 * nearest thing to them. A product that is only hidden goes to the list for now, because it can come back.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = LEGACY_PRODUCT_SLUGS[(await params).slug];
  const { products } = await getCatalog();
  const isLive = products.some((product) => product.slug === slug);
  const headers = { Location: isLive ? productPath(slug) : ROUTES.products };
  return new NextResponse(null, { status: slug && !isLive ? 307 : 308, headers });
}
