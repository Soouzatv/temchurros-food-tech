import { Badge } from "@/components/ui/badge";
import { getOrderPrintStatusMeta } from "@/features/orders/print";

interface OrderPrintStatusBadgeProps {
  printedAt: string | null;
  reprintCount: number;
}

export function OrderPrintStatusBadge({
  printedAt,
  reprintCount,
}: OrderPrintStatusBadgeProps) {
  const meta = getOrderPrintStatusMeta({
    printedAt,
    reprintCount,
  });

  return (
    <Badge variant="outline" className={meta.className}>
      {meta.label}
    </Badge>
  );
}
