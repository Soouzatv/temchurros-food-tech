import { app, BrowserWindow, ipcMain } from "electron";
import os from "node:os";
import path from "node:path";

import {
  buildPrintRequestHeaders,
  fetchPrintJobs,
  notifyPrintFailure,
  notifyPrintSuccess,
  sendBridgeHeartbeat,
  testBridgeConnection,
} from "./bridge-client";
import { getConfigPath, readStoredConfig, writeStoredConfig } from "./config-store";
import {
  buildBridgeRuntimeEnv,
  getBridgeEnvDefaults,
  normalizePollInterval,
  normalizeServerUrl,
  normalizeSharedToken,
  normalizeStoreSlug,
  validateBridgeConfiguration,
} from "./env";
import { BridgeLogger } from "./logger";
import {
  listInstalledPrinters,
  printOrderDocument,
  printTestTicket,
} from "./printer-service";
import type {
  BridgeConfigDraft,
  BridgePrintJob,
  BridgePrinter,
  BridgeSnapshot,
  BridgeStatus,
  BridgeStoredConfig,
} from "./types";

const envDefaults = getBridgeEnvDefaults();
const logger = new BridgeLogger();

let mainWindow: BrowserWindow | null = null;
let config: BridgeStoredConfig;
let printers: BridgePrinter[] = [];
let currentOrderCode: string | null = null;
let lastSyncAt: string | null = null;
let lastError: string | null = null;
let connectionMessage: string | null = null;
let pollTimer: NodeJS.Timeout | null = null;
let heartbeatTimer: NodeJS.Timeout | null = null;
let pollInFlight = false;
let heartbeatInFlight = false;
const retryBackoffByOrder = new Map<string, number>();
const machineName = os.hostname()?.trim() || null;
const HEARTBEAT_INTERVAL_MS = 30_000;

function getConfigErrors() {
  return validateBridgeConfiguration(config);
}

function isConfigured() {
  return Object.keys(getConfigErrors()).length === 0;
}

function deriveStatus(): BridgeStatus {
  if (currentOrderCode) {
    return "printing";
  }

  if (!isConfigured()) {
    return "not_configured";
  }

  if (lastError) {
    return "error";
  }

  if (lastSyncAt) {
    return "connected";
  }

  return "configured";
}

function buildSnapshot(): BridgeSnapshot {
  return {
    status: deriveStatus(),
    serverUrl: config.serverUrl,
    sharedToken: config.sharedToken,
    storeSlug: config.storeSlug,
    bridgeId: config.bridgeId,
    pollIntervalMs: config.pollIntervalMs,
    selectedPrinterName: config.selectedPrinterName,
    autoStartWithWindows: config.autoStartWithWindows,
    autoPrintEnabled: config.autoPrintEnabled,
    printers,
    logs: logger.list(),
    currentOrderCode,
    lastSyncAt,
    lastError,
    connectionMessage,
    configPath: getConfigPath(),
    isConfigured: isConfigured(),
    fieldErrors: getConfigErrors(),
  };
}

function broadcastSnapshot() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  mainWindow.webContents.send("bridge:state", buildSnapshot());
}

function updateAutoStartSetting() {
  app.setLoginItemSettings({
    openAtLogin: config.autoStartWithWindows,
  });
}

function log(level: "info" | "success" | "error", message: string) {
  logger.push(level, message);
  broadcastSnapshot();
}

