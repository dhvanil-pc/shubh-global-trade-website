import * as React from "react";
import { CircleAlert } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Marks the label with a star. Forms where everything is needed do without. */
  isRequired?: boolean;
  /** Something small at the end of the label, such as a letter count. */
  aside?: React.ReactNode;
  className?: string;
  children: (control: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
    "aria-required": true | undefined;
  }) => React.ReactNode;
}

/** Label, help text and error message wired to one control. */
function Field({ id, label, hint, error, isRequired, aside, className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div data-slot="field" className={cn("space-y-1.5", className)}>
      {isRequired || aside ? (
        <div className="flex items-baseline gap-1">
          <Label htmlFor={id}>{label}</Label>
          {isRequired && (
            <span aria-hidden className="font-medium text-error">
              *
            </span>
          )}
          {aside && <div className="ml-auto pl-3">{aside}</div>}
        </div>
      ) : (
        <Label htmlFor={id}>{label}</Label>
      )}
      {hint && (
        <p id={hintId} className="max-w-[75ch] text-sm text-pretty text-slate">
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
        "aria-required": isRequired || undefined,
      })}
      {error && (
        <p id={errorId} className="status-in flex items-start gap-1.5 text-sm font-medium text-error">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export { Field };
