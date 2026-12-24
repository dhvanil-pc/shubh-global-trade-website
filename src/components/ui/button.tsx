import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-control text-center text-base font-semibold sm:whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg.lucide]:stroke-[1.75]",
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
        default: "min-h-12 px-6 py-2",
        lg: "min-h-13 px-6 py-2.5",
        /* The closing band only. */
        xl: "min-h-14 px-7 py-3 text-lg",
        /* The first two buttons on the homepage. */
        hero: "min-h-15 px-8 py-3 text-lg",
        header: "min-h-11 px-4 py-2",
        sm: "min-h-11 px-3 py-1.5 text-[0.9375rem]",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
