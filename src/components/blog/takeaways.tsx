import { labels } from "@/content/labels";

/** The most important points of a post, above its text. The preview in the panel draws them with the same part. */
export function Takeaways({ points }: { points: string[] }) {
  return (
    <section
      aria-labelledby="takeaways-heading"
      className="mt-4 rounded-raised bg-mist p-[min(1.125rem,5vw)] md:mt-6 md:p-6"
    >
      <h2 id="takeaways-heading" className="text-h3">
        {labels.takeaways}
      </h2>
      <ul className="mt-2.5 list-disc space-y-2 pl-[1.2em] text-post leading-normal text-ink marker:text-blue">
        {points.map((point) => (
          <li key={point} className="pl-1">
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
