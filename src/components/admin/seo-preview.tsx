"use client";

import Image from "next/image";
import { GooglePreview } from "@/components/admin/google-preview";
import { LivePreview } from "@/components/admin/live-preview";
import type { SizedImage } from "@/types/site";

/** Shown beside a shared link when neither the page nor the website has a picture. */
export const COMPANY_PICTURE = { src: "/images/brand/share.jpg", alt: "" };

interface SharePreviewProps {
  image: Pick<SizedImage, "src">;
  address: string;
  title: string;
  text: string;
}

/** Roughly how WhatsApp and Facebook show a link. */
export function SharePreview({ image, address, title, text }: SharePreviewProps) {
  return (
    <div className="overflow-hidden rounded-control border border-line bg-canvas">
      <div className="relative aspect-[1200/630] bg-stage">
        <Image src={image.src} alt="" fill sizes="400px" className="object-cover" />
      </div>
      <div className="px-3 py-2.5 leading-snug wrap-anywhere">
        <p className="line-clamp-2 font-semibold text-navy">{title}</p>
        <p className="mt-0.5 line-clamp-2 text-[0.9375rem] text-slate">{text}</p>
        <p className="mt-0.5 truncate text-sm text-slate">
          {URL.canParse(address) ? new URL(address).host : address}
        </p>
      </div>
    </div>
  );
}

interface SeoPreviewProps extends SharePreviewProps {
  isPublished: boolean;
}

/** Both places where people meet these words, with every letter typed. */
export function SeoPreview({ isPublished, ...entry }: SeoPreviewProps) {
  return (
    <LivePreview
      hint="Google and other apps can shorten or change the words."
      isNew={false}
      isPublished={isPublished}
    >
      {() => (
        <div className="space-y-5">
          <div>
            <h3 className="mb-2 text-base font-semibold text-navy">In Google</h3>
            <GooglePreview {...entry} className="rounded-control border border-line p-3" />
          </div>
          <div>
            <h3 className="mb-2 text-base font-semibold text-navy">When someone shares the link</h3>
            <SharePreview {...entry} />
          </div>
        </div>
      )}
    </LivePreview>
  );
}
