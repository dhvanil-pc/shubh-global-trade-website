import Image from "next/image";
import { homeContent } from "@/content/home";
import { getSiteContent } from "@/lib/site";
import type { SizedImage } from "@/types/site";

/** Every logo covers about the same area, whatever its shape, within these limits (in pixels). */
const LOGO_AREA = 7600;
const MAX_WIDTH = 158;
const MAX_HEIGHT = 80;

function logoWidth({ width, height }: SizedImage): number {
  const ratio = width / height;
  return Math.round(Math.min(Math.sqrt(LOGO_AREA * ratio), MAX_WIDTH, MAX_HEIGHT * ratio));
}

/** Three in a row at every width. No carousel and no animation. */
export async function ClientLogos() {
  const { clients } = await getSiteContent();
  if (clients.length === 0) return null;
  const { heading, lead } = homeContent.clients;
  return (
    <section
      aria-labelledby="clients-heading"
      className="page-width section-space grid gap-x-16 gap-y-5 md:gap-y-9 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start"
    >
      <div data-reveal="">
        <h2 id="clients-heading" className="text-section leading-[1.05]">
          {heading}
        </h2>
        <p className="mt-2.5 text-body-lg md:mt-3.5 text-ink">{lead}</p>
      </div>
      <ul
        data-reveal=""
        className="grid grid-cols-3 gap-x-[min(0.625rem,2.5vw)] gap-y-4 md:gap-x-8 md:gap-y-9 lg:gap-x-10"
      >
        {clients.map((client) => (
          <li key={client.id} className="text-center">
            {/* Same box for every logo: centred inside, names start on one line underneath. Phones show its edge. */}
            <div className="flex h-18 items-center justify-center max-md:rounded-control max-md:border max-md:border-line max-md:bg-white max-md:p-1.5 lg:h-20">
              <Image
                src={client.logo.src}
                alt={`${client.name} logo`}
                width={client.logo.width}
                height={client.logo.height}
                sizes="170px"
                className="h-auto max-h-full w-(--logo) max-w-full object-contain"
                style={
                  { "--logo": `calc(${logoWidth(client.logo)}px * var(--logo-scale))` } as React.CSSProperties
                }
              />
            </div>
            <p className="mt-3 text-[min(0.875rem,4.4vw)] leading-tight max-md:mt-2 max-md:min-h-[2lh] font-semibold text-navy md:text-base">
              <span>{client.name}</span>
              {client.detail && (
                <span className="mt-0.5 block text-[0.875em] font-normal text-slate max-md:hidden">
                  {client.detail}
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
