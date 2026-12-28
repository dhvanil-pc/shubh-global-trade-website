import {
  CalendarCheck,
  ClipboardCheck,
  Droplet,
  Filter,
  Package,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** The first word found decides the icon. */
const ICONS: [RegExp, LucideIcon][] = [
  [/survey|planning|test/i, ClipboardCheck],
  [/AMC|contract|annual|schedule/i, CalendarCheck],
  [/preventive|support/i, ShieldCheck],
  [/filter|resin|replacement/i, Filter],
  [/install|setup|repair|maintenance/i, Wrench],
  [/sales|supply|spare/i, Package],
];

/** Written out, because Tailwind finds class names by reading the files. */
const COLUMNS = ["", "", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4", "lg:grid-cols-5"];

interface SupportListProps {
  items: string[];
  /** Over the whole width of the page: up to five points stand beside each other, in equal columns. */
  isWide?: boolean;
}

/** What a service includes. A lone last point takes its whole row, so no row is half empty. */
export function SupportList({ items, isWide }: SupportListProps) {
  const isOneRow = isWide && items.length > 1 && items.length < COLUMNS.length;
  return (
    <ul
      className={cn(
        "grid content-start border-t-2 border-navy in-[.on-navy]:border-sky sm:grid-cols-2 sm:gap-x-6",
        isWide && items.length > 5 && "lg:grid-cols-3",
        isOneRow && COLUMNS[items.length],
      )}
    >
      {items.map((item) => {
        const Icon = ICONS.find(([words]) => words.test(item))?.[1] ?? Droplet;
        return (
          <li
            key={item}
            className={cn(
              "flex items-center gap-3 border-b border-line py-3 text-navy in-[.on-navy]:border-sky/30 in-[.on-navy]:text-white",
              isWide ? "sm:max-lg:last:odd:col-span-2" : "sm:last:odd:col-span-2",
              isWide && "text-[1.0625rem] font-semibold",
              isOneRow && "lg:flex-col lg:items-start lg:gap-2.5 lg:border-b-0 lg:pt-5 lg:pb-0",
            )}
          >
            <Icon
              aria-hidden
              className={cn(
                "size-5 shrink-0 stroke-[1.75] text-blue in-[.on-navy]:text-sky",
                isOneRow && "lg:size-7 lg:stroke-[1.6]",
              )}
            />
            {item}
          </li>
        );
      })}
    </ul>
  );
}
