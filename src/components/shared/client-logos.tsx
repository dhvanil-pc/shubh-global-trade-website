import Image from "next/image";
import { homeContent } from "@/content/home";
import { getSiteContent } from "@/lib/site";
import { logoWidth } from "@/lib/site/logo-size";

/**
 * Five in a row on computers, three on tablets and two on phones, with a short last row in the middle.
 * No boxes, no carousel: the logos stand on the white page in their own colours.
 */
export async function ClientLogos() {
  const { clients } = await getSiteContent();
  if (clients.length === 0) return null;
  const { heading, lead } = homeContent.clients;
  return (
    <section aria-labelledby="clients-heading" className="page-width py-11 md:py-14 xl:py-16">
      <div data-reveal="" className="text-center">
        <h2 id="clients-heading" className="text-section leading-[1.05]">
          {heading}
        </h2>
        <p className="mx-auto mt-2.5 max-w-[46ch] text-body-lg leading-normal text-balance text-ink">
          {lead}
        </p>
      </div>
      <ul
        data-reveal=""
        className="mx-auto mt-6 flex max-w-6xl flex-wrap justify-center gap-y-5 md:mt-9 md:gap-y-7"
      >
        {clients.map((client) => {
          const width = logoWidth(client.logo);
          return (
            <li
              key={client.id}
              className="group/client basis-1/2 px-2 text-center md:basis-1/3 md:px-4 lg:basis-1/5"
            >
              {/* Same box for every logo: centred inside, so the names below start on one line. */}
              <div className="flex h-16 items-center justify-center lg:h-20">
                <Image
                  src={client.logo.src}
                  alt={`${client.name} logo`}
                  width={client.logo.width}
                  height={client.logo.height}
                  sizes={`(min-width: 768px) ${width}px, ${Math.ceil(width * 0.65)}px`}
                  className="h-auto max-h-full w-(--logo) max-w-full object-contain motion-safe:transition-[scale] motion-safe:duration-200 motion-safe:group-hover/client:scale-106"
                  style={{ "--logo": `calc(${width}px * var(--logo-scale))` } as React.CSSProperties}
                />
              </div>
              <p className="mt-2.5 text-[min(0.875rem,4.4vw)] leading-snug text-slate transition-colors duration-200 group-hover/client:text-navy md:text-[0.9375rem]">
                <span>{client.name}</span>
                {client.detail && <span className="mt-0.5 block text-sm max-md:hidden">{client.detail}</span>}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
