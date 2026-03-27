import type { OrderRecord } from "@/features/orders/types";

export type OrderPrintStatus = "not_printed" | "printed" | "reprinted";
export type OrderPrintMode = "first_print" | "reprint";
export type PrintDiagnosticVariant = "minimal" | "qr" | "full";

export interface OrderPrintStatusMeta {
  value: OrderPrintStatus;
  label: string;
  className: string;
}

export interface OrderPrintBridgePayload {
  version: "v1";
  documentType: "main_order_ticket";
  orderId: string;
  orderCode: string;
  printUrl: string;
  completeUrl: string;
  failUrl: string;
  mode: OrderPrintMode;
  printStatus: OrderPrintStatus;
  printedAt: string | null;
  lastPrintedAt: string | null;
  reprintCount: number;
  generatedAt: string;
  printerProfileHint: "thermal_80mm_main";
}

export interface WindowsPrinterDescriptor {
  id: string;
  name: string;
  isDefault: boolean;
}

export interface WindowsPrintBridgeConfig {
  version: "v1";
  platform: "windows";
  printerId: string | null;
  printerName: string | null;
  paperWidthMm: 80;
  autoPrintEnabled: boolean;
  discoveryMode: "installed_printers";
}

export function getOrderPrintStatus(input: {
  printedAt: string | null;
  reprintCount: number;
}): OrderPrintStatus {
  if (!input.printedAt) {
    return "not_printed";
  }

  if (input.reprintCount > 0) {
    return "reprinted";
  }

  return "printed";
}

export function getOrderPrintStatusMeta(input: {
  printedAt: string | null;
  reprintCount: number;
}): OrderPrintStatusMeta {
  const status = getOrderPrintStatus(input);

  if (status === "not_printed") {
    return {
      value: status,
      label: "Nao impresso",
      className:
        "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow",
    };
  }

  if (status === "printed") {
    return {
      value: status,
      label: "Impresso",
      className:
        "border-brand-blue/30 bg-brand-blue/12 text-brand-blue dark:bg-brand-blue/25 dark:text-white",
    };
  }

  return {
    value: status,
    label: `Reimpresso ${input.reprintCount}x`,
    className:
      "border-brand-orange/35 bg-brand-orange/12 text-brand-orange dark:bg-brand-orange/18 dark:text-brand-orange",
  };
}

export function buildOrderPrintHref(
  orderId: string,
  options: {
    autoPrint?: boolean;
    reprint?: boolean;
    source?: "browser" | "bridge";
  } = {},
) {
  const params = new URLSearchParams();

  if (options.autoPrint) {
    params.set("autoprint", "1");
  }

  if (options.reprint) {
    params.set("reprint", "1");
  }

  if (options.source === "bridge") {
    params.set("source", "bridge");
  }

  const query = params.toString();
  return query ? `/admin/pedidos/${orderId}/imprimir?${query}` : `/admin/pedidos/${orderId}/imprimir`;
}

export function buildPrintDiagnosticHref(
  variant: PrintDiagnosticVariant,
  options: {
    autoPrint?: boolean;
  } = {},
) {
  const params = new URLSearchParams({
    variant,
  });

  if (options.autoPrint) {
    params.set("autoprint", "1");
  }

  return `/admin/impressao/diagnostico?${params.toString()}`;
}

export function buildOrderPrintCompletePath(orderId: string) {
  return `/api/printing/jobs/${orderId}/complete`;
}

export function buildOrderPrintFailPath(orderId: string) {
  return `/api/printing/jobs/${orderId}/fail`;
}

export function buildOrderPrintBridgePayload(
  order: Pick<OrderRecord, "id" | "code" | "printedAt" | "lastPrintedAt" | "reprintCount">,
  mode: OrderPrintMode,
): OrderPrintBridgePayload {
  const reprint = mode === "reprint";

  return {
    version: "v1",
    documentType: "main_order_ticket",
    orderId: order.id,
    orderCode: order.code,
    printUrl: buildOrderPrintHref(order.id, { reprint, source: "bridge" }),
    completeUrl: buildOrderPrintCompletePath(order.id),
    failUrl: buildOrderPrintFailPath(order.id),
    mode,
    printStatus: getOrderPrintStatus(order),
    printedAt: order.printedAt,
    lastPrintedAt: order.lastPrintedAt,
    reprintCount: order.reprintCount,
    generatedAt: new Date().toISOString(),
    printerProfileHint: "thermal_80mm_main",
  };
}
