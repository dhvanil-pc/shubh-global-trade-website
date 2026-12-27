"use client";

import { X } from "lucide-react";
import { useId, useRef } from "react";
import { Button } from "@/components/ui/button";

interface ModelDialogProps {
  /** Words on the button that opens it. */
  label: string;
  name: string;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
  children: React.ReactNode;
}

/** A button and the window it opens. The content is drawn on the server. */
export function ModelDialog({ label, name, className, size, children }: ModelDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const close = () => ref.current?.close();
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size={size}
        className={className}
        onClick={() => ref.current?.showModal()}
      >
        <span>
          {label}
          <span className="sr-only"> of {name}</span>
        </span>
      </Button>
      <dialog
        ref={ref}
        aria-labelledby={headingId}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto rounded-card bg-white p-0 text-ink backdrop:bg-deep/85"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white py-2 pr-2 pl-4 md:pl-6">
          <h2 id={headingId} className="text-h3">
            {name}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="grid size-11 shrink-0 place-items-center rounded-control text-navy transition-colors duration-150 hover:bg-mist"
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>
        <div className="p-4 md:p-6">{children}</div>
      </dialog>
    </>
  );
}
