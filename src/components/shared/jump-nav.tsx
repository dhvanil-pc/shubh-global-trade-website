import Link from "next/link";

interface JumpNavProps {
  /** Read out by screen readers, such as "Jump to a product". */
  label: string;
  /** The parts of the page, in their order. `id` is the id of the element. */
  items: { id: string; name: string }[];
}

/** Buttons that lead to the parts of a page. They stand above the parts and leave with the page. */
export function JumpNav({ label, items }: JumpNavProps) {
  return (
    <nav aria-label={label} className="page-width pt-5 md:pt-8">
      <ul className="flex flex-wrap gap-2">
        {items.map(({ id, name }) => (
          <li key={id}>
            <Link
              href={`#${id}`}
              className="inline-flex min-h-11 items-center rounded-control bg-mist px-3.5 font-semibold max-md:px-2.5 max-md:text-[0.9375rem] text-navy transition-colors duration-150 hover:text-blue"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
