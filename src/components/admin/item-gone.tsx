import Link from "next/link";
import { ADMIN_ROUTES } from "@/config/admin";
import { Button } from "@/components/ui/button";

/**
 * Shown for an item that was deleted. The pages of the panel return this instead of calling notFound(): the page is
 * already on its way by then, and React sometimes never finishes one that is broken off (Next.js 16.5.3).
 */
export function ItemGone() {
  return (
    <div className="admin-card p-6 md:p-9">
      <h1 className="text-title">This item no longer exists</h1>
      <p className="mt-2 max-w-[60ch]">It may have been deleted. Your other items are not affected.</p>
      <Button asChild className="mt-6">
        <Link href={ADMIN_ROUTES.home}>Go to the dashboard</Link>
      </Button>
    </div>
  );
}
