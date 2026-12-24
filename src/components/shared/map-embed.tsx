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

/** Google Maps loads only when asked for, which keeps the page fast and private. */
export function MapEmbed({ src, title, heading, note }: MapEmbedProps) {
  const [isOpen, setIsOpen] = useState(false);
  if (isOpen) {
    return (
      <iframe
        src={src}
        title={title}
        className="block h-[28rem] w-full"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    );
  }
  return (
    <div className="bg-stage">
      <div className="page-width flex flex-col gap-5 py-9 md:gap-6 md:flex-row md:items-center md:justify-between md:py-14">
        <div>
          <h2 className="text-h3">{heading}</h2>
          <p className="mt-2 text-slate">{note}</p>
        </div>
        <Button type="button" size="lg" onClick={() => setIsOpen(true)}>
          <MapPin aria-hidden />
          Show Google map
        </Button>
      </div>
    </div>
  );
}
