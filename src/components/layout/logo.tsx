import Image from "next/image";
import logo from "../../../public/images/brand/logo.webp";
import logoOnDark from "../../../public/images/brand/logo-on-dark.webp";
import { savedSettings } from "@/content/site-settings";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** The company name. */
  alt?: string;
  className?: string;
  /** In the header: loads at once, but after the main photo of the page. */
  priority?: boolean;
  /** The same logo with white lettering, for navy grounds. The drop is unchanged. */
  isOnDark?: boolean;
}

export function Logo({ alt = savedSettings.companyName, className, priority, isOnDark }: LogoProps) {
  return (
    <Image
      src={isOnDark ? logoOnDark : logo}
      alt={alt}
      sizes="(min-width: 1024px) 210px, 150px"
      loading={priority ? "eager" : "lazy"}
      className={cn("h-12 w-auto", className)}
    />
  );
}
