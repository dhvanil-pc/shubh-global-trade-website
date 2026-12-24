"use client";

import Link from "next/link";
import { Check, Minus, Plus, type LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { CapacityScale } from "@/components/catalog/capacity-scale";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { EnquireButton } from "@/components/shared/contact-buttons";
import { productPath } from "@/config/routes";
import { homeContent } from "@/content/home";
import {
  capacityBar,
  covers,
  formatLph,
  lphAt,
  SCALE_MARKS,
  SIZE_STEPS,
  stepSize,
  toPercent,
} from "@/lib/catalog/capacity";
import { cn, fill } from "@/lib/utils";
import type { Product } from "@/types/catalog";

export type CapacityProduct = Pick<
  Product,
  "id" | "slug" | "name" | "images" | "capacityLabel" | "capacityMinLph" | "capacityMaxLph"
> & {
  /** What this kind of system does, in two or three words. */
  purpose: string | null;
};

/** 250 LPH: a useful example, because an RO system and a softening plant both cover it. */
const START_PERCENT = 35;

/** Shared columns, so the slider, the scale and every bar line up. */
const columns =
  "grid grid-cols-[min(4.5rem,20vw)_minmax(0,1fr)] gap-x-[min(1rem,4vw)] md:grid-cols-[6.5rem_minmax(0,1fr)] md:gap-x-6 lg:grid-cols-[7.5rem_minmax(0,19rem)_minmax(0,1fr)] lg:gap-x-7";
const chartCell = "max-lg:col-span-2 lg:col-start-3";

interface CapacityExplorerProps {
  products: CapacityProduct[];
}

/**
 * Every product on one litres-per-hour scale. Drag the marker to the water you need and
 * the systems that cover it stay lit. Without JavaScript it is still a chart and a product menu.
 */
export function CapacityExplorer({ products }: CapacityExplorerProps) {
  const [percent, setPercent] = useState(START_PERCENT);
  /** The value before a finger touched the slider. */
  const beforeTouch = useRef(START_PERCENT);
  const { capacity } = homeContent;
  const lph = lphAt(percent);
  const matches = products.filter((product) => covers(product, lph));
  const smallest = Math.min(...products.map((product) => product.capacityMinLph ?? Infinity));
  /** In a gap between two ranges, point to the next larger system. */
  const next = products.find((product) => (product.capacityMinLph ?? 0) > lph);
  const noMatch = lph > smallest && next ? capacity.resultBetween : capacity.resultNone;
  const template =
    matches.length === 0 ? noMatch : matches.length === 1 ? capacity.resultOne : capacity.resultMany;
  const hasBothKinds = new Set(matches.map((product) => product.purpose)).size > 1;
  const values = {
    count: String(matches.length),
    lph: formatLph(lph),
    name: next?.name ?? "",
    min: formatLph(next?.capacityMinLph ?? 0),
  };

  return (
    <div>
      {/*
       * Phones and tablets: value, slider, answer, systems, all within reach of the thumb.
       * Wide screens: value and answer side by side, and the slider directly on the chart.
       * The answer has a fixed minimum height, so nothing moves while the slider is dragged.
       */}
      <div className="grid gap-y-3 md:gap-y-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-12 xl:gap-x-20">
        <div className="needs-js">
          <label htmlFor="flow" className="text-body-lg text-white max-md:text-[1.0625rem]">
            {capacity.controlLabel}
          </label>
          <div className="mt-2 flex items-center gap-[min(1rem,3vw)] max-md:mt-1.5 max-sm:justify-between">
            <StepButton
              label={capacity.decrease}
              icon={Minus}
              isDisabled={lph <= SIZE_STEPS[0]}
              onClick={() => setPercent(toPercent(stepSize(lph, -1)))}
            />
            <p className="figures min-w-[min(7.2ch,42vw)] text-center text-[min(2.75rem,11vw)] leading-none whitespace-nowrap text-white md:text-[3.25rem]">
              {formatLph(lph)}
              <span className="ml-2 text-[0.45em]">LPH</span>
            </p>
            <StepButton
              label={capacity.increase}
              icon={Plus}
              isDisabled={lph >= SIZE_STEPS[SIZE_STEPS.length - 1]}
              onClick={() => setPercent(toPercent(stepSize(lph, 1)))}
            />
          </div>
        </div>
        <div className={cn(columns, "lg:order-last lg:col-span-2 lg:mt-3")}>
          <p
            aria-hidden
            className="col-span-2 mb-1.5 text-sky max-md:mb-1 max-md:text-[0.9375rem] max-md:text-white lg:mb-3 lg:self-end"
          >
            {capacity.axisLabel}
          </p>
          <div className={cn(chartCell, "relative")}>
            <CapacityScale hasTicks className="h-7.5 text-white md:h-6 md:text-base" />
            <input
              id="flow"
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={percent}
              aria-valuetext={`${formatLph(lph)} litres per hour`}
              onChange={(event) => setPercent(Number(event.target.value))}
              onPointerDown={() => {
                beforeTouch.current = percent;
              }}
              /* The browser took over the touch to scroll the page, so the visitor did not mean to choose. */
              onPointerCancel={() => setPercent(beforeTouch.current)}
              className="needs-js flow-range"
              style={{ "--at": percent } as React.CSSProperties}
            />
          </div>
        </div>
        <div className="needs-js flex flex-col gap-4 max-md:gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8 lg:self-end">
          <p
            aria-live="polite"
            className="flex min-h-[4.2em] flex-col justify-center text-body-lg leading-snug text-white max-md:min-h-16 max-md:text-[1.0625rem] max-[23.4375rem]:min-h-[4.625rem] lg:max-xl:min-h-30"
          >
            <span>{fill(template, values)}</span>
            {hasBothKinds && <span className="mt-0.5 text-base text-sky">{capacity.resultMixed}</span>}
          </p>
          <EnquireButton
            size="lg"
            variant="inverse"
            capacity={lph}
            item={matches.length === 1 ? matches[0].slug : undefined}
            label={fill(capacity.cta, values)}
            className="sm:min-w-[16.75rem]"
          />
        </div>
      </div>

      <ul className="max-md:mt-5 md:max-lg:mt-7">
        {products.map((product, index) => (
          <CapacityRow
            key={product.id}
            product={product}
            index={index}
            percent={percent}
            isMatch={covers(product, lph)}
            matchTag={fill(capacity.matchTag, values)}
          />
        ))}
      </ul>
    </div>
  );
}

interface StepButtonProps {
  label: string;
  icon: LucideIcon;
  isDisabled: boolean;
  onClick: () => void;
}

function StepButton({ label, icon: Icon, isDisabled, onClick }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={isDisabled}
      onClick={onClick}
      className="grid size-[min(3.25rem,15vw)] shrink-0 md:size-12 touch-manipulation place-items-center rounded-control border border-white/70 text-white transition-colors duration-150 hover:bg-white hover:text-navy disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-white"
    >
      <Icon aria-hidden className="size-6" />
    </button>
  );
}

