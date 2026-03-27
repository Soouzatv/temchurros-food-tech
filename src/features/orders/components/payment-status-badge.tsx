import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PaymentStatusValue } from "@/features/orders/types";
import { getPaymentStatusMeta } from "@/features/orders/utils";

interface PaymentStatusBadgeProps {
  status: PaymentStatusValue;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  className,
}: PaymentStatusBadgeProps) {
  const current = getPaymentStatusMeta(status);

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
