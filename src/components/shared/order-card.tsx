import { Clock3, MapPinned, ReceiptText, Store } from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { OrderPreview } from "@/types/domain";

interface OrderCardProps {
  order: OrderPreview;
  className?: string;
}

export function OrderCard({ order, className }: OrderCardProps) {
  return (
    <Card className={`surface-panel-subtle h-full ${className ?? ""}`}>
      <CardContent className="flex h-full flex-col gap-5 pt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <span className="rounded-full border border-border/60 bg-background/50 px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                {order.code}
              </span>
            </div>
            <div>
              <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                {order.customerName}
              </h3>
              <p className="text-sm text-muted-foreground">{order.id}</p>
            </div>
          </div>
          <span className="font-heading text-xl font-semibold text-foreground">
            {formatCurrency(order.total)}
          </span>
        </div>
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <ReceiptText className="size-4" />
            {order.items.join(" • ")}
          </div>
          <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <span className="inline-flex items-center gap-2">
              <Clock3 className="size-4" />
              {order.eta}
            </span>
            <span className="inline-flex items-center gap-2">
              <Store className="size-4" />
              {order.channel}
            </span>
            {order.address ? (
              <span className="inline-flex items-center gap-2 sm:col-span-2">
                <MapPinned className="size-4" />
                {order.address}
              </span>
            ) : null}
          </div>
        </div>
        {order.note ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-background/55 px-4 py-3 text-sm leading-6 text-muted-foreground">
            {order.note}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
