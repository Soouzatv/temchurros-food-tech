import Link from "next/link";
import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { buildOrderPrintHref } from "@/features/orders/print";

interface OrderPrintLinkProps {
  orderId: string;
  printedAt?: string | null;
  reprintCount?: number;
  compact?: boolean;
  autoPrint?: boolean;
  label?: string;
}

export function OrderPrintLink({
  orderId,
  printedAt = null,
  reprintCount = 0,
  compact = false,
  autoPrint = true,
  label,
}: OrderPrintLinkProps) {
  const alreadyPrinted = Boolean(printedAt);
  const href = buildOrderPrintHref(orderId, {
    autoPrint,
    reprint: alreadyPrinted,
  });
  const resolvedLabel =
    label ??
    (compact
      ? alreadyPrinted
        ? "Reimprimir"
        : "Imprimir"
      : alreadyPrinted || reprintCount > 0
        ? "Reimprimir pedido"
        : "Imprimir pedido");

  return (
    <Button variant="outline" size={compact ? "sm" : "default"} asChild>
      <Link href={href} target="_blank">
        <Printer className="size-4" />
        {resolvedLabel}
      </Link>
    </Button>
  );
}
