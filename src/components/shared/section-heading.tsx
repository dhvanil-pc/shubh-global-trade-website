interface SectionHeadingProps {
  id: string;
  heading: string;
  intro: string;
  /** Usually the "View all" button. Beside the heading on wide screens, below the content on phones. */
  action?: React.ReactNode;
  /** The cards or list that the heading introduces. */
  children?: React.ReactNode;
}

/** Large section name, one readable sentence, then the content. */
export function SectionHeading({ id, heading, intro, action, children }: SectionHeadingProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-x-10">
      <div data-reveal="">
        <h2 id={id} className="text-section leading-[1.05]">
          {heading}
        </h2>
        <p className="mt-2.5 max-w-[46ch] md:mt-3.5 text-body-lg leading-normal text-ink in-[.on-navy]:text-white">
          {intro}
        </p>
      </div>
      {action && <div className="max-md:order-last max-md:mt-5">{action}</div>}
      {children && <div className="mt-6 md:col-span-2 md:mt-8 lg:mt-11">{children}</div>}
    </div>
  );
}
