import * as React from "react";
import { cn } from "@/lib/utils";

export const controlClasses =
  "w-full min-w-0 rounded-control border border-input bg-white px-3 text-base text-ink transition-colors duration-150 placeholder:text-slate placeholder-shown:text-ellipsis hover:border-slate disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:bg-error-soft";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(controlClasses, "h-(--field-height,3rem)", className)}
      {...props}
    />
  );
}

export { Input };
