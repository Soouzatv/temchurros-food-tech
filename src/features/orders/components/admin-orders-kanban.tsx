"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock3, GripVertical, MapPinned, ReceiptText, UserRound } from "lucide-react";
import { toast } from "sonner";

import { quickUpdateOrderStatusAction } from "@/actions/orders";
import { Card, CardContent } from "@/components/ui/card";
import { OrderPrintLink } from "@/features/orders/components/order-print-link";
import { OrderPrintStatusBadge } from "@/features/orders/components/order-print-status-badge";
import { PaymentStatusBadge } from "@/features/orders/components/payment-status-badge";
import type { OrderRecord } from "@/features/orders/types";
import {
  formatPhoneNumber,
  getAvailableOrderStatusOptions,
  getFulfillmentModeLabel,
  getOrderStatusMeta,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
  orderStatusOptions,
} from "@/features/orders/utils";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";

interface AdminOrdersKanbanProps {
  orders: OrderRecord[];
  selectedOrderId?: string;
  statusFilter?: string;
  paymentFilter?: string;
}

function buildDetailsHref(orderId: string, statusFilter?: string, paymentFilter?: string) {
  const params = new URLSearchParams();

  params.set("pedido", orderId);

  if (statusFilter) {
    params.set("status", statusFilter);
  }

  if (paymentFilter) {
    params.set("pagamento", paymentFilter);
  }

  return `/admin/pedidos?${params.toString()}`;
}

