import type { NextConfig } from "next";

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

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75], ...supabaseImages() },
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
    optimizePackageImports: ["radix-ui"],
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  /** Category links from the old website. Old product links are handled in src/app/product. */
  async redirects() {
    const oldCategory = (value: string, destination: string) => ({
      source: "/products",
      has: [{ type: "query" as const, key: "category", value }],
      destination,
      permanent: true,
    });
    return [
      oldCategory("water-softener", "/products/water-softener"),
      oldCategory("pressure-pump", "/services/pressure-pump-service"),
    ];
  },
};

export default nextConfig;
