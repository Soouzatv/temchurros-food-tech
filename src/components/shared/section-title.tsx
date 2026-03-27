import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl space-y-2.5", align === "center" && "mx-auto")}>
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <div className="space-y-1.5">
          <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground sm:text-[1.2rem]">
            {title}
          </h2>
          <p className="text-sm leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
