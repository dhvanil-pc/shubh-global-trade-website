"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EnquireButton } from "@/components/shared/contact-buttons";
import { Disclosure } from "@/components/shared/disclosure";
import { homeContent } from "@/content/home";
import { cn, fill } from "@/lib/utils";

/** A little longer than the opening in globals.css. */
const OPENING_MS = 270;

interface IndustryPhoto {
  src: string;
  alt: string;
  caption: string;
  /** For phones, when the wide frame there does not show everything the caption names. */
  phoneCaption?: string;
  /** Width divided by height of the file. */
  ratio: number;
  /** Part to keep in the tall frame, as a CSS object-position. */
  position: string;
  /** The same for the wide frame on phones. */
  phonePosition: string;
}

/** A landscape photo is cropped in the tall frame, so it needs a wider file than the frame itself. */
function tallSizes({ ratio }: IndustryPhoto): string {
  return `(min-width: 1280px) ${Math.max(464, Math.round(640 * ratio))}px, ${Math.max(360, Math.round(680 * ratio))}px`;
}

export interface Industry {
  name: string;
  text: string;
  photo: IndustryPhoto;
  systems: { slug: string; name: string; href: string }[];
}

/**
 * A list of places beside one tall photo. The open place is a white panel, and the photo shows a system
 * that suits it from our own jobs. On phones and tablets the photo is inside the panel instead, and on
 * phones the name of the open place stands on a navy bar, so it is clear which one is open.
 */
export function IndustryExplorer({ industries }: { industries: Industry[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]));
  const [shown, setShown] = useState(0);

  function toggle(event: React.MouseEvent<HTMLElement>, index: number) {
    event.preventDefault();
    const row = event.currentTarget;
    setShown(index);
    /** Beside the photo exactly one row is open, so the panel and the photo always belong together. */
    if (window.matchMedia("(min-width: 64rem)").matches) {
      setOpen(new Set([index]));
      /** Closing a row above moves this one up, so bring its name back if it went under the header. */
      setTimeout(() => row.scrollIntoView({ block: "nearest" }), OPENING_MS);
      return;
    }
    /** On phones closing a row above would move the page, so rows stay open until they are pressed again. */
    const next = new Set(open);
    if (!next.delete(index)) next.add(index);
    setOpen(next);
  }

  return (
    <div
      data-reveal=""
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:gap-x-12 xl:grid-cols-[minmax(0,1fr)_29rem] xl:gap-x-18"
    >
      <div>
        {industries.map((industry, index) => (
          <Disclosure
            key={industry.name}
            title={industry.name}
            titleClassName="text-card transition-colors duration-150 max-md:group-open/row:text-white md:group-hover/row:text-blue md:group-open/row:text-blue"
            summaryClassName="max-md:min-h-15 max-md:py-2.5 max-md:group-open/row:-mx-(--inset) max-md:group-open/row:mb-3 max-md:group-open/row:rounded-t-card max-md:group-open/row:bg-navy max-md:group-open/row:px-(--inset) lg:group-open/row:cursor-default"
            iconClassName="max-md:group-open/row:text-white lg:group-open/row:hidden"
            open={open.has(index)}
            onSummaryClick={(event) => toggle(event, index)}
            className={cn(
              "relative -mx-(--inset) rounded-card px-(--inset) transition-[background-color,padding] duration-200 [--inset:min(0.75rem,3vw)] open:my-1 first:open:mt-0 open:bg-white hover:not-open:bg-white/45 open:pt-1.5 max-md:open:my-1.5 max-md:open:pt-0 max-md:first:open:mt-0 md:[--inset:1.25rem] xl:[--inset:1.5rem]",
              /* Thin lines between closed rows only: the open panel has its own edge. */
              "before:absolute before:inset-x-(--inset) before:top-0 before:h-px before:bg-navy/20 first:before:hidden open:before:hidden [[open]+&]:before:hidden",
            )}
          >
            <IndustryDetails industry={industry} />
          </Disclosure>
        ))}
      </div>
      <div className="relative h-[42.5rem] max-lg:hidden xl:h-[40rem]">
        {industries.map(({ name, photo }, index) => (
          <figure
            key={name}
            aria-hidden={index !== shown}
            className={cn(
              "absolute inset-0 overflow-hidden rounded-card transition-opacity duration-300 motion-reduce:transition-none",
              index !== shown && "opacity-0",
            )}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={tallSizes(photo)}
              className="object-cover"
              style={{ objectPosition: photo.position }}
            />
            <figcaption className="absolute bottom-5 left-5 max-w-[calc(100%-2.5rem)] rounded-control bg-white px-3.5 py-2 text-[0.9375rem] leading-snug font-medium text-navy">
              {photo.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function IndustryDetails({ industry }: { industry: Industry }) {
  const { systemsLabel, formNote } = homeContent.industries;
  const { photo, systems, text } = industry;
  const [first] = systems;
  return (
    <div className="gap-x-7 pt-1 pb-6 max-md:pt-0 max-md:pb-4 xl:pb-7 md:max-lg:grid md:max-lg:grid-cols-[min(17.5rem,38vw)_minmax(0,1fr)]">
      <figure className="mb-3.5 md:mb-0 lg:hidden">
        <div className="relative aspect-[16/10] overflow-hidden rounded-control md:aspect-[4/5]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 768px) 470px, 100vw"
            className="object-cover object-(--phone) md:object-(--tall)"
            style={{ "--phone": photo.phonePosition, "--tall": photo.position } as React.CSSProperties}
          />
        </div>
        <figcaption className="mt-2 text-[0.9375rem] leading-snug text-balance text-slate max-md:mt-1.5 max-md:text-sm max-md:leading-snug">
          {photo.phoneCaption ? (
            <>
              <span className="md:hidden">{photo.phoneCaption}</span>
              <span className="max-md:hidden">{photo.caption}</span>
            </>
          ) : (
            photo.caption
          )}
        </figcaption>
      </figure>
      <div>
        <p className="max-w-[50ch] text-[1.0625rem] leading-normal text-ink md:text-lg md:leading-relaxed">
          {text}
        </p>
        {systems.length > 0 && (
          <>
            <p className="mt-4 text-[0.9375rem] font-semibold text-slate max-md:mt-3">{systemsLabel}</p>
            <ul className="flex flex-wrap gap-x-6">
              {systems.map((system) => (
                <li key={system.slug}>
                  <Link
                    prefetch
                    href={system.href}
                    className="text-link inline-flex min-h-11 items-center text-[1.0625rem] lg:min-h-9"
                  >
                    {system.name}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <EnquireButton
          size="lg"
          item={first?.slug}
          name={first?.name}
          className="mt-4 text-lg max-md:mt-2.5 max-sm:w-full sm:min-w-52"
        />
        {first && (
          <p className="mt-2.5 text-[0.9375rem] text-slate max-md:mt-2 max-md:text-sm max-sm:text-center">
            {fill(formNote, { name: first.name })}
          </p>
        )}
      </div>
    </div>
  );
}
