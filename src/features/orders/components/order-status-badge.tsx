import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OrderStatusValue } from "@/features/orders/types";
import { getOrderStatusMeta } from "@/features/orders/utils";

interface OrderStatusBadgeProps {
  status: OrderStatusValue;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const current = getOrderStatusMeta(status);

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
        current.className,
        className,
      )}
    >
      {current.label}
    </Badge>
  );
}
