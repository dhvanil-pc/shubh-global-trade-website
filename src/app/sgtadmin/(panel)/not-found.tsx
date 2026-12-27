import Link from "next/link";
import { ADMIN_ROUTES } from "@/config/admin";
import { Button } from "@/components/ui/button";

export default function PanelNotFound() {
  return (
    <div className="rounded-card bg-white p-6 md:p-9">
      <h1 className="text-title">This item no longer exists</h1>
      <p className="mt-2 max-w-[60ch]">It may have been deleted. Your other items are not affected.</p>
      <Button asChild className="mt-6">
        <Link href={ADMIN_ROUTES.home}>Go to the dashboard</Link>
      </Button>
    </div>
  );
}
