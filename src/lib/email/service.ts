import "server-only";
import { getEmailSettings } from "@/config/server-settings";

export interface EmailMessage {
  to: string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export type EmailResult = "sent" | "not-configured" | "failed";

/** The only place that talks to the email provider (Resend). "sent" means the provider accepted the message. */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const config = getEmailSettings();
  if (!config) return "not-configured";
  try {
    const response = await fetch(`${config.apiUrl}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.from,
        to: message.to,
        subject: message.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
        text: message.text,
        html: message.html,
        reply_to: message.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const answer: { id?: string; name?: string } | null = await response.json().catch(() => null);
    if (response.ok && answer?.id) return "sent";
    console.error(
      `[email] The provider did not accept the message: ${response.status} ${answer?.name ?? ""}`,
    );
    return "failed";
  } catch (error) {
    console.error("[email] Sending failed.", error instanceof Error ? error.message : error);
    return "failed";
  }
}
