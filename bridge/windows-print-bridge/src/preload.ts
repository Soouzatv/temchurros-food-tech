import { contextBridge, ipcRenderer } from "electron";

import type { BridgeConfigDraft, BridgeSnapshot } from "./types";

contextBridge.exposeInMainWorld("temBridge", {
  getSnapshot: () => ipcRenderer.invoke("bridge:get-snapshot") as Promise<BridgeSnapshot>,
  refreshPrinters: () => ipcRenderer.invoke("bridge:refresh-printers"),
  saveConfig: (config: BridgeConfigDraft) => ipcRenderer.invoke("bridge:save-config", config),
  selectPrinter: (printerId: string) => ipcRenderer.invoke("bridge:select-printer", printerId),
  testConnection: () => ipcRenderer.invoke("bridge:test-connection"),
  testPrint: () => ipcRenderer.invoke("bridge:test-print"),
  setAutoStart: (enabled: boolean) => ipcRenderer.invoke("bridge:set-auto-start", enabled),
  setAutoPrint: (enabled: boolean) => ipcRenderer.invoke("bridge:set-auto-print", enabled),
  onState: (listener: (snapshot: BridgeSnapshot) => void) => {
    const subscription = (_event: Electron.IpcRendererEvent, snapshot: BridgeSnapshot) =>
      listener(snapshot);

    ipcRenderer.on("bridge:state", subscription);

    return () => {
      ipcRenderer.removeListener("bridge:state", subscription);
    };
  },
});
