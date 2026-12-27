import { formatDay } from "@/lib/admin/dates";
import { cn } from "@/lib/utils";

interface EnquiryTrendProps {
  /** One entry for each day, the oldest first, also for a day without an enquiry. */
  days: { day: string; count: number }[];
}

const enquiries = (count: number) => `${count} ${count === 1 ? "enquiry" : "enquiries"}`;

/** A round number just above the highest day, that divides into two equal steps: 2, 4, 6, 10, 20, 40 and so on. */
function topOf(highest: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(1, highest / 2)));
  return 2 * step * ([1, 2, 3, 5].find((size) => size * step * 2 >= highest) ?? 10);
}

/** One column for each day. The number of a day shows under the pointer or finger; screen readers get a table. */
export function EnquiryTrend({ days }: EnquiryTrendProps) {
  const total = days.reduce((sum, { count }) => sum + count, 0);
  if (total === 0) return <p className="text-slate">No enquiries in the last 30 days.</p>;
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best));
  const top = topOf(busiest.count);
  return (
    <>
      <p className="text-slate">
        <span className="figures text-[1.75rem] leading-none text-navy">{total}</span>{" "}
        {total === 1 ? "enquiry" : "enquiries"} in total. Busiest day: {formatDay(busiest.day)}, with{" "}
        {busiest.count}.
      </p>
      <div aria-hidden className="mt-7 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-sm text-slate">
        <div className="figures relative h-40 w-5 text-right font-normal">
          {[top, top / 2, 0].map((value) => (
            <span
              key={value}
              className="absolute right-0 leading-none"
              style={{ bottom: `calc(${(value / top) * 100}% - 0.4375rem)` }}
            >
              {value}
            </span>
          ))}
        </div>
        <div className="relative h-40">
          {[top, top / 2, 0].map((value) => (
            <span
              key={value}
              className={cn("absolute inset-x-0 border-t", value === 0 ? "border-control" : "border-line")}
              style={{ bottom: `${(value / top) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex">
            {days.map(({ day, count }, index) => (
              <div key={day} className="group/day relative flex h-full flex-1 items-end justify-center px-px">
                {count > 0 && (
                  <div
                    className="w-full max-w-4 rounded-t-[4px] bg-blue transition-colors duration-150 group-hover/day:bg-navy"
                    style={{ height: `${(count / top) * 100}%` }}
                  />
                )}
                <span
                  className={cn(
                    "pointer-events-none invisible absolute -top-6 z-10 rounded-control bg-deep px-2.5 py-1.5 leading-tight whitespace-nowrap text-white group-hover/day:visible",
                    index < 10
                      ? "left-0"
                      : index >= days.length - 10
                        ? "right-0"
                        : "left-1/2 -translate-x-1/2",
                  )}
                >
                  {formatDay(day, true)}: <span className="font-semibold">{enquiries(count)}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="col-start-2 mt-2 flex justify-between leading-none">
          <span>{formatDay(days[0].day)}</span>
          <span>{formatDay(days[Math.floor(days.length / 2)].day)}</span>
          <span>Today</span>
        </div>
      </div>
      <div className="sr-only">
        <table>
          <caption>Enquiries on each day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Enquiries</th>
            </tr>
          </thead>
          <tbody>
            {days.map(({ day, count }) => (
              <tr key={day}>
                <th scope="row">{formatDay(day)}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
