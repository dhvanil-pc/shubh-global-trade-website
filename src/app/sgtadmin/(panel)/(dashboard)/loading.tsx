const BLOCK = "rounded-control bg-stage";

/** The shape of the dashboard, while its figures are being read. */
export default function DashboardLoading() {
  return (
    <div role="status">
      <span className="sr-only">Loading...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className={`${BLOCK} h-8 w-44`} />
        <div className={`${BLOCK} mt-3 mb-6 h-4 w-72 max-w-full`} />
        <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
          {[0, 1, 2, 3].map((card) => (
            <div key={card} className="admin-card h-29" />
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:mt-5 md:gap-5 xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
          {[0, 1].map((card) => (
            <div key={card} className="admin-card space-y-5 p-5 md:p-6">
              <div className={`${BLOCK} h-5 w-40`} />
              {[0, 1, 2].map((row) => (
                <div key={row} className={`${BLOCK} h-10`} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
