import "server-only";
import { getAiSettings, type AiSettings } from "@/config/server-settings";

export interface AiQuestion {
  instructions: string;
  input: string;
  /** JSON Schema of the answer. */
  schema: object;
}

export type AiProblem = "not-configured" | "wrong-key" | "limit" | "failed";
export type AiResult = { ok: true; answer: unknown } | { ok: false; problem: AiProblem };

interface Interaction {
  status?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
}

/** Also free. It is asked when the usual model is busy or slow, which happens often on the free plan. */
const BACKUP_MODEL = "gemini-3.1-flash-lite";

/**
 * The only place that talks to the AI (Google Gemini, Interactions API). Google may read what is sent on the
 * free plan, so callers send website texts only, never anything about an enquiry.
 */
export async function askAi(question: AiQuestion): Promise<AiResult> {
  const config = getAiSettings();
  if (!config) return { ok: false, problem: "not-configured" };
  const first = await askModel(config, config.model, question);
  if (first.ok || first.problem === "wrong-key") return first;
  const second = await askModel(config, BACKUP_MODEL, question);
  // The limit counts for each model, so the first answer says more than a failure of the backup.
  return second.ok ? second : first;
}

async function askModel(
  { apiUrl, apiKey }: AiSettings,
  model: string,
  { instructions, input, schema }: AiQuestion,
): Promise<AiResult> {
  try {
    const response = await fetch(`${apiUrl}/v1beta/interactions`, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
        "Api-Revision": "2026-05-20",
      },
      body: JSON.stringify({
        model,
        // Google keeps no copy of the conversation to continue it later.
        store: false,
        system_instruction: instructions,
        input,
        generation_config: { thinking_level: "low" },
        response_format: { type: "text", mime_type: "application/json", schema },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return { ok: false, problem: await problemOf(response) };
    const interaction = (await response.json()) as Interaction;
    if (interaction.status !== "completed") throw new Error(`Status ${interaction.status}`);
    return { ok: true, answer: JSON.parse(textOf(interaction)) };
  } catch (error) {
    // The kind of error only: a parsing error would quote the text.
    console.error(`[ai] No usable answer from ${model}.`, error instanceof Error ? error.name : "");
    return { ok: false, problem: "failed" };
  }
}

function textOf({ steps = [] }: Interaction): string {
  return steps
    .filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .map((part) => (part.type === "text" ? (part.text ?? "") : ""))
    .join("");
}

async function problemOf(response: Response): Promise<AiProblem> {
  const reason = /"reason":\s*"(\w+)"/.exec(await response.text().catch(() => ""))?.[1] ?? "";
  console.error(`[ai] The provider refused the request: ${response.status} ${reason}`);
  if (response.status === 429) return "limit";
  const isKeyRefused = [401, 403].includes(response.status) || reason === "API_KEY_INVALID";
  return isKeyRefused ? "wrong-key" : "failed";
}
