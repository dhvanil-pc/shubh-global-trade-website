import type { SizedImage } from "@/types/site";

/** The logo that ships with the website. It shows until one is added under Website Settings. */
export const FIRST_LOGO: SizedImage = { src: "/images/brand/logo.webp", alt: "", width: 746, height: 240 };
/** The same logo with white lettering, for navy grounds. */
export const FIRST_LOGO_ON_DARK: SizedImage = { ...FIRST_LOGO, src: "/images/brand/logo-on-dark.webp" };

export const isFirstLogo = (logo: SizedImage | null) =>
  logo?.src === FIRST_LOGO.src || logo?.src === FIRST_LOGO_ON_DARK.src;

/** The logo for navy grounds: the added one, or the one that belongs to the first logo. Otherwise there is none. */
export const logoOnDarkFor = (logo: SizedImage, onDark: SizedImage | null) =>
  onDark ?? (isFirstLogo(logo) ? FIRST_LOGO_ON_DARK : null);
