export interface BridgeEnvDefaults {
  serverUrl: string;
  sharedToken: string;
  storeSlug: string;
  pollIntervalMs: number;
}

export interface BridgeRuntimeEnv {
  serverUrl: string;
  sharedToken: string;
  storeSlug: string;
  pollIntervalMs: number;
}

export interface BridgeStoredConfig {
  bridgeId: string;
  serverUrl: string;
  sharedToken: string;
  storeSlug: string;
  pollIntervalMs: number;
  selectedPrinterName: string | null;
  autoStartWithWindows: boolean;
  autoPrintEnabled: boolean;
}

export interface BridgeConfigDraft {
  serverUrl: string;
  sharedToken: string;
  storeSlug: string;
  pollIntervalMs: number | string;
  selectedPrinterName: string | null;
  autoStartWithWindows: boolean;
  autoPrintEnabled: boolean;
}

export interface BridgeConfigErrors {
  serverUrl?: string;
  sharedToken?: string;
  storeSlug?: string;
  pollIntervalMs?: string;
}

export interface BridgePrinter {
  id: string;
  name: string;
  isDefault: boolean;
  status: number;
}

export interface BridgeLogEntry {
  id: string;
  level: "info" | "success" | "error";
  message: string;
  at: string;
}

export interface BridgePrintJob {
  version: "v1";
  documentType: "main_order_ticket";
  orderId: string;
  orderCode: string;
  printUrl: string;
  completeUrl: string;
  failUrl: string;
  mode: "first_print" | "reprint";
  printStatus: "not_printed" | "printed" | "reprinted";
  printedAt: string | null;
  lastPrintedAt: string | null;
  reprintCount: number;
  generatedAt: string;
  printerProfileHint: "thermal_80mm_main";
}

export interface BridgeConnectionProbe {
  storeId: string;
  storeSlug: string;
  bridgeId: string | null;
  jobsAvailable: number;
}

export interface BridgeHeartbeatPayload {
  status: BridgeStatus;
  printerName: string | null;
  autoPrintEnabled: boolean;
  appVersion: string | null;
  machineName: string | null;
  lastError: string | null;
  connectionMessage: string | null;
}

export type BridgeStatus =
  | "not_configured"
  | "configured"
  | "connected"
  | "printing"
  | "error";

export interface BridgeSnapshot {
  status: BridgeStatus;
  serverUrl: string;
  sharedToken: string;
  storeSlug: string;
  bridgeId: string;
  pollIntervalMs: number;
  selectedPrinterName: string | null;
  autoStartWithWindows: boolean;
  autoPrintEnabled: boolean;
  printers: BridgePrinter[];
  logs: BridgeLogEntry[];
  currentOrderCode: string | null;
  lastSyncAt: string | null;
  lastError: string | null;
  connectionMessage: string | null;
  configPath: string;
  isConfigured: boolean;
  fieldErrors: BridgeConfigErrors;
}
