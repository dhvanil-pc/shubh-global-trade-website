import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-control text-center text-(length:--button-text) font-semibold sm:whitespace-nowrap transition-[color,background-color,border-color,scale] duration-150 motion-safe:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg.lucide]:stroke-[1.75]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-navy active:bg-deep",
        outline: "border border-blue bg-white text-blue hover:bg-mist hover:text-deep",
        inverse: "bg-white text-navy hover:bg-sky",
        "outline-inverse":
          "border border-white/70 text-white hover:border-white hover:bg-white hover:text-navy",
        destructive: "bg-destructive text-white hover:bg-[color-mix(in_srgb,var(--error),black_15%)]",
        ghost: "text-blue hover:bg-mist hover:text-deep",
      },
      size: {
        default: "min-h-(--button-height) px-6 py-2 max-md:px-5",
        lg: "min-h-(--button-height-lg) px-6 py-2 max-md:px-5 md:py-2.5",
        /* The closing band only. */
        xl: "min-h-(--button-height-lg) px-5 py-2 text-(length:--button-text-lg) md:min-h-14 md:px-7 md:py-3",
        /* The first two buttons on the homepage. */
        hero: "min-h-(--button-height-hero) px-5 py-2 text-(length:--button-text-lg) md:px-8 md:py-3",
        header: "min-h-11 px-4 py-2",
        sm: "min-h-(--button-height-sm,2.75rem) px-3 py-1.5 text-[0.9375rem]",
        icon: "size-(--button-height-sm,2.75rem)",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

interface ButtonProps extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** Gives the look of a button to the one element inside, for example a link. */
  asChild?: boolean;
  /** Something is being saved or sent: shows the loader and cannot be pressed again. */
  isBusy?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  isBusy = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const look = cn(buttonVariants({ variant, size, className }));
  if (!asChild) {
    return (
      <button
        data-slot="button"
        className={look}
        disabled={disabled || isBusy}
        aria-busy={isBusy || undefined}
        {...props}
      >
        {isBusy && <LoaderCircle aria-hidden className="motion-safe:animate-spin" />}
        {children}
      </button>
    );
  }
  const child = React.Children.only(children) as React.ReactElement<{ className?: string }>;
  const childProps = { "data-slot": "button", ...props, className: cn(look, child.props.className) };
  return React.cloneElement(child, childProps);
}

export { Button, buttonVariants };
