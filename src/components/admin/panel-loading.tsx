import { LoaderCircle } from "lucide-react";

/** Shown the moment a link is clicked, while the page's data is still being read. */
export function PanelLoading() {
  return (
    <div role="status">
      <p className="mb-6 flex h-10 items-center gap-3 text-title font-semibold text-navy md:mb-8">
        <LoaderCircle aria-hidden className="size-7 text-blue motion-safe:animate-spin" />
        Loading...
      </p>
      <div aria-hidden="true" className="space-y-3 motion-safe:animate-pulse">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex items-center gap-4 rounded-card bg-white p-4">
            <div className="size-16 shrink-0 rounded-control bg-stage md:size-20" />
            <div className="grow space-y-3">
              <div className="h-5 w-3/5 rounded-control bg-stage" />
              <div className="h-4 w-2/5 rounded-control bg-mist" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
