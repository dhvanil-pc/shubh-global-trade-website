import "server-only";

/** Private settings. Importing this file from browser code fails the build. */
function read(name: string): string | null {
  return process.env[name]?.trim() || null;
}

function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export interface SupabaseSettings {
  url: string;
  publishableKey: string;
}

/** Returns null when Supabase is not set up (or the URL is not a web address). */
export function getSupabaseSettings(): SupabaseSettings | null {
  const url = read("SUPABASE_URL");
  const publishableKey = read("SUPABASE_PUBLISHABLE_KEY");
  if (!url || !publishableKey || !isHttpUrl(url)) return null;
  return { url: url.replace(/\/+$/, ""), publishableKey };
}

export interface EmailSettings {
  apiKey: string;
  from: string;
  to: string[];
}

/** Returns null unless the key, sender and recipient are all present. */
export function getEmailSettings(): EmailSettings | null {
  const apiKey = read("RESEND_API_KEY");
  const from = read("INQUIRY_EMAIL_FROM");
  const to = (read("INQUIRY_EMAIL_TO") ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  if (!apiKey || !from || to.length === 0) return null;
  return { apiKey, from, to };
}
