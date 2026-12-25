/** The website's own address. The only public setting that depends on where the site runs. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://shubhglobaltrade.com").replace(
  /\/+$/,
  "",
);
