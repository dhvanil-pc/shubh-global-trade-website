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

/** The first word found decides the icon. */
const ICONS: [RegExp, LucideIcon][] = [
  [/survey|planning|test/i, ClipboardCheck],
  [/AMC|contract|annual|schedule/i, CalendarCheck],
  [/preventive|support/i, ShieldCheck],
  [/filter|resin|replacement/i, Filter],
  [/install|setup|repair|maintenance/i, Wrench],
  [/sales|supply|spare/i, Package],
];

export function SupportList({ items }: { items: string[] }) {
  return (
    <ul className="grid content-start border-t-2 border-navy sm:grid-cols-2 sm:gap-x-6">
      {items.map((item) => {
        const Icon = ICONS.find(([words]) => words.test(item))?.[1] ?? Droplet;
        return (
          <li key={item} className="flex items-center gap-3 border-b border-line py-3 text-navy">
            <Icon aria-hidden className="size-5 shrink-0 stroke-[1.75] text-blue" />
            {item}
          </li>
        );
      })}
    </ul>
  );
}
