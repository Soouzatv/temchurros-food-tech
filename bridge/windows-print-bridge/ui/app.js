const elements = {
  status: document.getElementById("bridge-status"),
  configStatus: document.getElementById("config-status"),
  runtimeStatus: document.getElementById("runtime-status"),
  connectionMessage: document.getElementById("connection-message"),
  serverUrl: document.getElementById("server-url"),
  storeSlug: document.getElementById("store-slug"),
  bridgeId: document.getElementById("bridge-id"),
  configPath: document.getElementById("config-path"),
  lastSync: document.getElementById("last-sync"),
  currentOrder: document.getElementById("current-order"),
  printerSelect: document.getElementById("printer-select"),
  refreshPrinters: document.getElementById("refresh-printers"),
  testPrint: document.getElementById("test-print"),
  autoPrint: document.getElementById("auto-print"),
  autoStart: document.getElementById("auto-start"),
  logList: document.getElementById("log-list"),
  lastError: document.getElementById("last-error"),
  configForm: document.getElementById("config-form"),
  saveConfig: document.getElementById("save-config"),
  testConnection: document.getElementById("test-connection"),
  serverUrlInput: document.getElementById("server-url-input"),
  sharedTokenInput: document.getElementById("shared-token-input"),
  storeSlugInput: document.getElementById("store-slug-input"),
  pollIntervalInput: document.getElementById("poll-interval-input"),
  serverUrlError: document.getElementById("server-url-error"),
  sharedTokenError: document.getElementById("shared-token-error"),
  storeSlugError: document.getElementById("store-slug-error"),
  pollIntervalError: document.getElementById("poll-interval-error"),
};

let formHydrated = false;
let formDirty = false;

function formatTimestamp(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString("pt-BR");
}

function translateStatus(status, currentOrderCode) {
  if (status === "printing") {
    return `Imprimindo ${currentOrderCode ?? ""}`.trim();
  }

  if (status === "connected") {
    return "Conectado";
  }

  if (status === "configured") {
    return "Configurado";
  }

  if (status === "error") {
    return "Erro";
  }

  return "Nao configurado";
}

function renderFieldErrors(fieldErrors) {
  elements.serverUrlError.textContent = fieldErrors.serverUrl ?? "";
  elements.sharedTokenError.textContent = fieldErrors.sharedToken ?? "";
  elements.storeSlugError.textContent = fieldErrors.storeSlug ?? "";
  elements.pollIntervalError.textContent = fieldErrors.pollIntervalMs ?? "";
}

function syncForm(snapshot, force = false) {
  if (formHydrated && formDirty && !force) {
    return;
  }

  elements.serverUrlInput.value = snapshot.serverUrl ?? "";
  elements.sharedTokenInput.value = snapshot.sharedToken ?? "";
  elements.storeSlugInput.value = snapshot.storeSlug ?? "";
  elements.pollIntervalInput.value = String(snapshot.pollIntervalMs ?? 10000);
  elements.autoPrint.checked = Boolean(snapshot.autoPrintEnabled);
  elements.autoStart.checked = Boolean(snapshot.autoStartWithWindows);
  formHydrated = true;
  formDirty = false;
}

