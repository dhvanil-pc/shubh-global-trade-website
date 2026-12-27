"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { AiReview, type Suggestion } from "@/components/admin/ai-review";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { writeText } from "@/lib/admin/ai-actions";
import { slugify } from "@/lib/slugify";
import type { TextKind, WrittenText } from "@/types/ai";

const ASK: Record<TextKind, { label: string; example: string }> = {
  product: {
    label: "Tell us about the product in a few words",
    example: "RO plant for hotels, 500 LPH, steel frame",
  },
  service: {
    label: "Tell us about the service in a few words",
    example: "we clean softeners and change the resin",
  },
  model: {
    label: "Tell us about the model in a few words",
    example: "100 LPH with water cooler, for a school",
  },
  question: {
    label: "Your answer in a few words",
    example: "yes, we test the water at your place first",
  },
};

/** The boxes of the forms by the names people see. The capacity is three boxes that belong together. */
const BOXES: { label: string; names: string[] }[] = [
  { label: "Name", names: ["name"] },
  { label: "Subtitle", names: ["shortDescription"] },
  { label: "Overview", names: ["description"] },
  { label: "Answer", names: ["answer"] },
  { label: "Capacity", names: ["capacityLabel", "capacityMinLph", "capacityMaxLph"] },
  { label: "Capacity", names: ["capacity"] },
  { label: "Price", names: ["price"] },
  { label: "Key Features", names: ["features"] },
  { label: "Where it is used", names: ["applications"] },
  { label: "Technical Specifications", names: ["specifications"] },
  { label: "What we do", names: ["includes"] },
  { label: "Suitable for", names: ["suitedFor"] },
];

/** Any value of a form as lines of text, to compare the old one with the new one. */
function asText(value: unknown): string {
  if (Array.isArray(value))
    return value
      .map((entry) => (typeof entry === "string" ? entry : `${entry.label}: ${entry.value}`))
      .join("\n");
  return typeof value === "number" ? `${value.toLocaleString("en-IN")} LPH` : String(value ?? "").trim();
}

type Values = Record<string, unknown>;

/** Only what the AI had something new for. A box that is filled already is offered, but not chosen. */
function suggestionsFrom({ texts, check }: WrittenText, now: Values): Suggestion[] {
  return BOXES.flatMap(({ label, names }) => {
    const known = names.filter((name) => name in texts && asText(texts[name]) !== "");
    const text = [...new Set(known.map((name) => asText(texts[name])))].join("\n");
    const before = [...new Set(names.map((name) => asText(now[name])).filter(Boolean))].join("\n");
    if (!text || text === before) return [];
    return {
      label,
      text,
      before,
      check: names.flatMap((name) => check[name] ?? []),
      values: Object.fromEntries(known.map((name) => [name, texts[name]])),
    };
  });
}

type Step =
  | { name: "closed" }
  | { name: "asking"; problem?: string }
  | { name: "reviewing"; suggestions: Suggestion[]; leftOut: string[] }
  | { name: "filled"; count: number; undo: () => void };

/**
 * Asks the AI for the texts of this form. They are shown first, beside what is there now, and only what the owner
 * ticks goes into the form. Nothing is saved until the form is saved.
 */
