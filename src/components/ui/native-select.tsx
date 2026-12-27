import * as React from "react";
import { ChevronDown } from "lucide-react";
import { controlClasses } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn(controlClasses, "h-(--field-height,3rem) appearance-none pr-10", className)}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-slate"
      />
    </div>
  );
}

export { NativeSelect };
