import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

const BRIDGE_STALE_AFTER_MS = 75_000;
const BRIDGE_STATUS_VALUES = new Set([
  "not_configured",
  "configured",
  "connected",
  "printing",
  "error",
]);

export interface PrintBridgeHeartbeatInput {
  storeId: string;
  bridgeId: string;
  reportedStatus: string;
  printerName: string | null;
  autoPrintEnabled: boolean;
  appVersion: string | null;
  machineName: string | null;
  lastError: string | null;
  connectionMessage: string | null;
}

export interface StorePrintBridgeStatus {
  id: string;
  bridgeId: string;
  reportedStatus: string;
  printerName: string | null;
  autoPrintEnabled: boolean;
  appVersion: string | null;
  machineName: string | null;
  lastError: string | null;
  connectionMessage: string | null;
  lastSeenAt: string;
  isOnline: boolean;
  availabilityLabel: "online" | "offline";
  healthTone: "online" | "offline" | "printing" | "error";
}

function normalizeNullableText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function normalizeReportedStatus(value: string) {
  const normalized = value.trim();
  return BRIDGE_STATUS_VALUES.has(normalized) ? normalized : "error";
}

function deriveStatusMetadata(row: Database["public"]["Tables"]["print_bridges"]["Row"]) {
  const isOnline = Date.now() - new Date(row.last_seen_at).getTime() <= BRIDGE_STALE_AFTER_MS;

  if (!isOnline) {
    return {
      isOnline: false,
      availabilityLabel: "offline" as const,
      healthTone: "offline" as const,
    };
  }

  if (row.reported_status === "printing") {
    return {
      isOnline: true,
      availabilityLabel: "online" as const,
      healthTone: "printing" as const,
    };
  }

  if (row.reported_status === "error" || row.last_error) {
    return {
      isOnline: true,
      availabilityLabel: "online" as const,
      healthTone: "error" as const,
    };
  }

  return {
    isOnline: true,
    availabilityLabel: "online" as const,
    healthTone: "online" as const,
  };
}

function mapBridgeStatus(row: Database["public"]["Tables"]["print_bridges"]["Row"]): StorePrintBridgeStatus {
  const derived = deriveStatusMetadata(row);

  return {
    id: row.id,
    bridgeId: row.bridge_id,
    reportedStatus: row.reported_status,
    printerName: row.printer_name,
    autoPrintEnabled: row.auto_print_enabled,
    appVersion: row.app_version,
    machineName: row.machine_name,
    lastError: row.last_error,
    connectionMessage: row.connection_message,
    lastSeenAt: row.last_seen_at,
    ...derived,
  };
}

export async function upsertPrintBridgeHeartbeat(
  supabase: SupabaseClient<Database>,
  input: PrintBridgeHeartbeatInput,
) {
  const now = new Date().toISOString();

  const { error } = await supabase.from("print_bridges").upsert(
    {
      store_id: input.storeId,
      bridge_id: input.bridgeId.trim(),
      reported_status: normalizeReportedStatus(input.reportedStatus),
      printer_name: normalizeNullableText(input.printerName),
      auto_print_enabled: input.autoPrintEnabled,
      app_version: normalizeNullableText(input.appVersion),
      machine_name: normalizeNullableText(input.machineName),
      last_error: normalizeNullableText(input.lastError),
      connection_message: normalizeNullableText(input.connectionMessage),
      last_seen_at: now,
      updated_at: now,
    },
    {
      onConflict: "store_id,bridge_id",
    },
  );

  if (error) {
    throw error;
  }
}

export async function listStorePrintBridgeStatuses(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const { data, error } = await supabase
    .from("print_bridges")
    .select("*")
    .eq("store_id", storeId)
    .order("last_seen_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapBridgeStatus);
}
