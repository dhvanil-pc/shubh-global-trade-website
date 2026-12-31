import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href: string;
}

/** The last crumb is the current page. With "isOneLine" a long name is cut short: the heading below says it in full. */
export function Breadcrumbs({ items, isOneLine }: { items: Crumb[]; isOneLine?: boolean }) {
  const trail = [{ label: "Home", href: ROUTES.home }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn("flex items-center gap-x-2 text-sm", !isOneLine && "flex-wrap")}>
        {trail.map((crumb, index) => {
          const isCurrent = index === trail.length - 1;
          return (
            <li
              key={crumb.href}
              className={cn("flex items-center gap-x-2", isCurrent && isOneLine && "min-w-0")}
            >
              {isCurrent ? (
                <span aria-current="page" className={cn(isOneLine && "truncate py-3")}>
                  {crumb.label}
                </span>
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
