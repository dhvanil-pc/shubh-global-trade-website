import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { PageProgress } from "@/components/shared/page-progress";
import { SITE_URL } from "@/config/site";
import { savedSettings } from "@/content/site-settings";
import "./globals.css";

/** One family for everything. Its width axis gives headings and figures a tighter, sturdier cut. */
const encodeSans = localFont({
  src: "../fonts/encode-sans.woff2",
  weight: "400 700",
  declarations: [{ prop: "font-stretch", value: "80% 100%" }],
  variable: "--font-encode",
  display: "swap",
  // Next.js measures the narrowest cut of the font. The stand-in with the right width is in globals.css.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: savedSettings.companyName,
  applicationName: savedSettings.companyName,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#02366b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${encodeSans.variable} antialiased`}>
      <body>
        <Suspense>
          <PageProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
