"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface EmailsFieldProps {
  value: string[];
  /** One message for each box, by its place in the list. */
  errors: (string | undefined)[];
  max: number;
  onChange: (addresses: string[]) => void;
}

/** Email addresses, one box each, added with a button. */
export function EmailsField({ value, errors, max, onChange }: EmailsFieldProps) {
  // A box that was just added takes the cursor. Boxes that were there when the page opened do not.
  const [hasAdded, setHasAdded] = useState(false);

  return (
    <div className="max-w-xl space-y-4">
      {value.map((address, index) => (
        <Field
          key={index}
          id={`inquiryEmails-${index}`}
          label={`Email address ${index + 1}`}
          error={errors[index]}
        >
          {(control) => (
            <div className="flex gap-2">
              <Input
                {...control}
                type="email"
                placeholder="Example: sales@example.com"
                autoFocus={hasAdded && index === value.length - 1}
                value={address}
                onChange={(event) => onChange(value.with(index, event.target.value))}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-error hover:text-error"
                aria-label={`Remove email address ${index + 1}`}
                onClick={() => {
                  setHasAdded(false);
                  onChange(value.toSpliced(index, 1));
                }}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          )}
        </Field>
      ))}
      {value.length < max ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setHasAdded(true);
            onChange([...value, ""]);
          }}
        >
          <Plus aria-hidden />
          Add email
        </Button>
      ) : (
        <p className="text-sm text-slate">You can add up to {max} email addresses.</p>
      )}
    </div>
  );
}
