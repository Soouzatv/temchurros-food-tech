"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateOrderStatusAction } from "@/actions/orders";
import { Textarea } from "@/components/ui/textarea";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import { initialActionState } from "@/features/shared/action-state";
import type {
  OrderStatusValue,
  PaymentMethodValue,
  PaymentStatusValue,
} from "@/features/orders/types";
import {
  getAvailableOrderStatusOptions,
  getPaymentStatusMeta,
} from "@/features/orders/utils";

const selectClassName =
  "flex h-11 w-full rounded-2xl border border-input bg-background/70 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface OrderStatusFormProps {
  orderId: string;
  currentStatus: OrderStatusValue;
  paymentMethod?: PaymentMethodValue | null;
  paymentStatus?: PaymentStatusValue | null;
}

export function OrderStatusForm({
  orderId,
  currentStatus,
  paymentMethod,
  paymentStatus,
}: OrderStatusFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(updateOrderStatusAction, initialActionState);
  const lastToastKey = useRef<string>("");
  const blocksOperationalProgress =
    paymentMethod === "pix" && paymentStatus && paymentStatus !== "paid";
  const availableOptions = getAvailableOrderStatusOptions(paymentMethod, paymentStatus);
  const paymentMeta = paymentStatus ? getPaymentStatusMeta(paymentStatus) : null;

  useEffect(() => {
    if (!state.message) {
      return;
    }

    const toastKey = `${state.status}:${state.message}`;

    if (lastToastKey.current === toastKey) {
      return;
    }

    lastToastKey.current = toastKey;

    if (state.status === "success") {
      toast.success(state.message);
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />

      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Atualizacao com observacao
        </p>
        <select
          name="status"
          defaultValue={String(state.values?.status ?? currentStatus)}
          className={selectClassName}
        >
          {availableOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {blocksOperationalProgress && paymentMeta ? (
          <p className="text-sm leading-6 text-muted-foreground">
            O pedido esta com pagamento Pix em {paymentMeta.label.toLowerCase()}. Ele so pode
            avancar para preparo ou despacho depois da confirmacao automatica.
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Observacao operacional
        </p>
        <Textarea
          name="note"
          defaultValue={String(state.values?.note ?? "")}
          className="min-h-24 rounded-2xl bg-background/70"
          placeholder="Ex.: Pagamento validado e fila liberada para cozinha."
        />
      </div>

      <ActionSubmitButton
        idleLabel="Salvar status"
        pendingLabel="Atualizando..."
        className="w-full"
      />
    </form>
  );
}
