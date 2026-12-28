import "server-only";

/** Private settings. Importing this file from browser code fails the build. */
function read(name: string): string | null {
  return process.env[name]?.trim() || null;
}

const said = new Set<string>();

/** For a wrong setting, which would otherwise be written down again with every request. Never put a value in it. */
export function sayOnce(line: string) {
  if (!said.has(line)) console.error(line);
  said.add(line);
}

function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/**
 * The header in which the hosting company writes the address of a visitor. Visitors can send "x-forwarded-for"
 * themselves, and some hosts only add to it. There VISITOR_IP_HEADER names one that nobody can make up, such as
 * "cf-connecting-ip" behind Cloudflare.
 */
export const getVisitorIpHeader = () => read("VISITOR_IP_HEADER") ?? "x-forwarded-for";

export interface SupabaseSettings {
  url: string;
  publishableKey: string;
}

/** A secret key skips every access rule of the database. Such a key in the settings is a mistake. */
function isSecretKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return true;
  try {
    return JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role === "service_role";
  } catch {
    return false;
  }
}

/**
 * Returns null when Supabase is not set up, the URL is not a web address or the key is a secret one. The website
 * then looks normal with the saved copy of its content, so the log has to say which setting is wrong.
 */
export function getSupabaseSettings(): SupabaseSettings | null {
  const url = read("SUPABASE_URL");
  const publishableKey = read("SUPABASE_PUBLISHABLE_KEY");
  if (!url && !publishableKey) return null;
  if (!url || !publishableKey) {
    sayOnce(
      `[settings] ${url ? "SUPABASE_PUBLISHABLE_KEY" : "SUPABASE_URL"} is missing, so Supabase is not used.`,
    );
    return null;
  }
  if (!isHttpUrl(url)) {
    sayOnce("[settings] SUPABASE_URL is not a web address. Start with https:// and use no quotation marks.");
    return null;
  }
  if (isSecretKey(publishableKey)) {
    sayOnce("[settings] SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key instead.");
    return null;
  }
  return { url: url.replace(/\/+$/, ""), publishableKey };
}

export interface EmailSettings {
  apiUrl: string;
  apiKey: string;
  from: string;
}

/** Returns null unless the key and the sender are both present. Who gets the emails is set in the admin panel. */
export function getEmailSettings(): EmailSettings | null {
  const apiKey = read("RESEND_API_KEY");
  const from = read("INQUIRY_EMAIL_FROM");
  if (!apiKey || !from) return null;
  // The tests use a stand-in.
  const apiUrl = read("RESEND_BASE_URL") ?? "https://api.resend.com";
  return { apiUrl, apiKey, from };
}

export const hasEmail = () => getEmailSettings() !== null;

export interface AiSettings {
  apiUrl: string;
  apiKey: string;
  model: string;
}

/** Returns null without a key. Then "Write with AI" does not show in the admin panel. */
export function getAiSettings(): AiSettings | null {
  const apiKey = read("GEMINI_API_KEY");
  if (!apiKey) return null;
  // The tests use a stand-in.
  const apiUrl = read("GEMINI_BASE_URL") ?? "https://generativelanguage.googleapis.com";
  return { apiUrl, apiKey, model: read("GEMINI_MODEL") ?? "gemini-3.5-flash-lite" };
}

export const hasAiKey = () => getAiSettings() !== null;
