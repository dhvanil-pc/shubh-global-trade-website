import { cn } from "@/lib/utils";

interface SwitchProps extends Omit<React.ComponentProps<"button">, "onClick" | "onChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Small in the rows of a list. The area around it can be pressed too. */
  size?: "default" | "sm";
}

const SIZES = {
  default: { track: "h-7 w-12", knob: "size-5 translate-x-1 group-aria-checked/switch:translate-x-[1.4rem]" },
  sm: {
    track: "h-6 w-10.5",
    knob: "size-4 translate-x-[0.2rem] group-aria-checked/switch:translate-x-[1.3rem]",
  },
};

function Switch({ checked, onCheckedChange, size = "default", className, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      data-slot="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "group/switch relative inline-flex shrink-0 items-center rounded-full border border-control bg-white transition-colors duration-150 after:absolute after:-inset-2.5 disabled:opacity-60 aria-checked:border-blue aria-checked:bg-blue",
        SIZES[size].track,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "block rounded-full bg-control transition-transform duration-150 group-aria-checked/switch:bg-white",
          SIZES[size].knob,
        )}
      />
    </button>
  );
}

export { Switch };
