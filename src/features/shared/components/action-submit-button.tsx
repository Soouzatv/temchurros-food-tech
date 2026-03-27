"use client";

import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ActionSubmitButtonProps {
  idleLabel: string;
  pendingLabel: string;
  className?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  disabled?: boolean;
}

export function ActionSubmitButton({
  idleLabel,
  pendingLabel,
  className,
  variant,
  disabled = false,
}: ActionSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      disabled={pending || disabled}
      className={cn("min-w-36", className)}
    >
      {pending ? <Loader2 className="animate-spin" /> : null}
      {pending ? pendingLabel : idleLabel}
    </Button>
  );
}
