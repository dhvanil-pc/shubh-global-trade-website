import { CallButton, WhatsAppButton } from "@/components/shared/call-buttons";

/** Shown by a form that could not be sent: another way to reach the business. */
export function FormHelp() {
  return (
    <>
      <CallButton />
      <WhatsAppButton />
    </>
  );
}
