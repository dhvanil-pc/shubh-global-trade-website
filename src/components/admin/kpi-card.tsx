import type { LucideIcon } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  /** What the figure means, for example "2 hidden". */
  detail: string;
  href: string;
  className?: string;
}

/** One figure of the dashboard. The whole card opens the page it is about. */
export function KpiCard({ icon: Icon, label, value, detail, href, className }: KpiCardProps) {
  return (
    <li className={className}>
      <AdminLink
        href={href}
        className="flex h-full flex-col rounded-card border-2 border-white bg-white p-4 transition-colors duration-150 hover:border-blue md:p-5"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="leading-tight font-semibold text-navy">{label}</span>
          <Icon aria-hidden className="size-6 shrink-0 stroke-[1.75] text-blue max-[359px]:hidden" />
        </span>
        <span className="block pt-3">
          <span className="figures block text-h2 leading-none text-navy">{value}</span>
          <span className="mt-2 block leading-snug text-slate max-md:text-[0.9375rem]">{detail}</span>
        </span>
      </AdminLink>
    </li>
  );
}
