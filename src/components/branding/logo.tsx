import Link from "next/link";

import { cn } from "@/lib/utils";

interface LogoProps {
  compact?: boolean;
  className?: string;
  href?: string;
  tone?: "default" | "light";
}

export function Logo({
  compact = false,
  className,
  href = "/",
  tone = "default",
}: LogoProps) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-3", className)}>
      <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-brand-ink text-white shadow-[var(--shadow-card)]">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-r from-brand-yellow via-brand-gold to-brand-orange" />
        <span className="relative z-10 font-heading text-sm font-semibold tracking-[0.35em]">
          TC
        </span>
      </span>
      {!compact ? (
        <span className="flex flex-col">
          <span
            className={cn(
              "font-heading text-base font-semibold tracking-[0.16em] uppercase",
              tone === "light" ? "text-white" : "text-foreground",
            )}
          >
            TemChurros
          </span>
          <span
            className={cn(
              "text-xs tracking-[0.22em] uppercase",
              tone === "light" ? "text-white/68" : "text-muted-foreground",
            )}
          >
            Food Tech
          </span>
        </span>
      ) : null}
    </Link>
  );
}
