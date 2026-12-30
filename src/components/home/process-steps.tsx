import { PIPE_SCENES } from "@/components/home/pipe-scenes";
import { homeContent } from "@/content/home";

export function ProcessSteps() {
  const { heading, intro, steps } = homeContent.process;
  return (
    <section
      aria-labelledby="process-heading"
      data-animate=""
      className="on-navy overflow-hidden bg-blue text-white"
    >
      <div className="page-width py-11 md:py-16 xl:py-18">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-14">
          <h2 id="process-heading" className="text-h2">
            {heading}
          </h2>
          <p className="max-w-[48ch] text-lede">{intro}</p>
        </div>
        {/* On wide screens the four pictures join into one pipe from edge to edge. */}
        <ol className="mt-7 grid gap-y-8 md:grid-cols-2 md:gap-y-10 xl:mt-8 xl:grid-cols-4">
          {steps.map((step, index) => {
            const Scene = PIPE_SCENES[index % PIPE_SCENES.length];
            return (
              <li
                key={step.title}
                className="max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-5 max-md:gap-y-3"
              >
                <Scene />
                <div className="max-w-[20rem] max-md:min-w-0 max-md:grow max-md:basis-36 md:mt-4 md:pr-8">
                  <h3 className="text-xl max-md:text-lg">{step.title}</h3>
                  <p className="mt-1.5 max-md:mt-1">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
