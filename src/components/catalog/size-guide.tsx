import { WhatsAppButton } from "@/components/shared/call-buttons";
import { pageContent } from "@/content/pages";
import type { Product } from "@/types/catalog";

/** A guide helps only where there is a real choice of size. */
export function hasSizeGuide({ capacityMinLph: min, capacityMaxLph: max, capacityOptions }: Product) {
  return capacityOptions.length > 0 || (min !== null && max !== null && max >= min * 4);
}

const HOURS = 10;
const number = new Intl.NumberFormat("en-IN");

/** The nearest 1, 2 or 5 times a power of ten, so an example reads easily. */
function round(value: number) {
  const power = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 5, 10].map((step) => step * power);
  return steps.reduce((best, step) => (Math.abs(step - value) < Math.abs(best - value) ? step : best));
}

/** Left: how to work out a size. Right: the sizes the owner listed, then plain arithmetic examples. */
export function SizeGuide({ product }: { product: Product }) {
  const { capacityMinLph: min, capacityMaxLph: max, capacityOptions } = product;
  const examples = min === null || max === null ? [] : [...new Set([min, round(Math.sqrt(min * max)), max])];
  return (
    <section
      data-reveal=""
      aria-labelledby="size-heading"
      className="page-width grid gap-x-14 gap-y-6 py-8 md:py-12 lg:grid-cols-2 xl:py-16"
    >
      <div className="max-w-[52ch] space-y-3 text-lede">
        <h2 id="size-heading" className="text-h2">
          {pageContent.product.size.heading}
        </h2>
        {pageContent.product.size.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <WhatsAppButton message={`Hi, please help me choose the size of ${product.name}.`} />
      </div>
      <div className="min-w-0 space-y-6">
        {capacityOptions.length > 0 && (
          <dl className="border-t-2 border-navy">
            {capacityOptions.map((option) => (
              <div key={option.size} className="flex flex-wrap gap-x-6 gap-y-1 border-b border-line py-3">
                <dt className="figures min-w-28 font-semibold text-navy">{option.size}</dt>
                <dd className="min-w-0 flex-1 basis-48">{option.suits}</dd>
              </div>
            ))}
          </dl>
        )}
        {examples.length > 0 && (
          <table className="w-full border-t-2 border-navy text-left">
            <caption className="sr-only">Examples of the size needed for the water used in a day</caption>
            <thead>
              <tr className="border-b border-line text-slate">
                <th scope="col" className="py-2.5 pr-3 font-normal">
                  Water used in {HOURS} hours
                </th>
                <th scope="col" className="py-2.5 text-right font-normal">
                  Size needed
                </th>
              </tr>
            </thead>
            <tbody>
              {examples.map((lph) => (
                <tr key={lph} className="border-b border-line">
                  <td className="figures py-3 pr-3 text-lg">{number.format(lph * HOURS)} litres</td>
                  <td className="figures py-3 text-right text-lg font-semibold text-blue">
                    {number.format(lph)} LPH
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
