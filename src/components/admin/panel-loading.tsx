"use client";

import { usePathname } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/admin";
import { cn } from "@/lib/utils";

const BLOCK = "rounded-control bg-stage";
/** Lists of pictures. The other lists have rows. */
const GRIDS: string[] = [ADMIN_ROUTES.projects, ADMIN_ROUTES.clients];
const FORMS: string[] = [ADMIN_ROUTES.settings, ADMIN_ROUTES.profile];

/** The shape of the next page, shown the moment a link is pressed, while its content is still being read. */
export function PanelLoading() {
  const pathname = usePathname();
  // An item stands one level under its list.
  const isList = pathname === ADMIN_ROUTES.blogCategories;
  const isForm = !isList && (FORMS.includes(pathname) || pathname.split("/").length > 3);
  return (
    <div role="status">
      <span className="sr-only">Loading...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className={cn(BLOCK, "h-8 w-44")} />
        <div className={cn(BLOCK, "mt-2.5 mb-5 h-4 w-80 max-w-full")} />
        {isForm ? <FormShape /> : <ListShape isGrid={GRIDS.includes(pathname)} />}
      </div>
    </div>
  );
}

function ListShape({ isGrid }: { isGrid: boolean }) {
  return (
    <>
      <div className="mb-3.5 flex gap-2">
        <div className="h-(--field-height) w-72 max-w-[70%] admin-card" />
        <div className="h-(--field-height) w-40 admin-card" />
      </div>
      {isGrid ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((card) => (
            <div key={card} className="space-y-3 admin-card p-3">
              <div className={cn(BLOCK, "aspect-4/3")} />
              <div className={cn(BLOCK, "h-4 w-3/5")} />
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-line admin-card">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="flex items-center gap-4 p-3">
              <div className={cn(BLOCK, "size-16 shrink-0")} />
              <div className="grow space-y-2.5">
                <div className={cn(BLOCK, "h-4 w-2/5")} />
                <div className="h-3.5 w-3/5 rounded-control bg-mist" />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function FormShape() {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
      <div className="space-y-3">
        {[0, 1, 2].map((card) => (
          <div key={card} className="space-y-4 admin-card p-5">
            <div className={cn(BLOCK, "h-5 w-40")} />
            <div className={cn(BLOCK, "h-10")} />
            <div className={cn(BLOCK, "h-10")} />
          </div>
        ))}
      </div>
      <div className="h-80 admin-card max-xl:hidden" />
    </div>
  );
}
