import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";
import { Button } from "@/components/ui/button";

interface AdminHeadingProps {
  title: string;
  /** Stands beside the title, for example a status. */
  badge?: React.ReactNode;
  /** One sentence saying what the page is for. */
  intro?: React.ReactNode;
  back?: { label: string; href: string };
  /** At the end of the line with the way back, for example "Previous" and "Next". */
  steps?: React.ReactNode;
  action?: { label: string; href: string };
  /** The public page of an item that visitors can already see. */
  publicHref?: string;
  /** The main button, when it opens something on this page instead of another page. */
  children?: React.ReactNode;
}

export function AdminHeading({
  title,
  badge,
  intro,
  back,
  steps,
  action,
  publicHref,
  children,
}: AdminHeadingProps) {
  return (
    <div className="mb-5 lg:mb-6">
      {back && (
        <div className="mb-1 flex items-center justify-between gap-3">
          <AdminLink
            href={back.href}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-blue hover:text-navy"
          >
            <ArrowLeft aria-hidden className="size-5" />
            {back.label}
          </AdminLink>
          {steps}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-60">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="min-w-0 text-page wrap-anywhere">{title}</h1>
            {badge}
          </div>
          {intro && <p className="mt-1.5 max-w-[60ch] text-slate">{intro}</p>}
        </div>
        {action && (
          <Button asChild className="max-sm:w-full">
            <AdminLink href={action.href}>
              <Plus aria-hidden />
              {action.label}
            </AdminLink>
          </Button>
        )}
        {children}
        {publicHref && (
          <Button asChild variant="outline">
            <a href={publicHref} target="_blank" rel="noopener">
              <ExternalLink aria-hidden />
              See it on the website
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
