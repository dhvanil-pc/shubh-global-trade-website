"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

interface LinesFieldProps {
  id: string;
  label: string;
  /** An example of one line. */
  example: string;
  value: string[];
  error?: string;
  onChange: (lines: string[]) => void;
}

const toLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** A simple list edited as one line per item. */
export function LinesField({ id, label, example, value, error, onChange }: LinesFieldProps) {
  const [text, setText] = useState(value.join("\n"));
  const [seen, setSeen] = useState(value);
  // Lines filled in from outside (Write with AI, Undo) show in the box. What is being typed stays as typed.
  if (value !== seen) {
    setSeen(value);
    if (toLines(text).join("\n") !== value.join("\n")) setText(value.join("\n"));
  }
  return (
    <Field id={id} label={label} hint={`One per line. Example: ${example}`} error={error}>
      {(control) => (
        <Textarea
          {...control}
          rows={Math.max(4, value.length + 1)}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            onChange(toLines(event.target.value));
          }}
        />
      )}
    </Field>
  );
}
