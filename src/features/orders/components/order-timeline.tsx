import { formatDateTime } from "@/lib/utils";
import type { OrderStatusEvent, OrderStatusValue } from "@/features/orders/types";
import { OrderStatusBadge } from "@/features/orders/components/order-status-badge";

interface OrderTimelineProps {
  history: OrderStatusEvent[];
  currentStatus: OrderStatusValue;
}

export function OrderTimeline({ history, currentStatus }: OrderTimelineProps) {
  const entries = history;

  return (
    <div className="space-y-4">
      {entries.length === 0 ? (
        <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <OrderStatusBadge status={currentStatus} />
            <span className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Aguardando primeiro evento
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            O pedido ja possui status atual, mas ainda nao recebeu eventos adicionais no historico.
          </p>
        </div>
      ) : (
        entries.map((entry, index) => (
          <div key={entry.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className="mt-1 flex size-4 rounded-full border border-brand-yellow/35 bg-brand-yellow/25" />
              {index < entries.length - 1 ? (
                <span className="mt-2 h-full w-px bg-border" />
              ) : null}
            </div>
            <div className="mb-4 flex-1 rounded-lg border border-border/70 bg-background/55 px-4 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <OrderStatusBadge status={entry.status} />
                <span className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  {formatDateTime(entry.changedAt)}
                </span>
              </div>
              {entry.note ? (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{entry.note}</p>
              ) : null}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
