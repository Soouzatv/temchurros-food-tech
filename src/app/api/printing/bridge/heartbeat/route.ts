import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminClient } from "@/lib/supabase/admin";
import { upsertPrintBridgeHeartbeat } from "@/services/print-bridge-monitor-service";
import {
  PrintBridgeRequestError,
  resolveBridgeStoreContext,
} from "@/services/print-bridge-service";

const heartbeatSchema = z.object({
  status: z
    .enum(["not_configured", "configured", "connected", "printing", "error"])
    .default("configured"),
  printerName: z.string().trim().max(200).nullish(),
  autoPrintEnabled: z.boolean().default(false),
  appVersion: z.string().trim().max(50).nullish(),
  machineName: z.string().trim().max(120).nullish(),
  lastError: z.string().trim().max(1000).nullish(),
  connectionMessage: z.string().trim().max(1000).nullish(),
});

export async function POST(request: Request) {
  let context;

  try {
    context = await resolveBridgeStoreContext(request);
  } catch (error) {
    if (error instanceof PrintBridgeRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json(
      { error: "Falha ao validar a bridge da loja." },
      { status: 500 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = heartbeatSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Payload de heartbeat invalido." },
      { status: 400 },
    );
  }

  const supabase = getAdminClient();

  if (!context.bridgeId) {
    return NextResponse.json(
      { error: "Bridge ID nao informado no heartbeat." },
      { status: 400 },
    );
  }

  await upsertPrintBridgeHeartbeat(supabase, {
    storeId: context.store.id,
    bridgeId: context.bridgeId,
    reportedStatus: parsed.data.status,
    printerName: parsed.data.printerName ?? null,
    autoPrintEnabled: parsed.data.autoPrintEnabled,
    appVersion: parsed.data.appVersion ?? null,
    machineName: parsed.data.machineName ?? null,
    lastError: parsed.data.lastError ?? null,
    connectionMessage: parsed.data.connectionMessage ?? null,
  });

  return NextResponse.json({
    ok: true,
    bridgeId: context.bridgeId,
    storeId: context.store.id,
    lastSeenAt: new Date().toISOString(),
  });
}
