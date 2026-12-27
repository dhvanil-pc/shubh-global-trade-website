import "server-only";
import { savedClients } from "@/content/clients";
import { savedFaqs } from "@/content/faqs";
import { savedPages } from "@/content/page-meta";
import { savedProjects } from "@/content/projects";
import { savedSettings } from "@/content/site-settings";
import {
  clientFromRow,
  faqFromRow,
  pageFromRow,
  projectFromRow,
  settingsFromRow,
  websiteSeoFromRow,
} from "@/lib/site/rows";
import { convertRows, createCachedReader } from "@/lib/supabase/cached-reader";
import type { PageSeo, SiteContent, SiteSettings } from "@/types/site";

/** Business details, search texts, projects, clients and questions that visitors may see. */
export const getSiteContent = createCachedReader<SiteContent>({
  name: "site-content",
  async read(client) {
    const published = (table: "projects" | "clients" | "faqs") =>
      client.from(table).select("*").eq("is_published", true).order("sort_order").order("created_at");
    const [settings, pages, projects, clients, faqs] = await Promise.all([
      client.from("site_settings").select("*").maybeSingle(),
      client.from("page_seo").select("*"),
      published("projects"),
      published("clients"),
      published("faqs"),
    ]);
    const error = settings.error ?? pages.error ?? projects.error ?? clients.error ?? faqs.error;
    if (error) throw new Error(error.message);
    return {
      settings: settings.data ? settingsFromRow(settings.data) : savedSettings,
      pages: convertRows(pages.data, pageFromRow),
      seo: websiteSeoFromRow(settings.data),
      projects: convertRows(projects.data, projectFromRow),
      clients: convertRows(clients.data, clientFromRow),
      faqs: convertRows(faqs.data, faqFromRow),
    };
  },
  saved: () => ({
    settings: savedSettings,
    pages: savedPages,
    seo: websiteSeoFromRow(null),
    projects: savedProjects,
    clients: savedClients,
    faqs: savedFaqs,
  }),
});

export const getSettings = async (): Promise<SiteSettings> => (await getSiteContent()).settings;

/** Title, text and picture of a fixed page. Every page has saved wording, so none is ever without. */
export async function getPageSeo(path: string): Promise<PageSeo> {
  const { pages } = await getSiteContent();
  const page = pages.find((entry) => entry.path === path) ?? savedPages.find((entry) => entry.path === path);
  if (!page) throw new Error(`No search texts for ${path}. Add them to src/content/page-meta.ts.`);
  return page;
}
