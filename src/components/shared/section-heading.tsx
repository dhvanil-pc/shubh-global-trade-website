import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id: string;
  heading: string;
  intro: string;
  /** Usually the "View all" button. Beside the heading on wide screens, in the middle below the content on phones. */
  action?: React.ReactNode;
  /** White name and pale blue sentence. The content below keeps the colours of a white ground. */
  isOnNavy?: boolean;
  /** The cards or list that the heading introduces. */
  children?: React.ReactNode;
}

/** Large section name, one readable sentence, then the content. */
export function SectionHeading({ id, heading, intro, action, isOnNavy, children }: SectionHeadingProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-x-10">
      <div data-reveal="" className={cn(isOnNavy && "on-navy")}>
        <h2 id={id} className="text-section leading-[1.05] max-md:leading-[1.2]">
          {heading}
        </h2>
        <p
          className={cn(
            "mt-2 max-w-[46ch] text-body-lg leading-normal md:mt-3.5",
            isOnNavy ? "text-sky" : "text-ink in-[.on-navy]:text-white",
          )}
        >
          {intro}
        </p>
      </div>
      {action && (
        <div
          className={cn("max-md:order-last max-md:mt-6 max-md:justify-self-center", isOnNavy && "on-navy")}
        >
          {action}
        </div>
      )}
      {children && <div className="mt-6 md:col-span-2 md:mt-8 lg:mt-11">{children}</div>}
    </div>
  );
}
