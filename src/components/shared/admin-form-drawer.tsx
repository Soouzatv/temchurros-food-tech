"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface AdminFormDrawerProps {
  open: boolean;
  closeHref: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function AdminFormDrawer({
  open,
  closeHref,
  title,
  description,
  children,
  className,
  bodyClassName,
}: AdminFormDrawerProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(open);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(nextOpen) => {
        setIsOpen(nextOpen);

        if (!nextOpen) {
          router.replace(closeHref, { scroll: false });
        }
      }}
    >
      <SheetContent
        side="right"
        className={cn(
          "w-full border-l border-border/70 bg-background p-0 sm:max-w-2xl xl:max-w-[840px]",
          className,
        )}
      >
        <div className="flex h-full min-h-0 flex-col">
          <SheetHeader className="border-b border-border/70 px-5 py-4 pr-12 sm:px-6 sm:pr-14">
            <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
              Cadastro
            </p>
            <SheetTitle className="mt-1 text-xl font-semibold tracking-tight text-foreground">
              {title}
            </SheetTitle>
            <SheetDescription className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              {description}
            </SheetDescription>
          </SheetHeader>

          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6",
              bodyClassName,
            )}
          >
            {children}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
