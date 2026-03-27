import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import QRCode from "qrcode";

import {
  buildOrderPrintBridgePayload,
  type OrderPrintMode,
} from "@/features/orders/print";
import type { OrderRecord } from "@/features/orders/types";
import { buildGoogleMapsAddressUrl } from "@/features/orders/utils";
import type { Database } from "@/lib/supabase/database.types";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type Json = Database["public"]["Tables"]["payments"]["Row"]["raw_payload"];
type PrintSource = "manual" | "bridge";

export async function buildQrCodeDataUrl(value: string, width = 176) {
  return QRCode.toDataURL(value, {
    type: "image/png",
    errorCorrectionLevel: "M",
    margin: 1,
    width,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });
}

export async function getOrderRouteQrCodeData(order: Pick<OrderRecord, "address">) {
  const routeUrl = buildGoogleMapsAddressUrl(order.address);

  if (!routeUrl) {
    return {
      routeUrl: null,
      qrCodeDataUrl: null,
    };
  }

  const qrCodeDataUrl = await buildQrCodeDataUrl(routeUrl);

  return {
    routeUrl,
    qrCodeDataUrl,
  };
}

export async function registerOrderPrintEvent(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    orderId: string;
    source?: PrintSource;
    printerName?: string | null;
    printerId?: string | null;
    bridgeId?: string | null;
    message?: string | null;
    metadata?: Json;
  },
): Promise<{
  mode: OrderPrintMode;
  order: Pick<OrderRow, "printed_at" | "last_printed_at" | "reprint_count">;
}> {
  const { data: currentOrder, error: currentOrderError } = await supabase
    .from("orders")
    .select("printed_at, last_printed_at, reprint_count")
    .eq("id", params.orderId)
    .eq("store_id", params.storeId)
    .maybeSingle();

  if (currentOrderError || !currentOrder) {
    throw new Error("Nao foi possivel registrar a impressao do pedido.");
  }

  const now = new Date().toISOString();
  const mode: OrderPrintMode = currentOrder.printed_at ? "reprint" : "first_print";

  const patch: Database["public"]["Tables"]["orders"]["Update"] = currentOrder.printed_at
    ? {
        last_printed_at: now,
        reprint_count: (currentOrder.reprint_count ?? 0) + 1,
      }
    : {
        printed_at: now,
        last_printed_at: now,
        reprint_count: 0,
      };

  const { data: updatedOrder, error: updatedOrderError } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", params.orderId)
    .eq("store_id", params.storeId)
    .select("printed_at, last_printed_at, reprint_count")
    .single();

  if (updatedOrderError || !updatedOrder) {
    throw new Error("Nao foi possivel atualizar os metadados de impressao.");
  }

  const { error: logError } = await supabase.from("order_print_logs").insert({
    store_id: params.storeId,
    order_id: params.orderId,
    source: params.source ?? "manual",
    status: "printed",
    printer_name: params.printerName ?? null,
    printer_id: params.printerId ?? null,
    bridge_id: params.bridgeId ?? null,
    message: params.message ?? null,
    metadata: params.metadata ?? {},
    printed_at: updatedOrder.last_printed_at ?? now,
  });

  if (logError) {
    console.error("Falha ao registrar log de impressao do pedido.", {
      orderId: params.orderId,
      storeId: params.storeId,
      logError,
    });
  }

  return {
    mode,
    order: updatedOrder,
  };
}

export async function recordOrderPrintFailure(
  supabase: SupabaseClient<Database>,
  params: {
    storeId: string;
    orderId: string;
    source?: PrintSource;
    printerName?: string | null;
    printerId?: string | null;
    bridgeId?: string | null;
    message?: string | null;
    metadata?: Json;
  },
) {
  const { error } = await supabase.from("order_print_logs").insert({
    store_id: params.storeId,
    order_id: params.orderId,
    source: params.source ?? "bridge",
    status: "failed",
    printer_name: params.printerName ?? null,
    printer_id: params.printerId ?? null,
    bridge_id: params.bridgeId ?? null,
    message: params.message ?? null,
    metadata: params.metadata ?? {},
    printed_at: null,
  });

  if (error) {
    throw new Error("Nao foi possivel registrar a falha de impressao.");
  }
}

export async function listPendingPrintJobs(
  supabase: SupabaseClient<Database>,
  storeId: string,
  limit = 20,
) {
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, code, printed_at, last_printed_at, reprint_count")
    .eq("store_id", storeId)
    .is("printed_at", null)
    .neq("status", "cancelled")
    .order("placed_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error("Nao foi possivel montar a fila de impressao pendente.");
  }

  return (orders ?? []).map((order) =>
    buildOrderPrintBridgePayload(
      {
        id: order.id,
        code: order.code,
        printedAt: order.printed_at,
        lastPrintedAt: order.last_printed_at,
        reprintCount: order.reprint_count,
      },
      "first_print",
    ),
  );
}
