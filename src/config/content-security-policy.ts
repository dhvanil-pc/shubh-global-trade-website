/**
 * What a page may load and run. `inlineScripts` says which scripts inside the page itself are allowed: all of
 * them on the public pages, which are the same for everyone, and only the ones of this very answer in the panel.
 */
export function contentSecurityPolicy(inlineScripts: string): string {
  const development = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  return [
    "default-src 'self'",
    `script-src 'self' ${inlineScripts}${development}`,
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
}