function mergeDraftIntoConfig(draft: Partial<BridgeConfigDraft>): BridgeStoredConfig {
  return {
    ...config,
    serverUrl:
      draft.serverUrl === undefined ? config.serverUrl : normalizeServerUrl(draft.serverUrl),
    sharedToken:
      draft.sharedToken === undefined ? config.sharedToken : normalizeSharedToken(draft.sharedToken),
    storeSlug:
      draft.storeSlug === undefined ? config.storeSlug : normalizeStoreSlug(draft.storeSlug),
    pollIntervalMs:
      draft.pollIntervalMs === undefined
        ? config.pollIntervalMs
        : normalizePollInterval(draft.pollIntervalMs, config.pollIntervalMs),
    selectedPrinterName:
      draft.selectedPrinterName === undefined
        ? config.selectedPrinterName
        : draft.selectedPrinterName || null,
    autoStartWithWindows:
      draft.autoStartWithWindows === undefined
        ? config.autoStartWithWindows
        : Boolean(draft.autoStartWithWindows),
    autoPrintEnabled:
      draft.autoPrintEnabled === undefined
        ? config.autoPrintEnabled
        : Boolean(draft.autoPrintEnabled),
  };
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function getSelectedPrinter() {
  if (!config.selectedPrinterName) {
    return null;
  }

  return (
    printers.find(
      (printer) =>
        printer.id === config.selectedPrinterName ||
        printer.name === config.selectedPrinterName,
    ) ?? null
  );
}

function getRuntimeEnv() {
  return buildBridgeRuntimeEnv(config);
}

function canSendHeartbeat() {
  return Boolean(getRuntimeEnv());
}

function persistConfig(
  nextConfig: BridgeStoredConfig,
  options?: {
    preserveConnectionState?: boolean;
  },
) {
  config = nextConfig;
  writeStoredConfig(config);
  updateAutoStartSetting();

  if (!options?.preserveConnectionState) {
    lastSyncAt = null;
    lastError = null;
    connectionMessage = isConfigured()
      ? "Configuracao salva. Rode o teste de conexao antes de ativar a operacao."
      : "Bridge em modo configuracao. Preencha os campos obrigatorios para continuar.";
  }

  syncPolling();
  syncHeartbeat();
  broadcastSnapshot();
}

async function refreshPrinters() {
  if (!mainWindow) {
    return [];
  }

  printers = await listInstalledPrinters(mainWindow.webContents);
  const selectedPrinterStillExists = config.selectedPrinterName
    ? printers.some(
        (printer) =>
          printer.id === config.selectedPrinterName ||
          printer.name === config.selectedPrinterName,
      )
    : false;

    if ((!config.selectedPrinterName || !selectedPrinterStillExists) && printers.length > 0) {
      const defaultPrinter = printers.find((printer) => printer.isDefault) ?? printers[0];
      persistConfig(
        {
          ...config,
          selectedPrinterName: defaultPrinter.id,
        },
        {
          preserveConnectionState: true,
        },
    );
  } else if (!selectedPrinterStillExists && printers.length === 0) {
    persistConfig(
      {
        ...config,
        selectedPrinterName: null,
      },
      {
        preserveConnectionState: true,
      },
    );
  } else {
    broadcastSnapshot();
  }

  return printers;
}

function canStartPolling() {
  return Boolean(getRuntimeEnv() && config.autoPrintEnabled && getSelectedPrinter());
}

async function sendHeartbeat() {
  const runtimeEnv = getRuntimeEnv();

  if (!runtimeEnv || heartbeatInFlight) {
    return;
  }

  heartbeatInFlight = true;

  try {
    const printer = getSelectedPrinter();
    await sendBridgeHeartbeat(runtimeEnv, config.bridgeId, {
      status: deriveStatus(),
      printerName: printer?.name ?? config.selectedPrinterName,
      autoPrintEnabled: config.autoPrintEnabled,
      appVersion: app.getVersion(),
      machineName,
      lastError,
      connectionMessage,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Falha ao reportar heartbeat da bridge.";

    if (message !== lastError) {
      log("error", `Heartbeat: ${message}`);
    }

    lastError = message;
    connectionMessage = "Nao foi possivel atualizar o status do bridge no backend.";
    broadcastSnapshot();
  } finally {
    heartbeatInFlight = false;
  }
}

async function handlePrintFailure(job: BridgePrintJob, error: unknown) {
  const runtimeEnv = getRuntimeEnv();
  const message = error instanceof Error ? error.message : "Falha inesperada na bridge local.";
  const printer = getSelectedPrinter();
  retryBackoffByOrder.set(job.orderId, Date.now() + 60_000);
  lastError = message;
  connectionMessage = "Falha ao imprimir. Revise a impressora e tente novamente.";

  if (!runtimeEnv) {
    log("error", message);
    void sendHeartbeat();
    return;
  }

  try {
    await notifyPrintFailure(runtimeEnv, config.bridgeId, job, {
      printerName: printer?.name ?? config.selectedPrinterName,
      printerId: printer?.id ?? config.selectedPrinterName,
      message,
      metadata: {
        orderCode: job.orderCode,
      },
    });
  } catch (notifyError) {
    const notifyMessage =
      notifyError instanceof Error ? notifyError.message : "Falha ao avisar o backend.";
    log("error", `${message} Backend: ${notifyMessage}`);
    return;
  }

  log("error", `Falha ao imprimir ${job.orderCode}: ${message}`);
  void sendHeartbeat();
}

async function printJob(job: BridgePrintJob) {
  const runtimeEnv = getRuntimeEnv();
  const printer = getSelectedPrinter();

  if (!runtimeEnv) {
    throw new Error("A bridge perdeu a configuracao de servidor durante a impressao.");
  }

  if (!printer) {
    throw new Error("Nenhuma impressora padrao foi selecionada no bridge.");
  }

  currentOrderCode = job.orderCode;
  connectionMessage = `Imprimindo ${job.orderCode} em ${printer.name}.`;
  log("info", `Preparando cupom ${job.orderCode} para ${printer.name}.`);
  broadcastSnapshot();

  try {
    await printOrderDocument({
      printerName: printer.id,
      url: `${runtimeEnv.serverUrl}${job.printUrl}`,
      extraHeaders: buildPrintRequestHeaders(runtimeEnv, config.bridgeId),
    });

    await notifyPrintSuccess(runtimeEnv, config.bridgeId, job, {
      printerName: printer.name,
      printerId: printer.id,
      metadata: {
        orderCode: job.orderCode,
        mode: job.mode,
      },
    });

    retryBackoffByOrder.delete(job.orderId);
    lastError = null;
    connectionMessage = `Pedido ${job.orderCode} enviado para ${printer.name}.`;
    log("success", `Pedido ${job.orderCode} enviado para ${printer.name}.`);
    void sendHeartbeat();
  } catch (error) {
    await handlePrintFailure(job, error);
  } finally {
    currentOrderCode = null;
    broadcastSnapshot();
  }
}

async function pollJobs() {
  const runtimeEnv = getRuntimeEnv();
  const printer = getSelectedPrinter();

  if (pollInFlight || !runtimeEnv || !config.autoPrintEnabled || !printer) {
    return;
  }

  pollInFlight = true;

  try {
    const previousError = lastError;
    const jobs = await fetchPrintJobs(runtimeEnv, config.bridgeId);
    lastSyncAt = new Date().toISOString();
    lastError = null;
    connectionMessage = `Conectado ao servidor. ${jobs.length} job(s) disponiveis nesta sync.`;
    broadcastSnapshot();

    if (previousError) {
      log("success", "Conexao com o servidor restabelecida.");
    }

    for (const job of jobs) {
      const backoffUntil = retryBackoffByOrder.get(job.orderId);

      if (backoffUntil && backoffUntil > Date.now()) {
        continue;
      }

      await printJob(job);
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Falha ao sincronizar jobs de impressao.";

    if (message !== lastError) {
      log("error", message);
    }

    lastError = message;
    connectionMessage = "Nao foi possivel sincronizar a operacao. Revise a conexao.";
  } finally {
    pollInFlight = false;
    broadcastSnapshot();
  }
}

function syncPolling() {
  stopPolling();

  if (!canStartPolling()) {
    return;
  }

  const runtimeEnv = getRuntimeEnv();

  if (!runtimeEnv) {
    return;
  }

  pollTimer = setInterval(() => {
    void pollJobs();
  }, runtimeEnv.pollIntervalMs);

  void pollJobs();
}

function syncHeartbeat() {
  stopHeartbeat();

  if (!canSendHeartbeat()) {
    return;
  }

  heartbeatTimer = setInterval(() => {
    void sendHeartbeat();
  }, HEARTBEAT_INTERVAL_MS);

  void sendHeartbeat();
}

function createWindow() {
  const preloadPath = path.join(__dirname, "preload.js");

  mainWindow = new BrowserWindow({
    width: 1120,
    height: 820,
    minWidth: 980,
    minHeight: 700,
    autoHideMenuBar: true,
    title: "TemChurros Print Bridge",
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      sandbox: false,
    },
  });

  void mainWindow.loadFile(path.join(__dirname, "../ui/index.html"));
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function registerIpcHandlers() {
  ipcMain.handle("bridge:get-snapshot", () => buildSnapshot());
  ipcMain.handle("bridge:refresh-printers", async () => {
    await refreshPrinters();
    return buildSnapshot();
  });
  ipcMain.handle("bridge:save-config", async (_event, draft: BridgeConfigDraft) => {
    const nextConfig = mergeDraftIntoConfig(draft);

    persistConfig(nextConfig);
    log(
      "info",
      isConfigured()
        ? "Configuracao local salva. Execute o teste de conexao."
        : "Configuracao salva parcialmente. Complete os campos obrigatorios.",
    );

    return buildSnapshot();
  });
  ipcMain.handle("bridge:select-printer", async (_event, printerName: string) => {
    persistConfig(
      {
        ...config,
        selectedPrinterName: printerName || null,
      },
      {
        preserveConnectionState: true,
      },
    );
    const printer =
      printers.find((item) => item.id === printerName || item.name === printerName) ?? null;
    log(
      "info",
      printer
        ? `Impressora padrao definida como ${printer.name}.`
        : "Selecione uma impressora para continuar.",
    );
    return buildSnapshot();
  });
  ipcMain.handle("bridge:test-connection", async () => {
    const runtimeEnv = getRuntimeEnv();

    if (!runtimeEnv) {
      const firstError =
        Object.values(getConfigErrors())[0] ||
        "Preencha a configuracao inicial antes de testar a conexao.";
      lastError = firstError;
      connectionMessage = "Bridge em modo configuracao.";
      broadcastSnapshot();
      throw new Error(firstError);
    }

    const probe = await testBridgeConnection(runtimeEnv, config.bridgeId);
    lastSyncAt = new Date().toISOString();
    lastError = null;
    connectionMessage = `Conexao validada com a loja ${probe.storeSlug}.`;
    log(
      "success",
      `Conexao validada com ${probe.storeSlug}. ${probe.jobsAvailable} job(s) visiveis agora.`,
    );
    syncPolling();
    void sendHeartbeat();
    return buildSnapshot();
  });
  ipcMain.handle("bridge:test-print", async () => {
    const printer = getSelectedPrinter();

    if (!printer) {
      throw new Error("Selecione uma impressora antes de testar.");
    }

    try {
      log("info", `Iniciando teste de impressao em ${printer.name}.`);
      await printTestTicket(printer.id);
      lastError = null;
      connectionMessage = `Teste enviado para ${printer.name}.`;
      log("success", `Teste de impressao enviado para ${printer.name}.`);
      void sendHeartbeat();
      return buildSnapshot();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "A bridge nao conseguiu imprimir o teste.";
      lastError = message;
      connectionMessage = "Falha no teste de impressao. Revise a impressora e tente novamente.";
      log("error", `Falha no teste de impressao em ${printer.name}: ${message}`);
      void sendHeartbeat();
      throw new Error(message);
    }
  });
  ipcMain.handle("bridge:set-auto-start", (_event, enabled: boolean) => {
    persistConfig(
      {
        ...config,
        autoStartWithWindows: enabled,
      },
      {
        preserveConnectionState: true,
      },
    );
    log(
      "info",
      enabled ? "Auto start com Windows ativado." : "Auto start com Windows desativado.",
    );
    return buildSnapshot();
  });
  ipcMain.handle("bridge:set-auto-print", (_event, enabled: boolean) => {
    persistConfig(
      {
        ...config,
        autoPrintEnabled: enabled,
      },
      {
        preserveConnectionState: true,
      },
    );

    if (enabled && !config.selectedPrinterName) {
      connectionMessage = "Auto print ligado, mas ainda falta selecionar uma impressora.";
    } else if (enabled && !isConfigured()) {
      connectionMessage = "Auto print ligado, aguardando configuracao valida do servidor.";
    } else if (enabled) {
      connectionMessage = "Auto print ativo. A bridge vai monitorar novos pedidos.";
    } else {
      connectionMessage = "Auto print pausado.";
    }

    log("info", enabled ? "Auto print ativado." : "Auto print pausado.");
    return buildSnapshot();
  });
}

app.whenReady().then(async () => {
  config = readStoredConfig(envDefaults);
  updateAutoStartSetting();
  createWindow();
  registerIpcHandlers();
  await refreshPrinters();

  connectionMessage = isConfigured()
    ? "Bridge configurado. Rode o teste de conexao ou ative o auto print."
    : "Bridge aberto em modo configuracao. Preencha a URL, token e loja para comecar.";

  log(
    "info",
    isConfigured()
      ? "Bridge local iniciado com configuracao carregada."
      : "Bridge local iniciado em modo configuracao.",
  );

  syncPolling();
  syncHeartbeat();
  broadcastSnapshot();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
