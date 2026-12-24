import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** The jobs a service covers, one per line. */
export function JobList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-ink">
          <Check aria-hidden className="mt-[0.2em] size-[1.125em] shrink-0 stroke-[2.25] text-blue" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}
