import { NextResponse } from "next/server";

import { getAdminClient } from "@/lib/supabase/admin";
import {
  PrintBridgeRequestError,
  resolvePrintingStoreContext,
} from "@/services/print-bridge-service";
import { listPendingPrintJobs } from "@/services/print-service";

export async function GET(request: Request) {
  let context;

  try {
    context = await resolvePrintingStoreContext(request);
  } catch (error) {
    if (error instanceof PrintBridgeRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      { error: "Falha ao validar o contexto da bridge de impressao." },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const requestedLimit = Number(searchParams.get("limit") ?? 20);
  const limit = Number.isFinite(requestedLimit)
    ? Math.max(1, Math.min(50, requestedLimit))
    : 20;

  const supabase = getAdminClient();
  const jobs = await listPendingPrintJobs(supabase, context.store.id, limit);

  return NextResponse.json({
    storeId: context.store.id,
    storeSlug: context.store.slug,
    jobs,
    bridge: {
      endpoint: "/api/printing/jobs",
      auth: "workspace_session_or_bridge_token",
      bridgeId: context.bridgeId,
      printerProfileHint: "thermal_80mm_main",
      note: "Bridge local futuro pode consumir esta fila e imprimir automaticamente pedidos ainda nao impressos.",
    },
  });
}
