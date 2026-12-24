import { formatLph, SCALE_MARKS } from "@/lib/catalog/capacity";
import { cn } from "@/lib/utils";

const LAST = SCALE_MARKS.length - 1;

interface CapacityScaleProps {
  className?: string;
  /** Small lines under the numbers on phones, so each number points at its place. */
  hasTicks?: boolean;
}

/**
 * The numbers of the litres-per-hour scale, written out in full because buyers know them that way.
 * On phones the letters are narrower and "10,000" moves a little to the left, so that it does not
 * touch "100,000". Its tick stays on the true place.
 */
export function CapacityScale({ className, hasTicks }: CapacityScaleProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "figures relative text-[min(0.9375rem,4.4vw)] max-md:tracking-normal max-md:[font-stretch:80%]",
        className,
      )}
    >
      {SCALE_MARKS.map((mark, index) => (
        <span
          key={mark}
          className={cn(
            "absolute top-0 -translate-x-(--shift) whitespace-nowrap",
            index === 0 && "[--shift:0%]",
            index > 0 && index < LAST && "[--shift:50%]",
            index === LAST - 1 && "max-md:[--shift:68%] max-[22.5rem]:[--shift:82%]",
            index === LAST && "[--shift:100%]",
            hasTicks &&
              "after:absolute after:-bottom-1.5 after:left-[min(var(--shift),calc(100%-1px))] after:h-1.5 after:w-px after:bg-sky md:after:hidden",
          )}
          style={{ left: `${(index / LAST) * 100}%` }}
        >
          {formatLph(mark)}
        </span>
      ))}
    </div>
  );
}
