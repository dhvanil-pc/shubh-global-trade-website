import type { LucideIcon } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";
import { cn } from "@/lib/utils";

const TONES = {
  orange: "bg-orange-soft text-orange",
  blue: "bg-blue-soft text-blue",
  green: "bg-success-soft text-green",
  purple: "bg-purple-soft text-purple",
};

interface KpiCardProps {
  icon: LucideIcon;
  tone: keyof typeof TONES;
  label: string;
  value: number;
  /** What the figure means, for example "2 hidden". */
  detail: string;
  href: string;
  className?: string;
}

/** One figure of the dashboard. The whole card opens the page it is about. */
export function KpiCard({ icon: Icon, tone, label, value, detail, href, className }: KpiCardProps) {
  return (
    <li className={className}>
      <AdminLink
        href={href}
        className="admin-card flex h-full flex-col justify-between gap-2 p-4 transition-[border-color,box-shadow,translate] duration-200 hover:border-sky hover:shadow-[0_6px_18px_rgb(1_27_56/0.08)] motion-safe:hover:-translate-y-0.5 md:px-5"
      >
        <span className="flex items-center justify-between gap-2">
          <span className="text-[0.9375rem] leading-tight font-semibold text-slate">{label}</span>
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full max-[359px]:hidden",
              TONES[tone],
            )}
          >
            <Icon aria-hidden className="size-5 stroke-[1.75]" />
          </span>
        </span>
        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="figures text-[2rem] leading-none text-navy">{value}</span>
          <span className="text-sm leading-snug text-slate max-sm:w-full">{detail}</span>
        </span>
      </AdminLink>
    </li>
  );
}
