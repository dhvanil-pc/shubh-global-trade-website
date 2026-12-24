"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-control bg-white transition-colors duration-150 after:absolute after:-inset-2 disabled:opacity-60 data-[state=checked]:border-green data-[state=checked]:bg-green",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-5 translate-x-1 rounded-full bg-control transition-transform duration-150 data-[state=checked]:translate-x-[1.4rem] data-[state=checked]:bg-white" />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
