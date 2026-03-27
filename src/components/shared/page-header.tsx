import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <section className={cn("surface-panel hero-panel overflow-hidden p-3.5 sm:p-4", className)}>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
        <div className="max-w-3xl space-y-2">
          {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
          <div className="space-y-1.5">
            <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-[1.45rem] xl:text-[1.6rem]">
              {title}
            </h1>
            <p className="max-w-2xl text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        {actions ? (
          <div className="w-full max-w-xl rounded-md border border-border/75 bg-background/70 p-2 shadow-[var(--shadow-soft)] xl:w-auto">
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
