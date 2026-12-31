import { CopyLink } from "@/components/blog/copy-link";
import { FacebookIcon, LinkedInIcon, WhatsAppIcon } from "@/components/shared/brand-icons";
import { externalProps } from "@/components/shared/social-links";
import { labels } from "@/content/labels";
import { cn } from "@/lib/utils";

const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line bg-white px-3.5 text-[0.9375rem] max-sm:gap-1.5 max-sm:px-2 font-semibold text-navy transition-colors duration-150 hover:border-blue hover:text-blue";

/** Plain links to the share pages of these services. No script of theirs is loaded, so they see no visitor before. */
export function SharePost({ title, address }: { title: string; address: string }) {
  const url = encodeURIComponent(address);
  const services = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${address}`)}`,
      Icon: WhatsAppIcon,
      color: "text-green",
      hasName: true,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      Icon: FacebookIcon,
      color: "text-blue",
    },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      Icon: LinkedInIcon,
      color: "text-blue",
    },
  ];
  return (
    <div
      role="group"
      aria-labelledby="share-heading"
      className="flex flex-wrap items-center gap-2 border-t border-line pt-5 md:pt-6"
    >
      <p id="share-heading" className="mr-1.5 font-semibold text-navy max-sm:basis-full">
        {labels.share.heading}
      </p>
      {services.map(({ name, href, Icon, color, hasName }) => (
        <a
          key={name}
          href={href}
          {...externalProps}
          title={name}
          className={cn(BUTTON, hasName ? "max-sm:grow" : "w-11 px-0 max-sm:px-0")}
        >
          <Icon aria-hidden className={cn("size-5", color)} />
          <span className={cn(!hasName && "sr-only")}>{name}</span>
        </a>
      ))}
      <CopyLink address={address} className={cn(BUTTON, "max-sm:grow")} />
    </div>
  );
}
