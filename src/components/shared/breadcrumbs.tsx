import Link from "next/link";
import { ROUTES } from "@/config/routes";

export interface Crumb {
  label: string;
  href: string;
}

/** The last crumb is the current page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail = [{ label: "Home", href: ROUTES.home }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm ">
        {trail.map((crumb, index) => {
          const isCurrent = index === trail.length - 1;
          return (
            <li key={crumb.href} className="flex items-center gap-x-2">
              {isCurrent ? (
                <span aria-current="page">{crumb.label}</span>
              ) : (
                <>
                  <Link prefetch href={crumb.href} className="text-link inline-block py-3">
                    {crumb.label}
                  </Link>
                  <span aria-hidden>/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
