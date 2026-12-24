import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";

export default function PanelNotFound() {
  return (
    <>
      <h1 className="text-h2">This item no longer exists</h1>
      <Button asChild variant="outline" className="mt-5">
        <Link href={ROUTES.adminProducts}>Back to products</Link>
      </Button>
    </>
  );
}
