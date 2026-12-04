import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/guild/types";

const tones: Record<Tone, string> = {
  primary: "bg-primary/20 text-primary",
  ether: "bg-ether/15 text-ether",
  gold: "bg-gold/20 text-gold",
};

const sizes = {
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
};

export function Sigil({
  initials,
  tone,
  size = "md",
  className,
}: {
  initials: string;
  tone: Tone;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "sigil-hex inline-grid shrink-0 place-items-center font-display font-semibold leading-none",
        tones[tone],
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
