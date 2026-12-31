import { Eye, EyeOff, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import { ADMIN_ROUTES, pageName } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { formatAgo, formatWhen } from "@/lib/admin/dates";
import type { Activity } from "@/lib/admin/queries";

/** The word for one item of each table, and the page where it is changed. */
const AREAS: Record<
  string,
  { noun: string; path: string; hasOwnPage: boolean; words?: Partial<typeof ACTIONS> }
> = {
  products: { noun: "Product", path: ADMIN_ROUTES.products, hasOwnPage: true },
  services: { noun: "Service", path: ADMIN_ROUTES.services, hasOwnPage: true },
  categories: { noun: "Category", path: ADMIN_ROUTES.categories, hasOwnPage: false },
  projects: { noun: "Work photo", path: ADMIN_ROUTES.projects, hasOwnPage: true },
  clients: { noun: "Client", path: ADMIN_ROUTES.clients, hasOwnPage: true },
  faqs: { noun: "Question", path: ADMIN_ROUTES.faqs, hasOwnPage: true },
  blog_posts: {
    noun: "Blog post",
    path: ADMIN_ROUTES.blog,
    hasOwnPage: true,
    // It can also wait for its date.
    words: { shown: "set to go live", hidden: "changed to a draft" },
  },
  blog_categories: { noun: "Blog category", path: ADMIN_ROUTES.blogCategories, hasOwnPage: false },
  product_models: { noun: "Model", path: ADMIN_ROUTES.models, hasOwnPage: true },
  site_settings: { noun: "Website Settings", path: ADMIN_ROUTES.settings, hasOwnPage: false },
  page_seo: { noun: "Words in Google", path: ADMIN_ROUTES.seo, hasOwnPage: false },
};

const ACTIONS: Record<Activity["action"], string> = {
  added: "added",
  changed: "changed",
  shown: "shown on the website",
  hidden: "hidden",
  deleted: "deleted",
};

const ICONS: Record<Activity["action"], LucideIcon> = {
  added: Plus,
  changed: Pencil,
  shown: Eye,
  hidden: EyeOff,
  deleted: Trash2,
};

/** What was changed in the panel, the latest first. The database keeps this record itself. */
export function ActivityList({ activity }: { activity: Activity[] }) {
  if (activity.length === 0)
    return <p className="text-slate">Nothing yet. Every change you make in this panel is listed here.</p>;
  return (
    <ul className="divide-y divide-line border-t border-line max-md:[&>li:nth-child(n+6)]:hidden">
      {activity.map((entry) => {
        const area = AREAS[entry.area];
        if (!area) return null;
        const name =
          entry.area === "site_settings"
            ? "Business details"
            : entry.area === "page_seo"
              ? pageName(entry.item_name)
              : entry.item_name;
        const Icon = ICONS[entry.action];
        const isGone = entry.action === "deleted";
        return (
          <li key={entry.id} className="group relative flex min-h-12 items-center gap-3 py-2.5 last:pb-0">
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-soft text-blue"
            >
              <Icon className="size-4 stroke-2" />
            </span>
            <p className="min-w-0 grow leading-snug wrap-anywhere">
              {isGone ? (
                <span className="font-semibold text-navy">{name}</span>
              ) : (
                <AdminLink
                  href={area.hasOwnPage ? `${area.path}/${entry.item_id}` : area.path}
                  className="font-semibold text-navy group-hover:text-blue after:absolute after:inset-0"
                >
                  {name}
                </AdminLink>
              )}{" "}
              <span className="text-slate">
                {area.noun} {area.words?.[entry.action] ?? ACTIONS[entry.action]}
              </span>
            </p>
            <p className="shrink-0 text-right text-sm text-slate" title={formatWhen(entry.created_at)}>
              {formatAgo(entry.created_at)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