export function WriteWithAi({ kind }: { kind: TextKind }) {
  const { getValues, setValue, formState } = useFormContext();
  const { isSubmitted } = formState;
  const [step, setStep] = useState<Step>({ name: "closed" });
  const [words, setWords] = useState("");
  const [error, setError] = useState<string>();
  const [isWriting, setIsWriting] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const isOpen = step.name === "asking" || step.name === "reviewing";

  const hasText = () => getValues(["shortDescription", "description", "answer"]).some((text) => text?.trim());

  /** The message is over once Save is pressed. */
  useEffect(() => {
    const form = toggle.current?.form;
    if (step.name !== "filled" || !form) return;
    const close = () => setStep({ name: "closed" });
    form.addEventListener("submit", close);
    return () => form.removeEventListener("submit", close);
  }, [step]);

  function fill(values: Values) {
    for (const [name, value] of Object.entries(values))
      setValue(name, value, { shouldDirty: true, shouldValidate: isSubmitted });
  }

  /** To the top of the screen, so what follows is in view on a phone. */
  function showStart() {
    toggle.current?.focus({ preventScroll: true });
    root.current?.scrollIntoView({ block: "start" });
  }

  async function write() {
    if (!words.trim() && !hasText()) return setError("Write a few words first.");
    setError(undefined);
    setStep({ name: "asking" });
    setIsWriting(true);
    const result = await writeText(kind, words, getValues()).catch(() => null);
    setIsWriting(false);
    if (!result?.ok) {
      const offline = "The AI could not be reached. Check your connection and try again.";
      return setStep({ name: "asking", problem: result?.message ?? offline });
    }
    const suggestions = suggestionsFrom(result.data, getValues());
    if (suggestions.length === 0)
      return setStep({ name: "asking", problem: "The AI had nothing new to add. Write a few more words." });
    setStep({ name: "reviewing", suggestions, leftOut: result.data.leftOut });
    showStart();
  }

  function use(chosen: Suggestion[]) {
    const values: Values = Object.assign({}, ...chosen.map((suggestion) => suggestion.values));
    // A new item's page address follows its name, as it does when the name is typed.
    if (values.name && getValues("slug") === "") values.slug = slugify(String(values.name));
    const before = Object.fromEntries(Object.keys(values).map((name) => [name, getValues(name)]));
    fill(values);
    setStep({
      name: "filled",
      count: chosen.length,
      undo: () => {
        fill(before);
        setStep({ name: "closed" });
        showStart();
      },
    });
    showStart();
  }

  return (
    <div ref={root} className="scroll-mt-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button
          ref={toggle}
          variant="outline"
          size="sm"
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setStep(isOpen ? { name: "closed" } : { name: "asking" })}
          className="border-line bg-white hover:border-blue"
        >
          <Sparkles aria-hidden className="size-4!" />
          Write with AI
        </Button>
        {!isOpen && step.name !== "filled" && (
          <p className="text-sm text-slate">Suggests texts from a few words. You choose what to use.</p>
        )}
      </div>
      <div
        id={id}
        hidden={!isOpen}
        className="mt-3 rounded-control border border-line bg-canvas p-3.5 md:p-4"
      >
        {step.name === "asking" && (
          <>
            <Field
              id={`${id}-words`}
              label={ASK[kind].label}
              hint={`English, Hindi or Gujarati. Example: ${ASK[kind].example}.${
                hasText() ? " Leave it empty to improve the text you have." : ""
              }`}
              error={error}
            >
              {(control) => (
                <Textarea
                  {...control}
                  autoFocus
                  rows={2}
                  maxLength={1000}
                  value={words}
                  onChange={(event) => setWords(event.target.value)}
                  className="min-h-20"
                />
              )}
            </Field>
            {/* Above the button: below it the save bar would hide the message on a phone. */}
            {step.problem && (
              <Alert variant="destructive" className="mt-3 py-2.5">
                {step.problem}
              </Alert>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button type="button" size="sm" isBusy={isWriting} onClick={write} className="px-4">
                {isWriting ? "Writing..." : "Write text"}
              </Button>
              <p className="min-w-0 flex-1 basis-60 text-sm text-slate">
                Google can read your words. Leave out names and phone numbers of customers.
              </p>
            </div>
          </>
        )}
        {step.name === "reviewing" && (
          <AiReview
            suggestions={step.suggestions}
            leftOut={step.leftOut}
            onUse={use}
            onAgain={() => setStep({ name: "asking" })}
            onDiscard={() => {
              setStep({ name: "closed" });
              showStart();
            }}
          />
        )}
      </div>
      {step.name === "filled" && (
        <Alert role="status" variant="success" className="mt-3 flex items-center gap-3 py-1 pr-1.5">
          <p className="min-w-0 grow py-1">
            {step.count === 1 ? "1 text was" : `${step.count} texts were`} filled in. Read it, then save.
          </p>
          <Button variant="ghost" size="sm" type="button" onClick={step.undo}>
            Undo
          </Button>
        </Alert>
      )}
    </div>
  );
}
