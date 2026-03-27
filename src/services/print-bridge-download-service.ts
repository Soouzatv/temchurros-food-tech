import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";

import { formatFileSize } from "@/lib/utils";

interface PrintBridgeDownloadManifest {
  version: string;
  platform: string;
  publishedAt: string;
  artifact: {
    fileName: string;
    href: string;
    sizeBytes: number;
    sha256: string;
    contentType: string;
  };
  envExample: {
    fileName: string;
    href: string;
  };
  readme: {
    fileName: string;
    href: string;
  };
}

export interface PrintBridgeDownloadSnapshot {
  version: string;
  platform: string;
  publishedAt: string;
  artifact: {
    fileName: string;
    href: string;
    sizeBytes: number;
    sizeLabel: string;
    sha256: string;
    contentType: string;
  };
  envExample: {
    fileName: string;
    href: string;
  };
  readme: {
    fileName: string;
    href: string;
  };
}

export async function getPrintBridgeDownloadSnapshot(): Promise<PrintBridgeDownloadSnapshot | null> {
  const manifestPath = path.join(
    process.cwd(),
    "public",
    "downloads",
    "temchurros-print-bridge.json",
  );

  try {
    const raw = await fs.readFile(manifestPath, "utf8");
    const manifest = JSON.parse(raw) as PrintBridgeDownloadManifest;

    return {
      version: manifest.version,
      platform: manifest.platform,
      publishedAt: manifest.publishedAt,
      artifact: {
        ...manifest.artifact,
        sizeLabel: formatFileSize(manifest.artifact.sizeBytes),
      },
      envExample: manifest.envExample,
      readme: manifest.readme,
    };
  } catch {
    return null;
  }
}
