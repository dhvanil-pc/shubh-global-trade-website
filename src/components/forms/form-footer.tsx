import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { formatPhone, settings } from "@/config/settings";
import { formContent } from "@/content/form";

interface FormFooterProps {
  label: string;
  isSending: boolean;
  isReady: boolean;
  honeypot: UseFormRegisterReturn;
}

/** Spam trap, privacy note and the send button. */
export function FormFooter({ label, isSending, isReady, honeypot }: FormFooterProps) {
  return (
    <>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input type="text" tabIndex={-1} autoComplete="off" {...honeypot} />
        </label>
      </div>
      <noscript>
        <p className="font-medium">
          This form needs JavaScript. Please call {formatPhone(settings.phone)} instead.
        </p>
      </noscript>
      <p className="text-sm text-slate">
        We use these details only to answer your enquiry. See our{" "}
        <Link href={ROUTES.privacy} className="text-link">
          privacy policy
        </Link>
        .
      </p>
      <Button
        type="submit"
        disabled={isSending || !isReady}
        aria-busy={isSending}
        className="w-full sm:w-auto sm:min-w-52"
      >
        {isSending && <LoaderCircle aria-hidden className="motion-safe:animate-spin" />}
        {isSending ? formContent.submitting : label}
      </Button>
    </>
  );
}
