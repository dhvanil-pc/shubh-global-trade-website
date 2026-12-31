import { ExternalLink, Eye, Plus } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";
import { BackLink } from "@/components/admin/back-link";
import { Button } from "@/components/ui/button";

interface AdminHeadingProps {
  title: string;
  /** Stands beside the title, for example a status. */
  badge?: React.ReactNode;
  /** One sentence saying what the page is for. */
  intro?: React.ReactNode;
  /** The list this item belongs to. */
  back?: { label: string; href: string };
  /** At the end of the line with the way back, for example "Previous" and "Next". */
  steps?: React.ReactNode;
  action?: { label: string; href: string };
  /** The public page of an item that visitors can already see. */
  publicHref?: string;
  /** The same for something only the owner can see yet. */
  previewHref?: string;
  /** The main button, when it opens something on this page instead of another page. */
  children?: React.ReactNode;
}

/** The top of every admin page: where you are, one sentence, and the main button at the right. */
export function AdminHeading(props: AdminHeadingProps) {
  const { title, badge, intro, back, steps, action, publicHref, previewHref, children } = props;
  return (
    <div className="relative mb-4 lg:mb-5">
      {back && (
        <div className="flex items-center justify-between gap-3">
          <BackLink {...back} />
          {steps}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-60">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="min-w-0 text-page wrap-anywhere">{title}</h1>
            {badge}
          </div>
          {intro && <div className="mt-1 max-w-[75ch] text-slate">{intro}</div>}
        </div>
        {(publicHref ?? previewHref) && (
          <Button
            asChild
            variant="outline"
            // On a phone it shares the line with the way back.
            className="px-4 max-sm:absolute max-sm:top-0 max-sm:right-0 max-sm:border-transparent max-sm:bg-transparent max-sm:px-2"
          >
            <a href={publicHref ?? previewHref} target="_blank" rel="noopener">
              {publicHref ? <ExternalLink aria-hidden /> : <Eye aria-hidden />}
              {publicHref ? "View page" : "Preview"}
              <span className="sr-only">
                {publicHref ? " on the website, in a new tab" : " as visitors will see it, in a new tab"}
              </span>
            </a>
          </Button>
        )}
        {action && (
          <Button asChild className="px-5 max-sm:w-full">
            <AdminLink href={action.href}>
              <Plus aria-hidden />
              {action.label}
            </AdminLink>
          </Button>
        )}
        {children}
      </div>
    </div>
  );
}
