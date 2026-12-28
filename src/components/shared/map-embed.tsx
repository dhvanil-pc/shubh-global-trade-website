"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapEmbedProps {
  src: string;
  title: string;
  heading: string;
  note: string;
}

/** Google Maps loads only when asked for, which keeps the page fast and private. The map opens in the same panel. */
export function MapEmbed({ src, title, heading, note }: MapEmbedProps) {
  const [isOpen, setIsOpen] = useState(false);
  if (isOpen) {
    return (
      <iframe
        // The button that was pressed is gone, so the keyboard goes on from the map.
        ref={(map) => map?.focus()}
        src={src}
        title={title}
        className="status-in block h-[min(28rem,70svh)] w-full rounded-card bg-stage"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    );
  }
  return (
    <div className="flex flex-col gap-5 on-navy rounded-raised bg-navy-services p-5 md:flex-row md:items-center md:justify-between md:gap-10 md:p-8 xl:px-10">
      <div className="flex gap-3.5 md:gap-5">
        <MapPin aria-hidden className="size-7 shrink-0 stroke-[1.6] text-sky md:size-9" />
        <div className="min-w-0">
          <h2 className="text-h3">{heading}</h2>
          <p className="mt-1 text-sky">{note}</p>
        </div>
      </div>
      <Button
        type="button"
        size="lg"
        variant="inverse"
        className="max-md:w-full"
        onClick={() => setIsOpen(true)}
      >
        Show Google map
      </Button>
    </div>
  );
}
