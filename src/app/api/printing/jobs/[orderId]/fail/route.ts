import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import { hasValidPrintBridgeToken, PRINT_BRIDGE_ID_HEADER } from "@/services/print-bridge-service";
import { recordOrderPrintFailure } from "@/services/print-service";

const failPrintSchema = z.object({
  printerName: z.string().trim().max(200).nullish(),
  printerId: z.string().trim().max(200).nullish(),
  message: z.string().trim().max(500).nullish(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<unknown> },
) {
  if (!hasValidPrintBridgeToken(request.headers)) {
    return NextResponse.json({ error: "Nao autorizado." }, { status: 401 });
  }

  const params = (await context.params) as { orderId: string };
  const { orderId } = params;
  const payload = failPrintSchema.parse(await request.json().catch(() => ({})));
  const supabase = getAdminClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id, store_id")
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Nao foi possivel localizar o pedido para registrar a falha." },
      { status: 500 },
    );
  }

  if (!order) {
    return NextResponse.json({ error: "Pedido nao encontrado." }, { status: 404 });
  }

  await recordOrderPrintFailure(supabase, {
    storeId: order.store_id,
    orderId,
    source: "bridge",
    printerName: payload.printerName ?? null,
    printerId: payload.printerId ?? null,
    bridgeId: request.headers.get(PRINT_BRIDGE_ID_HEADER)?.trim() || null,
    message: payload.message ?? "Falha ao imprimir na bridge local.",
    metadata:
      (payload.metadata as Database["public"]["Tables"]["order_print_logs"]["Row"]["metadata"]) ??
      {},
  });

  return NextResponse.json({ ok: true });
}