interface CapacityRowProps {
  product: CapacityProduct;
  index: number;
  percent: number;
  isMatch: boolean;
  matchTag: string;
}

function CapacityRow({ product, index, percent, isMatch, matchTag }: CapacityRowProps) {
  const bar = capacityBar(product);
  return (
    <li className="border-t border-navy-line">
      <Link href={productPath(product.slug)} className={cn(columns, "group items-stretch")}>
        <div className="py-3.5 max-md:self-center max-md:pt-2.5 max-md:pb-2">
          <CatalogPhoto
            image={product.images[0]}
            sizes="120px"
            decorative
            className="photo-zoom aspect-[4/3] rounded-control"
          />
        </div>
        <div className="flex flex-col justify-center py-3 max-md:pt-2.5 max-md:pb-2">
          <h3 className="text-h3 underline-offset-4 group-hover:underline max-md:text-[min(1.1875rem,5.6vw)]">
            {product.name}
          </h3>
          <p className="flex flex-wrap items-baseline gap-x-3 leading-snug">
            {product.capacityLabel && (
              <span className="figures text-white md:text-lg">{product.capacityLabel}</span>
            )}
            {product.purpose && <span className="text-sky max-md:hidden">{product.purpose}</span>}
          </p>
          {/*
           * The line keeps its height, so rows do not jump while the marker moves.
           * On phones it tells what the system does until the system covers the chosen size.
           */}
          <p className="min-h-[1.5em] text-cyan max-md:min-h-[1.375em] max-md:leading-snug">
            {product.purpose && !isMatch && <span className="text-sky md:hidden">{product.purpose}</span>}
            {product.purpose && isMatch && (
              <noscript>
                <span className="text-sky md:hidden">{product.purpose}</span>
              </noscript>
            )}
            {isMatch && (
              <span className="needs-js flex items-center gap-1.5 font-semibold">
                <Check aria-hidden className="size-[1.1em] shrink-0 stroke-[2.5]" />
                {matchTag}
              </span>
            )}
          </p>
        </div>
        {bar && (
          <div
            aria-hidden
            className={cn(chartCell, "relative max-md:mb-3 max-md:h-4.5 md:max-lg:mb-4 md:max-lg:h-5")}
          >
            {SCALE_MARKS.map((mark, position) => (
              <span
                key={mark}
                className="absolute inset-y-0 w-px bg-navy-line"
                style={{ left: `${(position / (SCALE_MARKS.length - 1)) * 100}%` }}
              />
            ))}
            <span
              className={cn(
                "capacity-bar absolute inset-y-0 my-auto h-4 rounded-[4px] md:h-5 lg:h-7",
                "transition-colors duration-200",
                isMatch ? "bg-cyan" : "bg-sky/55",
              )}
              style={{ left: `${bar.left}%`, width: `${bar.width}%`, "--row": index } as React.CSSProperties}
            />
            <span
              className="needs-js absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white"
              style={{ left: `${percent}%` }}
            />
          </div>
        )}
      </Link>
    </li>
  );
}
