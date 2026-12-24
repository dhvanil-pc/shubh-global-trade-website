import Image from "next/image";
import logo from "../../../public/images/brand/logo.png";
import logoOnDark from "../../../public/images/brand/logo-on-dark.png";
import { settings } from "@/config/settings";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** In the header: loads at once, but after the main photo of the page. */
  priority?: boolean;
  /** The same logo with white lettering, for navy grounds. The drop is unchanged. */
  isOnDark?: boolean;
}

export function Logo({ className, priority, isOnDark }: LogoProps) {
  return (
    <Image
      src={isOnDark ? logoOnDark : logo}
      alt={settings.companyName}
      sizes="210px"
      loading={priority ? "eager" : "lazy"}
      className={cn("h-12 w-auto", className)}
    />
  );
}
