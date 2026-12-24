import { cn } from "@/lib/utils";

/** Plain list with strong first line and thin dividers, like a specification sheet. */
export function RuledList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("border-t-2 border-navy", className)}>
      {items.map((item) => (
        <li key={item} className="border-b border-line py-3">
          {item}
        </li>
      ))}
    </ul>
  );
}