export function AdminOrdersKanban({
  orders,
  selectedOrderId,
  statusFilter,
  paymentFilter,
}: AdminOrdersKanbanProps) {
  const router = useRouter();
  const [boardOrders, setBoardOrders] = useState(orders);
  const [draggingOrderId, setDraggingOrderId] = useState<string | null>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [isUpdating, startTransition] = useTransition();

  useEffect(() => {
    setBoardOrders(orders);
  }, [orders]);

  const groupedOrders = useMemo(() => {
    return orderStatusOptions.map((statusOption) => ({
      ...statusOption,
      orders: boardOrders.filter((order) => order.status === statusOption.value),
    }));
  }, [boardOrders]);

  function handleSelect(orderId: string) {
    router.push(buildDetailsHref(orderId, statusFilter, paymentFilter), { scroll: false });
  }

  function handleMove(orderId: string, nextStatus: OrderRecord["status"]) {
    const targetOrder = boardOrders.find((order) => order.id === orderId);

    if (!targetOrder || targetOrder.status === nextStatus || isUpdating) {
      return;
    }

    const availableStatuses = getAvailableOrderStatusOptions(
      targetOrder.payment?.method,
      targetOrder.payment?.status,
    );
    const canMoveToTarget = availableStatuses.some((option) => option.value === nextStatus);

    if (!canMoveToTarget) {
      const paymentLabel = targetOrder.payment
        ? getPaymentStatusMeta(targetOrder.payment.status).label.toLowerCase()
        : "pendente";
      toast.error(
        `Este pedido nao pode ir para ${getOrderStatusMeta(nextStatus).label.toLowerCase()} enquanto o Pix estiver ${paymentLabel}.`,
      );
      return;
    }

    const previousOrders = boardOrders;
    setPendingOrderId(orderId);
    setBoardOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order,
      ),
    );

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

        setBoardOrders(previousOrders);
        toast.error(result.message);
      } finally {
        setPendingOrderId(null);
      }
    });
  }

  return (
    <div className="workspace-table-shell p-2.5">
      <div className="flex items-center justify-between gap-3 px-2.5 pb-2.5 pt-0.5">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Quadro operacional
          </p>
          <h2 className="mt-1.5 font-heading text-lg font-semibold tracking-tight text-foreground">
            Kanban dos pedidos
          </h2>
        </div>
        <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          {boardOrders.length} pedidos
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max gap-3 px-1">
          {groupedOrders.map((column) => {
            const meta = getOrderStatusMeta(column.value);
            const isDropTarget = hoveredStatus === column.value;

            return (
              <div
                key={column.value}
                className={cn(
                  "flex w-[288px] shrink-0 flex-col rounded-[24px] border border-border/70 bg-background/55 transition",
                  isDropTarget && "border-brand-blue/35 bg-brand-blue/8",
                )}
                onDragOver={(event) => {
                  event.preventDefault();
                  if (draggingOrderId) {
                    setHoveredStatus(column.value);
                  }
                }}
                onDragLeave={() => {
                  if (hoveredStatus === column.value) {
                    setHoveredStatus(null);
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const orderId = event.dataTransfer.getData("text/plain") || draggingOrderId;
                  setHoveredStatus(null);
                  setDraggingOrderId(null);

                  if (orderId) {
                    handleMove(orderId, column.value);
                  }
                }}
              >
                <div className="border-b border-border/60 px-4 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Etapa
                      </p>
                      <div
                        className={cn(
                          "inline-flex rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase",
                          meta.className,
                        )}
                      >
                        {column.label}
                      </div>
                    </div>
                    <span className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-semibold text-muted-foreground">
                      {column.orders.length}
                    </span>
                  </div>
                </div>

                <div className="flex min-h-[240px] flex-1 flex-col gap-2.5 p-3">
                  {column.orders.length === 0 ? (
                    <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/15 px-4 text-center text-sm leading-6 text-muted-foreground">
                      {isDropTarget
                        ? "Solte o pedido aqui para atualizar a etapa."
                        : "Nenhum pedido nesta etapa agora."}
                    </div>
                  ) : (
                    column.orders.map((order) => {
                      const isSelected = selectedOrderId === order.id;
                      const isDragging = draggingOrderId === order.id;
                      const isPending = pendingOrderId === order.id;

                      return (
                        <Card
                          key={order.id}
                          draggable={!isPending}
                          onDragStart={(event) => {
                            event.dataTransfer.setData("text/plain", order.id);
                            setDraggingOrderId(order.id);
                          }}
                          onDragEnd={() => {
                            setDraggingOrderId(null);
                            setHoveredStatus(null);
                          }}
                          onClick={() => handleSelect(order.id)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              handleSelect(order.id);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          className={cn(
                            "cursor-pointer border-border/70 bg-slate-50/72 shadow-none transition duration-200 outline-none dark:bg-white/3",
                            isSelected
                              ? "border-indigo-200 bg-indigo-50/80 shadow-[0_14px_34px_rgba(79,70,229,0.12)] dark:border-indigo-400/20 dark:bg-indigo-400/10"
                              : "hover:border-slate-300 hover:bg-white dark:hover:border-white/12 dark:hover:bg-white/6",
                            isDragging && "opacity-65",
                            isPending && "animate-pulse",
                          )}
                        >
                          <CardContent className="px-4 pb-4 pt-4">
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    {order.payment ? (
                                      <PaymentStatusBadge status={order.payment.status} />
                                    ) : null}
                                    <OrderPrintStatusBadge
                                      printedAt={order.printedAt}
                                      reprintCount={order.reprintCount}
                                    />
                                  </div>
                                  <div>
                                    <h3 className="font-heading text-sm font-semibold tracking-tight text-foreground">
                                      {order.customer?.fullName ?? "Cliente TemChurros"}
                                    </h3>
                                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                                      {order.code}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2">
                                  <div className="text-right">
                                    <p className="font-heading text-base font-semibold tracking-tight text-foreground">
                                      {formatCurrency(order.totalAmount)}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {getFulfillmentModeLabel(order.fulfillmentMode)}
                                    </p>
                                  </div>
                                  <span className="rounded-full border border-border/70 bg-background/70 p-1.5 text-muted-foreground">
                                    <GripVertical className="size-3.5" />
                                  </span>
                                </div>
                              </div>

                              <div className="space-y-2 text-xs leading-5 text-muted-foreground">
                                <div className="inline-flex items-center gap-2">
                                  <Clock3 className="size-3.5" />
                                  {formatDateTime(order.placedAt)}
                                </div>
                                <div className="inline-flex items-center gap-2">
                                  <ReceiptText className="size-3.5" />
                                  {order.payment
                                    ? `${getPaymentMethodLabel(order.payment.method)} - ${getPaymentStatusMeta(order.payment.status).label}`
                                    : "Sem pagamento registrado"}
                                </div>
                                <div className="inline-flex items-center gap-2">
                                  <UserRound className="size-3.5" />
                                  {formatPhoneNumber(order.customer?.phone)}
                                </div>
                                <div className="inline-flex items-center gap-2">
                                  <MapPinned className="size-3.5" />
                                  <span className="line-clamp-2">
                                    {order.address?.summary ?? "Retirada na loja"}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 pt-1">
                                <OrderPrintLink
                                  orderId={order.id}
                                  printedAt={order.printedAt}
                                  reprintCount={order.reprintCount}
                                  compact
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
