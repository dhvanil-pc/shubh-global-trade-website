import { cn } from "@/lib/utils";

interface SwitchProps extends Omit<React.ComponentProps<"button">, "onClick" | "onChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function Switch({ checked, onCheckedChange, className, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      data-slot="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "group/switch relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-control bg-white transition-colors duration-150 after:absolute after:-inset-2 disabled:opacity-60 aria-checked:border-blue aria-checked:bg-blue",
        className,
      )}
      {...props}
    >
      <span className="block size-5 translate-x-1 rounded-full bg-control transition-transform duration-150 group-aria-checked/switch:translate-x-[1.4rem] group-aria-checked/switch:bg-white" />
    </button>
  );
}

export { Switch };
