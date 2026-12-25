/** What every admin action returns to its form. */
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; message: string };

export const failure = (message: string): { ok: false; message: string } => ({ ok: false, message });

const POSTGRES_MESSAGES: Record<string, string> = {
  "23505": "Another item already uses this page address. Change it under Google and page address.",
  "23503": "This item is still used elsewhere. Move or remove those items first.",
  "23514": "One of the values is not allowed. Check the form and try again.",
  "42501": "You do not have permission to make this change.",
};

/** Plain wording for database errors. The original goes to the server log. */
export function databaseFailure(error: { code?: string; message: string }) {
  console.error(`[admin] Database error ${error.code ?? ""}: ${error.message}`);
  return failure(
    POSTGRES_MESSAGES[error.code ?? ""] ?? "The change was not saved. Check your connection and try again.",
  );
}
