"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Factory,
  GraduationCap,
  Hospital,
  Hotel,
  House,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { EnquireButton } from "@/components/shared/contact-buttons";
import { Disclosure } from "@/components/shared/disclosure";
import { labels } from "@/content/labels";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  factory: Factory,
  hotel: Hotel,
  hospital: Hospital,
  school: GraduationCap,
  office: Building2,
  home: House,
};

/** A little longer than the opening in globals.css. */
const OPENING_MS = 270;

/** Below this width the tall photos are not on the page. */
const isPhotoBeside = () => window.matchMedia("(min-width: 64rem)").matches;

interface IndustryPhoto {
  src: string;
  alt: string;
  caption: string;
  /** Width divided by height of the file. */
  ratio: number;
  /** Part to keep in the tall frame, as a CSS object-position. */
  position: string;
  /** The same for the wide frame on phones. */
  phonePosition: string;
}

/** A landscape photo is cropped in the tall frame, so it needs a wider file than the frame itself. */
function tallSizes({ ratio }: IndustryPhoto): string {
  return `(min-width: 1280px) ${Math.max(580, Math.round(820 * ratio))}px, ${Math.max(440, Math.round(840 * ratio))}px`;
}

export interface Industry {
  name: string;
  icon: string;
  text: string;
  photo: IndustryPhoto;
  systems: { slug: string; name: string; href: string }[];
}

interface IndustryExplorerProps {
  /** The section name and its sentence. They stand above the list, so the photo can start level with them. */
  heading: React.ReactNode;
  industries: Industry[];
}

/**
 * A list of places beside one tall photo. All rows start closed. The open place is a white panel, and the photo shows a place
 * of that kind. On phones and tablets the photo is inside the panel instead, and on
 * phones the name of the open place stands on a navy bar, so it is clear which one is open.
 */
export function IndustryExplorer({ heading, industries }: IndustryExplorerProps) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const [shown, setShown] = useState(0);
  /** The other tall photos load when the pointer or the keyboard reaches the list, so they are there in time. */
  const [isReached, setIsReached] = useState(false);
  const reach = () => isPhotoBeside() && setIsReached(true);

  function toggle(event: React.MouseEvent<HTMLElement>, index: number) {
    event.preventDefault();
    const row = event.currentTarget;
    setShown(index);
    const isBeside = isPhotoBeside();
    /** On phones closing a row above would move the page, so rows stay open until they are pressed again. */
    const next = new Set(isBeside ? [] : open);
    if (open.has(index)) next.delete(index);
    else next.add(index);
    setOpen(next);
    /** Closing a row above moves this one up, so bring its name back if it went under the header. */
    if (isBeside) setTimeout(() => row.scrollIntoView({ block: "nearest" }), OPENING_MS);
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:gap-x-10 xl:gap-x-14">
      <div>
        {heading}
        <div data-reveal="" onPointerEnter={reach} onFocus={reach} className="mt-6 md:mt-8">
          {industries.map((industry, index) => (
            <Disclosure
              key={industry.name}
              title={industry.name}
              icon={<IndustryIcon name={industry.icon} />}
              titleClassName="text-card transition-colors duration-150 max-md:group-open/row:text-white md:group-hover/row:text-blue md:group-open/row:text-blue"
              summaryClassName="max-md:min-h-15 max-md:py-2.5 max-md:group-open/row:-mx-(--inset) max-md:group-open/row:mb-3 max-md:group-open/row:rounded-t-card max-md:group-open/row:bg-navy max-md:group-open/row:px-(--inset)"
              iconClassName="max-md:group-open/row:text-white"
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
      </div>
      <div data-reveal="" className="relative min-h-[34rem] max-lg:hidden">
        {industries.map(({ name, photo }, index) => (
          <figure
            key={name}
            aria-hidden={index !== shown}
            className={cn(
              "absolute inset-0 overflow-hidden rounded-card transition-opacity duration-300 motion-reduce:transition-none",
              index !== shown && "opacity-0",
            )}
          >
            {(index === shown || isReached) && (
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={tallSizes(photo)}
                className={cn(
                  "object-cover motion-safe:transition-[scale] motion-safe:duration-500",
                  index !== shown && "motion-safe:scale-105",
                )}
                style={{ objectPosition: photo.position }}
              />
            )}
            <figcaption className="absolute bottom-5 left-5 max-w-[calc(100%-2.5rem)] rounded-control bg-white px-3.5 py-2 text-[0.9375rem] leading-snug font-medium text-navy">
              {photo.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function IndustryIcon({ name }: { name: string }) {
  const Icon = ICONS[name] ?? Building2;
  return (
    <Icon
      aria-hidden
      className="size-6 shrink-0 stroke-[1.6] text-blue max-md:group-open/row:text-white md:size-7"
    />
  );
}

function IndustryDetails({ industry }: { industry: Industry }) {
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
          {photo.caption}
        </figcaption>
      </figure>
      <div>
        <p className="max-w-[50ch] text-[1.0625rem] leading-normal text-ink md:text-lg md:leading-relaxed">
          {text}
        </p>
        {systems.length > 0 && (
          <>
            <p className="mt-4 text-[0.9375rem] font-semibold text-slate max-md:mt-3">
              {labels.industrySystems}
            </p>
            <ul className="mt-1.5 max-w-md divide-y divide-line border-y border-line">
              {systems.map((system) => (
                <li key={system.slug}>
                  <Link
                    prefetch
                    href={system.href}
                    className="group/link flex min-h-11 items-center justify-between gap-3 py-2 text-[1.0625rem] leading-snug font-medium text-blue hover:text-navy"
                  >
                    {system.name}
                    <ArrowRight
                      aria-hidden
                      className="size-5 shrink-0 stroke-[1.75] motion-safe:transition-transform motion-safe:group-hover/link:translate-x-1"
                    />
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
      </div>
    </div>
  );
}
