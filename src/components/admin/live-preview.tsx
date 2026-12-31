"use client";

import { Monitor, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { cn } from "@/lib/utils";

export type PreviewSize = "desktop" | "phone";

interface LivePreviewProps {
  /** What is shown, in one short sentence. */
  hint: string;
  /** Not in the database yet. */
  isNew: boolean;
  /** False for something that is always on the website. */
  isPublished?: boolean;
  /** What it is after saving, where "On website" and "Hidden" do not say it. */
  stateWords?: string;
  /** Offers the look on a computer and on a phone, where they differ. */
  hasSizes?: boolean;
  children: (size: PreviewSize) => React.ReactNode;
}

const SIZES = [
  { size: "desktop", label: "Computer", Icon: Monitor },
  { size: "phone", label: "Phone", Icon: Smartphone },
] as const;

/**
 * What visitors will see, drawn again with every letter typed. It says whether that is on the website already.
 * It stays in view beside the form; a preview taller than the screen moves along until its end is in view, so it
 * never needs a scrollbar of its own.
 */
export function LivePreview(props: LivePreviewProps) {
  const { hint, isNew, isPublished = true, stateWords, hasSizes, children } = props;
  const [size, setSize] = useState<PreviewSize>("desktop");
  const { isDirty } = useFormContext().formState;
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const watcher = new ResizeObserver(() =>
      element.style.setProperty("--preview-height", `${element.offsetHeight}px`),
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  const state =
    isNew || isDirty
      ? { words: "Not saved yet", look: "bg-orange-soft text-orange" }
      : isPublished
        ? { words: stateWords ?? "On website", look: "bg-success-soft text-green" }
        : { words: stateWords ?? "Hidden", look: "bg-canvas text-slate" };

  return (
    <section
      ref={root}
      aria-labelledby="preview-heading"
      className="admin-card min-w-0 p-4 xl:sticky xl:top-[min(1.25rem,calc(100dvh-var(--preview-height,0px)-5.5rem))]"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h2 id="preview-heading" className="text-panel">
          Live Preview
        </h2>
        <span className={cn("rounded-full px-2.5 py-0.5 text-sm font-semibold", state.look)}>
          {state.words}
        </span>
        {hasSizes && (
          <div
            role="group"
            aria-label="Preview size"
            className="ml-auto flex rounded-control border border-line p-0.5"
          >
            {SIZES.map(({ size: key, label, Icon }) => (
              <button
                key={key}
                type="button"
                aria-pressed={size === key}
                aria-label={label}
                title={label}
                onClick={() => setSize(key)}
                className="grid size-11 place-items-center rounded-[4px] text-slate transition-colors duration-150 not-aria-pressed:hover:bg-mist aria-pressed:bg-blue-soft aria-pressed:text-blue lg:h-8 lg:w-9"
              >
                <Icon aria-hidden className="size-4.5" />
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-1 mb-3.5 text-sm text-slate">{hint}</p>
      {children(size)}
    </section>
  );
}

/** Words that stand where something is still empty, so it is clear which box goes where. */
export const Empty = ({ children }: { children: React.ReactNode }) => (
  <span className="font-normal text-slate">{children}</span>
);
