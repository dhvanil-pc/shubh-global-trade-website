import { zodResolver } from "@hookform/resolvers/zod";
import type { FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * Checks a form with rules that are loaded when they are first needed. The library behind them is large, and
 * opening a page should not wait for it. If it cannot be loaded the server still checks everything.
 */
export function rulesFrom<Input extends FieldValues, Output>(
  load: () => Promise<z.ZodType<Output, Input>>,
): Resolver<Input, unknown, Output> {
  return async (values, context, options) => {
    const schema = await load().catch(() => null);
    if (!schema) return { values: values as unknown as Output, errors: {} };
    return (zodResolver as (rules: unknown) => Resolver<Input, unknown, Output>)(schema)(
      values,
      context,
      options,
    );
  };
}
