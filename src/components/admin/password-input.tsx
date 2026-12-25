"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

/** A password box with a button that shows what was typed. */
export function PasswordInput(props: Omit<React.ComponentProps<typeof Input>, "type" | "className">) {
  const [isShown, setIsShown] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={isShown ? "text" : "password"} className="pr-24" />
      <button
        type="button"
        onClick={() => setIsShown(!isShown)}
        className="absolute inset-y-0.5 right-0.5 rounded-control px-4 font-semibold text-blue hover:bg-mist"
      >
        {isShown ? "Hide" : "Show"}
        <span className="sr-only"> what I typed</span>
      </button>
    </div>
  );
}
