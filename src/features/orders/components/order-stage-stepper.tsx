"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { quickUpdateOrderStatusAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import type {
  OrderStatusValue,
  PaymentMethodValue,
  PaymentStatusValue,
} from "@/features/orders/types";
import {
  getAvailableOrderStatusOptions,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  orderStatusOptions,
} from "@/features/orders/utils";
import { cn } from "@/lib/utils";

interface OrderStageStepperProps {
  orderId: string;
  currentStatus: OrderStatusValue;
  paymentMethod?: PaymentMethodValue | null;
  paymentStatus?: PaymentStatusValue | null;
}

export function OrderStageStepper({
  orderId,
  currentStatus,
  paymentMethod,
  paymentStatus,
}: OrderStageStepperProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingStatus, setPendingStatus] = useState<OrderStatusValue | null>(null);
  const availableOptions = getAvailableOrderStatusOptions(paymentMethod, paymentStatus);
  const blocksOperationalProgress =
    paymentMethod === "pix" && paymentStatus && paymentStatus !== "paid";

  function handleStageClick(nextStatus: OrderStatusValue) {
    if (nextStatus === currentStatus || isPending) {
      return;
    }

    const allowed = availableOptions.some((option) => option.value === nextStatus);

    if (!allowed) {
      const paymentLabel = paymentStatus
        ? getPaymentStatusMeta(paymentStatus).label.toLowerCase()
        : "pendente";
      toast.error(
        `Este pedido nao pode ir para ${getOrderStatusMeta(nextStatus).label.toLowerCase()} enquanto o Pix estiver ${paymentLabel}.`,
      );
      return;
    }

    setPendingStatus(nextStatus);

    startTransition(async () => {
      try {
        const result = await quickUpdateOrderStatusAction({
          orderId,
          status: nextStatus,
        });

        if (result.status === "success") {
          toast.success(result.message);
          router.refresh();
          return;
        }

        toast.error(result.message);
      } finally {
        setPendingStatus(null);
      }
    });
  }

  return (
    <div className="rounded-lg border border-border/70 bg-background/55 p-3.5">
      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Etapas do pedido
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Clique em uma etapa para mover rapidamente o pedido no fluxo operacional.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {orderStatusOptions.map((option) => {
            const isCurrent = currentStatus === option.value;
            const isAllowed = availableOptions.some((available) => available.value === option.value);
            const meta = getOrderStatusMeta(option.value);
            const isLoading = pendingStatus === option.value;

            return (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={isCurrent ? "default" : "outline"}
                onClick={() => handleStageClick(option.value)}
                disabled={!isCurrent && (!isAllowed || isPending)}
                className={cn(
                  "rounded-full",
                  !isCurrent && isAllowed && meta.className,
                  isCurrent && "bg-primary text-primary-foreground",
                )}
              >
                {isLoading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : isCurrent ? (
                  <CheckCircle2 className="size-3.5" />
                ) : null}
                {option.label}
              </Button>
            );
          })}
        </div>

        {blocksOperationalProgress && paymentStatus ? (
          <p className="text-sm leading-6 text-muted-foreground">
            O pedido esta com pagamento Pix em {getPaymentStatusMeta(paymentStatus).label.toLowerCase()}.
            Ele so pode avancar para preparo ou despacho depois da confirmacao automatica.
          </p>
        ) : null}
      </div>
    </div>
  );
}
