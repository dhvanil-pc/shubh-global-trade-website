/** A picture whose size is known, so the page never moves while it loads. */
export interface SizedImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** One photo of completed work. */
export interface Project {
  id: string;
  /** First line, shown large: the published capacity, or the kind of system when none was published. */
  headline: string;
  /** What was installed. */
  title: string;
  /** Projects with the same group name share one row on the projects page. */
  groupName: string;
  /** The product of the same kind. Its page is linked beside the group. */
  productId: string | null;
  image: SizedImage;
  /** Part to keep when the photo is cropped, as a CSS object-position. */
  focus: string;
  showOnHome: boolean;
  sortOrder: number;
  isPublished: boolean;
  updatedAt?: string;
}

export interface Client {
  id: string;
  name: string;
  /** A short second line under the name. */
  detail: string | null;
  logo: SizedImage;
  sortOrder: number;
  isPublished: boolean;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  /** Both set, or both empty. */
  linkLabel: string | null;
  linkHref: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt?: string;
}

export const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Weekday = (typeof WEEK)[number];
/** Times as "09:30". A day without times is a day the shop is closed. */
export type OpeningHours = Partial<Record<Weekday, { opens: string; closes: string } | null>>;

export interface SiteSettings {
  companyName: string;
  logo: SizedImage;
  /** The logo with white letters, for navy grounds. Empty: the normal logo on a small white card. */
  logoOnDark: SizedImage | null;
  email: string;
  phone: string;
  phoneSecondary: string | null;
  whatsappNumber: string;
  whatsappMessage: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  hours: OpeningHours;
  areasServed: string[];
  facebookUrl: string | null;
  instagramUrl: string | null;
  mapEmbedUrl: string | null;
  /** Who gets an email for each new enquiry. Empty: `email`. Never shown to visitors. */
  inquiryEmails: string[];
  /** Pages of the admin panel that are left out of its menu. */
  hiddenMenus: string[];
}

/** Title and text in Google for a fixed page, and its picture beside a shared link. */
export interface PageSeo {
  path: string;
  title: string;
  description: string;
  /** Empty: the usual picture. */
  shareImage?: SizedImage | null;
}

/** Search settings of the whole website. */
export interface WebsiteSeo {
  /** Shown beside a shared link when a page has no picture of its own. Empty: the company picture. */
  shareImage: SizedImage | null;
  /** Prove to Google and Bing that the website is yours. */
  googleCode: string | null;
  bingCode: string | null;
}

export interface SiteContent {
  settings: SiteSettings;
  pages: PageSeo[];
  seo: WebsiteSeo;
  projects: Project[];
  clients: Client[];
  faqs: Faq[];
}
