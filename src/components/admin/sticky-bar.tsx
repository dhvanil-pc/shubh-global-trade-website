import { cn } from "@/lib/utils";

/**
 * The white bar with Save at the bottom of the screen. Under a short form it is a card of its own; at the edge of
 * the screen it closes with it.
 */
export function StickyBar({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("save-bar sticky bottom-0 z-20 -mx-4 sm:-mx-5 md:mx-0", className)} {...props}>
      <div className="border-t border-line bg-white px-4 py-2.5 max-md:pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:px-5 md:rounded-card md:border">
        {children}
      </div>
    </div>
  );
}
