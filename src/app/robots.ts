import type { MetadataRoute } from "next";
import { absoluteUrl, ROUTES } from "@/config/routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ROUTES.admin },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
