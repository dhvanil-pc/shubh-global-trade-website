"use client";

import { Eye, ImageOff, Pencil } from "lucide-react";
import { AdminLink } from "@/components/admin/admin-link";
import { CatalogPhoto } from "@/components/shared/catalog-photo";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { CatalogImage } from "@/types/catalog";
import type { SizedImage } from "@/types/site";

/** One white card around the rows of a list, with thin lines between them. */
export function RowList({ children }: { children: React.ReactNode }) {
  return <ul className="admin-card divide-y divide-line overflow-hidden">{children}</ul>;
}

/** The small picture at the start of a row. Without a picture: a quiet mark of the same size. */
export function Thumbnail({
  image,
  fit,
  className,
}: {
  image: CatalogImage | SizedImage | null;
  /** For pictures that do not say it themselves. */
  fit?: CatalogImage["fit"];
  className?: string;
}) {
  if (!image) {
    return (
      <span
        className={cn(
          "grid size-16 shrink-0 place-items-center rounded-control border border-line bg-canvas text-slate",
          className,
        )}
      >
        <ImageOff aria-hidden className="size-5 stroke-[1.5]" />
        <span className="sr-only">No photo yet</span>
      </span>
    );
  }
  return (
    <CatalogPhoto
      image={{ fit: "cover", ...image, ...(fit && { fit }) }}
      decorative
      stage
      sizes="96px"
      className={cn("size-16 shrink-0 rounded-control", className)}
    />
  );
}

interface ItemRowProps {
  name: string;
  editHref: string;
  /** Before the name: the picture. */
  thumbnail?: React.ReactNode;
  /** Under the name. */
  detail?: React.ReactNode;
  /** Between the name and the switch, from 1024. On smaller screens it stands under the name. */
  aside?: React.ReactNode;
  isPublished: boolean;
  /** What the switch means now, where "On website" and "Hidden" do not say it. */
  stateWords?: string;
  onChange: (isPublished: boolean) => void;
  /** The page visitors see, if it has one of its own. */
  publicHref?: string;
  headingAs?: "h2" | "h3";
}

/** The whole row opens the item. The switch and the buttons lie above that and work on their own. */
export function ItemRow(props: ItemRowProps) {
  const { name, editHref, thumbnail, detail, aside, isPublished, onChange, publicHref } = props;
  const { stateWords } = props;
  const Heading = props.headingAs ?? "h2";
  return (
    <li className="group relative flex flex-wrap items-center gap-x-4 gap-y-2.5 px-3.5 py-2.5 transition-colors duration-150 hover:bg-canvas max-sm:py-3 md:px-4">
      {thumbnail}
      <div className="min-w-0 flex-1 basis-40">
        <Heading className="text-lg leading-snug">
          <AdminLink
            href={editHref}
            className="outline-offset-0! transition-colors duration-150 group-hover:text-blue after:absolute after:inset-0"
          >
            {name}
          </AdminLink>
        </Heading>
        {detail}
        {aside && <div className="mt-1 lg:hidden">{aside}</div>}
      </div>
      {aside && <div className="w-32 shrink-0 max-lg:hidden xl:w-36">{aside}</div>}
      <div className="flex items-center gap-2 max-md:w-full max-md:justify-between md:gap-4">
        <ShowSwitch name={name} isPublished={isPublished} words={stateWords} onChange={onChange} />
        <div className="flex items-center justify-end gap-1.5 md:w-42">
          <ViewButton name={name} isPublished={isPublished} href={publicHref} />
          <Button asChild variant="outline" size="sm" className="relative z-10 px-3.5">
            <AdminLink href={editHref} aria-label={`Edit ${name}`}>
              <Pencil aria-hidden className="size-4!" />
              Edit
            </AdminLink>
          </Button>
        </div>
      </div>
    </li>
  );
}

/** Shows or hides one item, and says in words which of the two it is. */
export function ShowSwitch({
  name,
  isPublished,
  words = isPublished ? "On website" : "Hidden",
  onChange,
  className,
}: {
  name: string;
  isPublished: boolean;
  words?: string;
  onChange: (isPublished: boolean) => void;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative z-10 flex min-h-11 cursor-pointer items-center gap-2 md:w-32 lg:min-h-10",
        className,
      )}
    >
      <Switch
        checked={isPublished}
        onCheckedChange={onChange}
        aria-label={`Show ${name} on the website`}
        size="sm"
      />
      <span
        aria-hidden
        className={cn(
          "text-[0.9375rem] font-semibold whitespace-nowrap",
          isPublished ? "text-blue" : "text-slate",
        )}
      >
        {words}
      </span>
    </label>
  );
}

/** Opens the page visitors see. Hidden items have none. */
function ViewButton({ name, isPublished, href }: { name: string; isPublished: boolean; href?: string }) {
  if (!href || !isPublished) return null;
  return (
    <Button asChild variant="ghost" size="sm" className="relative z-10 hover:bg-stage max-[359px]:hidden">
      <a href={href} target="_blank" rel="noopener" aria-label={`View ${name} on the website`}>
        <Eye aria-hidden className="size-4.5!" />
        View
      </a>
    </Button>
  );
}
