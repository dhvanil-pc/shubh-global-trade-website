import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { settings } from "@/config/settings";
import "./globals.css";

/** One family for everything. Its width axis gives headings and figures a tighter, sturdier cut. */
const encodeSans = localFont({
  src: "../fonts/encode-sans.woff2",
  weight: "400 700",
  declarations: [{ prop: "font-stretch", value: "80% 100%" }],
  variable: "--font-encode",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(settings.siteUrl),
  title: settings.companyName,
  applicationName: settings.companyName,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#02366b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${encodeSans.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
