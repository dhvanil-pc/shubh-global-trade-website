"use client";

import { PenLine } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { writeText } from "@/lib/admin/ai-actions";
import type { TextKind } from "@/types/ai";

const ASK: Record<TextKind, { label: string; example: string }> = {
  product: {
    label: "Tell us about the product in a few words",
    example: "RO plant for hotels, 500 LPH, steel frame",
  },
  service: {
    label: "Tell us about the service in a few words",
    example: "we clean softeners and change the resin",
  },
  question: {
    label: "Your answer in a few words",
    example: "yes, we test the water at your place first",
  },
};

type Outcome = { ok: false; message: string } | { ok: true; check: string[]; undo: () => void };

/**
 * Asks the AI for the texts of this form and fills them in. Nothing is saved until the owner saves the form.
 * The message stands right above the new texts and covers nothing, because they have to be read.
 */
export function WriteWithAi({ kind }: { kind: TextKind }) {
  const { getValues, setValue, formState } = useFormContext();
  const { isSubmitted } = formState;
  const [isOpen, setIsOpen] = useState(false);
  const [words, setWords] = useState("");
  const [error, setError] = useState<string>();
  const [isWriting, setIsWriting] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();

  const hasText = () => getValues(["shortDescription", "description", "answer"]).some((text) => text?.trim());

  /** "Check it, then save" is over once Save is pressed. */
  useEffect(() => {
    const form = toggle.current?.form;
    if (!outcome || !form) return;
    const close = () => setOutcome(null);
    form.addEventListener("submit", close);
    return () => form.removeEventListener("submit", close);
  }, [outcome]);

  function fill(texts: Record<string, string>) {
    for (const [name, text] of Object.entries(texts))
      setValue(name, text, { shouldDirty: true, shouldValidate: isSubmitted });
  }

  /** To the top of the screen, so the message and the new texts are both in view on a phone. */
  function backToButton() {
    toggle.current?.focus({ preventScroll: true });
    toggle.current?.scrollIntoView({ block: "start" });
  }

  async function write() {
    if (!words.trim() && !hasText()) return setError("Write a few words first.");
    setError(undefined);
    setOutcome(null);
    setIsWriting(true);
    const result = await writeText(kind, words, getValues()).catch(() => null);
    setIsWriting(false);
    if (!result?.ok) {
      const offline = "The AI could not be reached. Check your connection and try again.";
      return setOutcome({ ok: false, message: result?.message ?? offline });
    }
    const { texts, check } = result.data;
    const before = Object.fromEntries(Object.keys(texts).map((name) => [name, getValues(name)]));
    fill(texts);
    setIsOpen(false);
    backToButton();
    setOutcome({
      ok: true,
      check,
      undo: () => {
        fill(before);
        setOutcome(null);
        backToButton();
      },
    });
  }

  return (
    <div>
      <Button
        ref={toggle}
        variant="outline"
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen(!isOpen)}
        className="scroll-mt-4 max-sm:w-full"
      >
        <PenLine aria-hidden />
        Write with AI
      </Button>
      <div id={id} hidden={!isOpen} className="mt-3 rounded-card bg-mist p-4 md:p-5">
        {isOpen && (
          <>
            <Field
              id={`${id}-words`}
              label={ASK[kind].label}
              hint={`English, Hindi or Gujarati. For example: ${ASK[kind].example}.${
                hasText() ? " Leave it empty to improve the text you have." : ""
              }`}
              error={error}
            >
              {(control) => (
                <Textarea
                  {...control}
                  autoFocus
                  rows={3}
                  maxLength={1000}
                  value={words}
                  onChange={(event) => setWords(event.target.value)}
                  className="min-h-24"
                />
              )}
            </Field>
            {/* Above the button: below it the save bar would hide the message on a phone. */}
            {outcome && !outcome.ok && (
              <Alert variant="destructive" className="mt-3">
                {outcome.message}
              </Alert>
            )}
            <p className="mt-3 max-w-[60ch] text-sm text-slate">
              Google can read your words. Leave out names and phone numbers of customers.
            </p>
            <Button type="button" isBusy={isWriting} onClick={write} className="mt-4 max-sm:w-full">
              {isWriting ? "Writing..." : "Write text"}
            </Button>
          </>
        )}
      </div>
      {outcome?.ok && (
        <Alert
          role="status"
          variant={outcome.check.length > 0 ? "default" : "success"}
          className="mt-3 flex items-center gap-3 py-1.5 pr-2"
        >
          <div className="min-w-0 grow py-1.5">
            {outcome.check.length === 0 ? (
              <p>The text is filled in. Check it, then save.</p>
            ) : (
              <>
                <p>The text is filled in. The AI added this, so check that it is true:</p>
                <p className="font-semibold text-navy">{outcome.check.join(", ")}</p>
              </>
            )}
          </div>
          <Button variant="ghost" size="sm" type="button" onClick={outcome.undo} className="text-base">
            Undo
          </Button>
        </Alert>
      )}
    </div>
  );
}
