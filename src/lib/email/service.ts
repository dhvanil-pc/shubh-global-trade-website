import "server-only";
import { Resend } from "resend";
import { getEmailSettings } from "@/config/server-settings";

export interface EmailMessage {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export type EmailResult = "sent" | "not-configured" | "failed";

/** The only place that talks to the email provider. "sent" means the provider accepted the message. */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const config = getEmailSettings();
  if (!config) return "not-configured";
  try {
    const { data, error } = await new Resend(config.apiKey).emails.send({
      from: config.from,
      to: config.to,
      subject: message.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
      text: message.text,
      html: message.html,
      replyTo: message.replyTo,
    });
    if (error || !data) {
      console.error(`[email] The provider did not accept the message: ${error?.name ?? "no answer"}`);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("[email] Sending failed.", error instanceof Error ? error.message : error);
    return "failed";
  }
}
