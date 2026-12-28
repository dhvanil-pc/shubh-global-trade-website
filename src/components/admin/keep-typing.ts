import type { FieldValues, Path, PathValue, UseFormReturn } from "react-hook-form";

/**
 * What was saved becomes the new starting point of a form, but words typed while it was being saved stay in their
 * boxes as unsaved changes. Call it just before sending, and call what it returns with the saved values.
 */
export function keepTyping<Input extends FieldValues, Output>(form: UseFormReturn<Input, unknown, Output>) {
  const sent = structuredClone(form.getValues());
  return (saved: Input) => {
    const now = structuredClone(form.getValues());
    form.reset(saved);
    for (const name of Object.keys(now) as Path<Input>[])
      if (JSON.stringify(now[name]) !== JSON.stringify(sent[name]))
        form.setValue(name, now[name] as PathValue<Input, Path<Input>>, { shouldDirty: true });
  };
}
