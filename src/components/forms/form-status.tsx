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
  ref: React.Ref<HTMLDivElement>;
}

/** Outcome of sending a form. Failure always offers another way to reach the business. */
export function FormStatus({ status, phone, help, ref }: FormStatusProps) {
  if (!status) return null;
  const values = { phone };

  if (status === "sent") {
    return (
      <Alert ref={ref} tabIndex={-1} role="status" variant="success" className="status-in p-6">
        <h2 className="text-h3">{formContent.success.heading}</h2>
        <p className="mt-2">{fill(formContent.success.text, values)}</p>
      </Alert>
    );
  }

  const message = MESSAGES[status];
  return (
    <Alert ref={ref} tabIndex={-1} variant="destructive" className="status-in p-5">
      <p className="font-semibold">{message.heading}</p>
      <p className="mt-1 text-ink">{fill(message.text, values)}</p>
      {status !== "invalid" && <div className="mt-4 flex flex-col gap-3 sm:flex-row">{help}</div>}
    </Alert>
  );
}
