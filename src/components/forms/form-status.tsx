import { CircleAlert, CircleCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { formContent } from "@/content/form";
import { fill } from "@/lib/utils";
import type { InquiryStatus } from "@/schemas/inquiry";

const MESSAGES: Record<Exclude<InquiryStatus, "sent">, { heading: string; text: string }> = {
  "not-configured": formContent.errorNotConfigured,
  failed: formContent.errorFailed,
  invalid: { heading: formContent.errorNotConfigured.heading, text: formContent.validation.summary },
  "rate-limited": { heading: formContent.errorNotConfigured.heading, text: formContent.rateLimited },
};

/** What the server hands to a form, because only it knows the business details. */
export interface FormContact {
  /** The phone number as people read it. */
  phone: string;
  /** Call and WhatsApp buttons, for when sending fails. */
  help: React.ReactNode;
}

interface FormStatusProps extends FormContact {
  status: InquiryStatus | null;
  /** Sending takes unusually long. */
  isSlow?: boolean;
  ref: React.Ref<HTMLDivElement>;
}

/** Outcome of sending a form. Failure always offers another way to reach the business. */
export function FormStatus({ status, phone, help, isSlow, ref }: FormStatusProps) {
  /* The number stays on one line. */
  const values = { phone: phone.replaceAll(" ", "\u00a0") };
  const ways = <div className="mt-4 flex flex-col gap-3 sm:flex-row">{help}</div>;

  if (!status)
    return isSlow ? (
      <div role="status" className="status-in rounded-card bg-mist p-4 text-ink md:p-5">
        <p>{fill(formContent.slow, values)}</p>
        {ways}
      </div>
    ) : null;

  if (status === "sent") {
    return (
      <Alert
        ref={ref}
        tabIndex={-1}
        role="status"
        variant="success"
        className="status-in flex gap-3.5 p-5 md:p-6"
      >
        <CircleCheck aria-hidden className="size-7 shrink-0 stroke-[1.75] text-green" />
        <div className="min-w-0 grow">
          <h2 className="text-h3">{formContent.success.heading}</h2>
          <p className="mt-1.5">{fill(formContent.success.text, values)}</p>
          {ways}
        </div>
      </Alert>
    );
  }

  const message = MESSAGES[status];
  return (
    <Alert ref={ref} tabIndex={-1} variant="destructive" className="status-in flex gap-3 p-4 md:p-5">
      <CircleAlert aria-hidden className="mt-px size-6 shrink-0 stroke-[1.75]" />
      <div className="min-w-0 grow">
        <p className="font-semibold">{message.heading}</p>
        <p className="mt-1 text-ink">{fill(message.text, values)}</p>
        {ways}
      </div>
    </Alert>
  );
}
