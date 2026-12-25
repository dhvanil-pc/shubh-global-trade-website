import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/site";
import { formatPhone, phoneHref, whatsappHref } from "@/lib/site/contact";

type ButtonProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "className">;

interface CallButtonProps extends ButtonProps {
  /** Leaves out the number where buttons share a row: always, or only on phones. */
  isShort?: boolean | "phone";
}

/*
 * Both read the number from the website settings, so they run on the server only.
 * A browser component that needs one gets it as a prop, already drawn (see ContactForm and MobileMenu).
 */
export async function CallButton({ variant = "outline", isShort, ...props }: CallButtonProps) {
  const { phone } = await getSettings();
  const number = <span className="tabular-nums">{formatPhone(phone)}</span>;
  return (
    <Button asChild variant={variant} {...props}>
      <a href={phoneHref(phone)}>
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

export async function WhatsAppButton({
  message,
  variant = "outline",
  ...props
}: ButtonProps & { message?: string }) {
  const { whatsappNumber, whatsappMessage } = await getSettings();
  return (
    <Button asChild variant={variant} {...props}>
      <a
        href={whatsappHref(whatsappNumber, message ?? whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon aria-hidden className={variant === "outline" ? "text-green" : undefined} />
        <span>
          WhatsApp us<span className="sr-only"> (opens WhatsApp)</span>
        </span>
      </a>
    </Button>
  );
}
