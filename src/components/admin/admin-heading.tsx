import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminHeadingProps {
  title: string;
  back?: { label: string; href: string };
  action?: { label: string; href: string };
}

export function AdminHeading({ title, back, action }: AdminHeadingProps) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="text-link mb-2 inline-flex min-h-11 items-center gap-2">
          <ArrowLeft aria-hidden className="size-5" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h2">{title}</h1>
        {action && (
          <Button asChild>
            <Link href={action.href}>
              <Plus aria-hidden />
              {action.label}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
