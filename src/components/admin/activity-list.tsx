import { ADMIN_ROUTES, pageName } from "@/config/admin";
import { AdminLink } from "@/components/admin/admin-link";
import { formatWhen } from "@/lib/admin/dates";
import type { Activity } from "@/lib/admin/queries";

/** The word for one item of each table, and the page where it is changed. */
const AREAS: Record<string, { noun: string; path: string; hasOwnPage: boolean }> = {
  products: { noun: "Product", path: ADMIN_ROUTES.products, hasOwnPage: true },
  services: { noun: "Service", path: ADMIN_ROUTES.services, hasOwnPage: true },
  categories: { noun: "Category", path: ADMIN_ROUTES.categories, hasOwnPage: false },
  projects: { noun: "Project", path: ADMIN_ROUTES.projects, hasOwnPage: true },
  clients: { noun: "Client", path: ADMIN_ROUTES.clients, hasOwnPage: true },
  faqs: { noun: "Question", path: ADMIN_ROUTES.faqs, hasOwnPage: true },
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

/** What was changed in the panel, the latest first. The database keeps this record itself. */
export function ActivityList({ activity }: { activity: Activity[] }) {
  if (activity.length === 0) return <p>Nothing yet. Every change you make in this panel is listed here.</p>;
  return (
    <ul className="divide-y divide-line border-t-2 border-navy max-md:[&>li:nth-child(n+6)]:hidden">
      {activity.map((entry) => {
        const area = AREAS[entry.area];
        if (!area) return null;
        const name =
          entry.area === "site_settings"
            ? "Business details"
            : entry.area === "page_seo"
              ? pageName(entry.item_name)
              : entry.item_name;
        const isGone = entry.action === "deleted";
        return (
          <li
            key={entry.id}
            className="group relative flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 py-3 last:min-h-0 last:pb-0"
          >
            <p className="min-w-0 wrap-anywhere">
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
                {area.noun} {ACTIONS[entry.action]}
              </span>
            </p>
            <p className="text-slate max-md:text-[0.9375rem]">{formatWhen(entry.created_at)}</p>
          </li>
        );
      })}
    </ul>
  );
}