function render(snapshot) {
  const statusLabel = translateStatus(snapshot.status, snapshot.currentOrderCode);

  elements.status.textContent = statusLabel;
  elements.status.dataset.status = snapshot.status;
  elements.configStatus.textContent = snapshot.isConfigured ? "Configurado" : "Modo setup";
  elements.runtimeStatus.textContent = statusLabel;
  elements.runtimeStatus.dataset.status = snapshot.status;
  elements.connectionMessage.textContent =
    snapshot.connectionMessage ??
    (snapshot.isConfigured
      ? "Bridge configurado. Teste a conexao e a impressao."
      : "Preencha a configuracao inicial para continuar.");
  elements.serverUrl.textContent = snapshot.serverUrl || "-";
  elements.storeSlug.textContent = snapshot.storeSlug || "-";
  elements.bridgeId.textContent = snapshot.bridgeId;
  elements.configPath.textContent = snapshot.configPath;
  elements.lastSync.textContent = formatTimestamp(snapshot.lastSyncAt);
  elements.currentOrder.textContent = snapshot.currentOrderCode ?? "-";
  elements.lastError.textContent = snapshot.lastError ?? "Sem erros recentes.";

  renderFieldErrors(snapshot.fieldErrors ?? {});
  syncForm(snapshot);

  const currentValue = snapshot.selectedPrinterName ?? "";
  const printers = snapshot.printers.length > 0 ? snapshot.printers : [];

  elements.printerSelect.innerHTML = printers.length
    ? [
        `<option value="">Selecione uma impressora</option>`,
        ...printers.map((printer) => {
          const selected =
            printer.id === currentValue || printer.name === currentValue ? "selected" : "";
          const suffix = printer.isDefault ? " (padrao do Windows)" : "";
          return `<option value="${printer.id}" ${selected}>${printer.name}${suffix}</option>`;
        }),
      ].join("")
    : `<option value="">Nenhuma impressora encontrada</option>`;

  elements.testPrint.disabled = !currentValue;

  elements.logList.innerHTML = snapshot.logs.length
    ? snapshot.logs
        .map(
          (entry) => `
            <li class="${entry.level}">
              <strong>${entry.message}</strong>
              <small>${formatTimestamp(entry.at)}</small>
            </li>
          `,
        )
        .join("")
    : `<li><strong>Sem logs ainda.</strong><small>A bridge vai registrar configuracoes, conexoes, impressoes e falhas aqui.</small></li>`;
}

function getConfigDraft() {
  return {
    serverUrl: elements.serverUrlInput.value,
    sharedToken: elements.sharedTokenInput.value,
    storeSlug: elements.storeSlugInput.value,
    pollIntervalMs: elements.pollIntervalInput.value,
    selectedPrinterName: elements.printerSelect.value || null,
    autoPrintEnabled: elements.autoPrint.checked,
    autoStartWithWindows: elements.autoStart.checked,
  };
}

async function safeRun(task, options = {}) {
  try {
    const result = await task();

    if (result) {
      render(result);

      if (options.forceSyncForm) {
        syncForm(result, true);
      }
    }
  } catch (error) {
    elements.lastError.textContent =
      error instanceof Error ? error.message : "Falha inesperada na bridge.";
  }
}

function bindFormEvents() {
  elements.configForm.addEventListener("input", () => {
    formDirty = true;
  });

  elements.configForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await safeRun(() => window.temBridge.saveConfig(getConfigDraft()), {
      forceSyncForm: true,
    });
  });
}

async function boot() {
  const snapshot = await window.temBridge.getSnapshot();
  render(snapshot);
  syncForm(snapshot, true);

  window.temBridge.onState((nextSnapshot) => {
    render(nextSnapshot);
  });

  bindFormEvents();

  elements.refreshPrinters.addEventListener("click", async () => {
    await safeRun(() => window.temBridge.refreshPrinters());
  });

  elements.printerSelect.addEventListener("change", async (event) => {
    await safeRun(() => window.temBridge.selectPrinter(event.target.value));
  });

  elements.testConnection.addEventListener("click", async () => {
    await safeRun(() => window.temBridge.testConnection());
  });

  elements.testPrint.addEventListener("click", async () => {
    await safeRun(() => window.temBridge.testPrint());
  });

  elements.autoStart.addEventListener("change", async (event) => {
    await safeRun(() => window.temBridge.setAutoStart(event.target.checked));
  });

  elements.autoPrint.addEventListener("change", async (event) => {
    await safeRun(() => window.temBridge.setAutoPrint(event.target.checked));
  });
}

boot().catch((error) => {
  elements.lastError.textContent = error instanceof Error ? error.message : "Falha ao iniciar a bridge.";
});
