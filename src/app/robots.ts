import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/routes";

/**
 * The admin panel is not named here: this file is public, so that would tell everyone its address.
 * Search engines are kept out by its login and by "noindex, nofollow" (next.config.ts and the panel layout).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
