import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./src/config/content-security-policy";
import { SITE_URL } from "./src/config/site";

/** Uploaded product photos come from the Supabase project named in the environment file. */
function supabaseImages(): Pick<
  NonNullable<NextConfig["images"]>,
  "remotePatterns" | "dangerouslyAllowLocalIP"
> {
  try {
    const url = new URL(process.env.SUPABASE_URL ?? "");
    return {
      remotePatterns: [new URL("/storage/v1/object/public/catalog/**", url)],
      // Only for a Supabase copy running on this computer.
      dangerouslyAllowLocalIP: ["localhost", "127.0.0.1"].includes(url.hostname),
    };
  } catch {
    return { remotePatterns: [] };
  }
}

/** The pages visitors see. The admin panel is not among them: it must never be kept by a browser. */
const PUBLIC_PAGES = [
  "/",
  "/products/:path*",
  "/services/:path*",
  "/blog/:path*",
  "/:page(projects|about|contact|faqs|request-a-quote|privacy|ahmedabad|gandhinagar)",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The round button of the development server covered the side menu. Errors are still shown.
  devIndicators: false,
  images: {
    // AVIF took up to nine times longer to prepare for a few KB less, which slowed the first visit to a page.
    formats: ["image/webp"],
    qualities: [75],
    // No photo is wider than 1600px, so the usual 2048 and 3840 only made pages longer and copies nobody needs.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // 512 fills the gap for cards, and matches the 480px wide photos of our jobs.
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 512],
    // Kept for 31 days. A changed photo needs a new file name; uploads get one by themselves.
    minimumCacheTTL: 2678400,
    ...supabaseImages(),
  },
  experimental: {
    // When on, every "page not found" lists the folders beside it in its code, and so the address of the admin
    // panel. It only helps links that are not loaded ahead, and ours are.
    optimisticRouting: false,
    // Some hosts (Hostinger) refuse the local connection to the separate programs that build the styles, and
    // the build fails. Threads need no connection. Next.js ignores this on Node 24, so such a host needs Node 22.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy("'unsafe-inline'") },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Browsers ignore this on http, so it changes nothing on this computer.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      // Always asked for again, but "no-store" would also stop the browser from showing a page at once when
      // the visitor comes back to it with the Back button.
      ...PUBLIC_PAGES.map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "private, no-cache" }],
      })),
      {
        source: "/sgtadmin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  /** The address with "www", and category links from the old website. Old product links: src/app/product. */
  async redirects() {
    const oldCategory = (value: string, destination: string) => ({
      source: "/products",
      has: [{ type: "query" as const, key: "category", value }],
      destination,
      permanent: true,
    });
    return [
      // One address for everyone: "www" sends visitors and Google on to the main one.
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: `www.${new URL(SITE_URL).host}` }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
      // A page of the old website. The photos of our work are the nearest thing to it.
      { source: "/testimonials", destination: "/projects", permanent: true },
      oldCategory("water-softener", "/products/water-softener"),
      oldCategory("pressure-pump", "/products/pressure-pump"),
    ];
  },
};

export default nextConfig;
