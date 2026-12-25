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

/** A simple list edited as one line per item. */
export function LinesField({ id, label, example, value, error, onChange }: LinesFieldProps) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <Field
      id={id}
      label={label}
      hint={`Write one on each line. Press Enter for the next line. For example: ${example}`}
      error={error}
    >
      {(control) => (
        <Textarea
          {...control}
          rows={Math.max(4, value.length + 1)}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            onChange(
              event.target.value
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean),
            );
          }}
        />
      )}
    </Field>
  );
}
