import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Sparkles,
  actionLabel,
  actionHref,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("surface-panel-subtle flex flex-col items-start gap-4 p-5", className)}>
      <span className="flex size-10 items-center justify-center rounded-lg border border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow">
        <Icon className="size-4" />
      </span>
      <div className="space-y-2">
        <h3 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {actionLabel && actionHref ? (
        <Button asChild>
          <Link href={actionHref}>
            {actionLabel}
            <ArrowUpRight />
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
