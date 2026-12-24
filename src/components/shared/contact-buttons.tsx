import Link from "next/link";
import { Phone } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { quotePath } from "@/config/routes";
import { formatPhone, phoneHref, settings, whatsappHref } from "@/config/settings";
import { homeContent } from "@/content/home";

/** Two buttons in one row on phones. They share the width, and drop under each other when the text is very large. */
export const phoneRow = "max-sm:flex-row max-sm:flex-wrap max-sm:gap-2.5";
export const phoneRowButton = "max-sm:grow max-sm:px-2.5";

type ButtonProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "className">;

/** The general button. It opens the quote form with nothing chosen. */
export function QuoteButton(props: ButtonProps) {
  return (
    <Button asChild {...props}>
      <Link href={quotePath()}>{homeContent.actions.quote}</Link>
    </Button>
  );
}

interface EnquireButtonProps extends ButtonProps {
  /** Web address of the product or service. The form opens with it chosen. */
  item?: string;
  /** Read out after the label, so each button on a page makes sense on its own. */
  name?: string;
  capacity?: number;
  label?: string;
}

/** The button for the product, service or size in front of the visitor. */
export function EnquireButton({
  item,
  name,
  capacity,
  label = homeContent.actions.enquire,
  ...props
}: EnquireButtonProps) {
  return (
    <Button asChild {...props}>
      <Link href={quotePath({ item, capacity })}>
        <span>
          {label}
          {name && <span className="sr-only"> about {name}</span>}
        </span>
      </Link>
    </Button>
  );
}

interface CallButtonProps extends ButtonProps {
  /** Leaves out the number where buttons share a row: always, or only on phones. */
  isShort?: boolean | "phone";
}

export function CallButton({ variant = "outline", isShort, ...props }: CallButtonProps) {
  const number = <span className="tabular-nums">{formatPhone(settings.phone)}</span>;
  return (
    <Button asChild variant={variant} {...props}>
      <a href={phoneHref()}>
        <Phone aria-hidden />
        <span>
          {"Call "}
          {isShort === "phone" ? (
            <>
              <span className="sm:hidden">
                us<span className="sr-only"> on {number}</span>
              </span>
              <span className="max-sm:hidden">{number}</span>
            </>
          ) : isShort ? (
            "us"
          ) : (
            number
          )}
        </span>
      </a>
    </Button>
  );
}

export function WhatsAppButton({
  message,
  variant = "outline",
  ...props
}: ButtonProps & { message?: string }) {
  return (
    <Button asChild variant={variant} {...props}>
      <a href={whatsappHref(message)} target="_blank" rel="noopener noreferrer">
        <SiWhatsapp aria-hidden className={variant === "outline" ? "text-green" : undefined} />
        <span>
          WhatsApp us<span className="sr-only"> (opens WhatsApp)</span>
        </span>
      </a>
    </Button>
  );
}
