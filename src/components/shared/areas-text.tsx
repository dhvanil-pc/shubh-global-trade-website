import Link from "next/link";
import { CITIES } from "@/content/cities";
import { areasText } from "@/lib/site/contact";

const PAGES = new Map(CITIES.map(({ city, path }) => [city, path]));
const NAMES = new RegExp(`\\b(${[...PAGES.keys()].join("|")})\\b`);

/** "We work in Gandhinagar, Ahmedabad and across Gujarat." A city with a page of its own is a link. */
export function AreasText({ areas }: { areas: string[] }) {
  return (
    <p>
      {areasText(areas)
        .split(NAMES)
        .map((part) => {
          const href = PAGES.get(part);
          return href ? (
            <Link key={part} prefetch href={href} className="text-link">
              {part}
            </Link>
          ) : (
            part
          );
        })}
    </p>
  );
}
