import Link from "next/link";
import { CapacityScale } from "@/components/catalog/capacity-scale";
import { homeContent } from "@/content/home";
import { ROUTES } from "@/config/routes";
import { capacityBar, SCALE_MARKS } from "@/lib/catalog/capacity";
import type { Product } from "@/types/catalog";

/** Where one product sits on the same scale the homepage uses. */
export function CapacityStrip({ product }: { product: Product }) {
  const bar = capacityBar(product);
  if (!bar) return null;
  return (
    <section
      aria-label="Capacity compared with our whole range"
      data-animate=""
      className="on-navy bg-navy text-white"
    >
      <div className="page-width grid items-center gap-x-14 gap-y-5 py-8 max-md:gap-y-2 max-md:py-6 lg:grid-cols-[1fr_auto] xl:py-10">
        <div aria-hidden>
          <p className="mb-2 text-white">{homeContent.capacity.stripLabel}</p>
          <div className="relative h-9">
            <span className="absolute inset-x-0 top-1/2 h-0.5 bg-navy-line" />
            {SCALE_MARKS.map((mark, index) => (
              <span
                key={mark}
                className="absolute inset-y-0 w-px bg-sky/60"
                style={{ left: `${(index / (SCALE_MARKS.length - 1)) * 100}%` }}
              />
            ))}
            <span
              className="capacity-bar absolute inset-y-1.5 rounded-[4px] bg-cyan"
              style={{ left: `${bar.left}%`, width: `${bar.width}%` }}
            />
          </div>
          <CapacityScale className="mt-2 h-6 md:text-[0.9375rem] md:text-sky" />
        </div>
        <Link
          prefetch
          href={ROUTES.products}
          className="text-link inline-flex min-h-11 items-center text-lg max-md:text-base"
        >
          Compare RO plants and softeners by capacity
        </Link>
      </div>
    </section>
  );
}
