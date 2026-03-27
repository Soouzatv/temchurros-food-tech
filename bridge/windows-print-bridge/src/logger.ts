import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { app } from "electron";

import type { BridgeLogEntry } from "./types";

export class BridgeLogger {
  private logs: BridgeLogEntry[] = [];

  private getLogPath() {
    return path.join(app.getPath("userData"), "bridge.log");
  }

  list() {
    return this.logs;
  }

  push(level: BridgeLogEntry["level"], message: string) {
    const entry: BridgeLogEntry = {
      id: randomUUID(),
      level,
      message,
      at: new Date().toISOString(),
    };

    this.logs = [entry, ...this.logs].slice(0, 80);
    fs.mkdirSync(path.dirname(this.getLogPath()), { recursive: true });
    fs.appendFileSync(
      this.getLogPath(),
      `[${entry.at}] [${level.toUpperCase()}] ${message}\n`,
      "utf8",
    );

    return entry;
  }
}
