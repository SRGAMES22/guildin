import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold min-h-11 transition-opacity duration-200 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      tone: {
        primary: "bg-primary text-bg hover:opacity-90",
        gold: "bg-gold text-bg hover:opacity-90",
        ghost: "border border-border bg-bg text-fg hover:border-ether",
        quiet: "bg-transparent text-muted hover:text-fg",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: { tone: "primary", block: false },
  },
);

export function Button({
  className,
  tone,
  block,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>) {
  return <button type={type} className={cn(buttonStyles({ tone, block }), className)} {...props} />;
}

export const fieldClass =
  "w-full min-h-11 min-w-0 rounded-lg border border-border bg-bg px-3 text-base text-fg outline-none placeholder:text-muted focus-visible:border-ether";
