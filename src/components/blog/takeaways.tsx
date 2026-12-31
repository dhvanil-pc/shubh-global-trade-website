import { Droplet, Lightbulb } from "lucide-react";
import { labels } from "@/content/labels";

/** The most important points of a post, above its text. The preview in the panel draws them with the same part. */
export function Takeaways({ points }: { points: string[] }) {
  return (
    <section
      aria-labelledby="takeaways-heading"
      className="mt-4 rounded-raised bg-mist p-[min(1.125rem,5vw)] md:mt-6 md:p-6"
    >
      <h2 id="takeaways-heading" className="flex items-center gap-2.5 text-title leading-[1.2]">
        <Lightbulb aria-hidden className="size-6 shrink-0 stroke-[1.75] text-blue md:size-7" />
        {labels.takeaways}
      </h2>
      <ul className="mt-3 divide-y divide-line border-t border-line text-post leading-normal text-ink md:mt-4">
        {points.map((point) => (
          <li key={point} className="flex gap-3 py-2.5 last:pb-0 md:py-3">
            <Droplet aria-hidden className="mt-[0.35em] size-4 shrink-0 fill-blue text-blue" />
            <span className="min-w-0">{point}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
