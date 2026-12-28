import Image from "next/image";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types/site";

interface LogoProps {
  /** The logo comes from Website Settings, so it is the same everywhere. */
  settings: Pick<SiteSettings, "companyName" | "logo" | "logoOnDark">;
  className?: string;
  /** In the header: loads at once, but after the main photo of the page. */
  priority?: boolean;
  /** For navy grounds: the logo with white letters. Without one, the normal logo stands on a small white card. */
  isOnDark?: boolean;
}

export function Logo({ settings, className, priority, isOnDark }: LogoProps) {
  const { companyName, logo, logoOnDark } = settings;
  const shown = isOnDark && logoOnDark ? logoOnDark : logo;
  return (
    <Image
      src={shown.src}
      width={shown.width}
      height={shown.height}
      alt={companyName}
      sizes="(min-width: 1024px) 210px, 150px"
      loading={priority ? "eager" : "lazy"}
      className={cn(
        "h-12 w-auto object-contain object-left",
        isOnDark && !logoOnDark && "rounded-control bg-white p-1.5",
        className,
      )}
    />
  );
}
