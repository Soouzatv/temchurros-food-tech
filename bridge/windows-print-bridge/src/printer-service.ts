import { spawn } from "node:child_process";

import { BrowserWindow, type WebContents } from "electron";

import type { BridgePrinter } from "./types";

const THERMAL_PAPER_WIDTH_MM = 80;
const THERMAL_PAPER_WIDTH_MICRONS = THERMAL_PAPER_WIDTH_MM * 1000;
const THERMAL_PRINT_MIN_HEIGHT_MICRONS = 70000;
const THERMAL_PRINT_MAX_HEIGHT_MICRONS = 2000000;
const THERMAL_PRINT_DPI = 203;
const MICRONS_PER_CSS_PIXEL = 25400 / 96;
const DIAGNOSTIC_QR_DATA_URL =
  "data:image/png;base64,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";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function listInstalledPrinters(webContents: WebContents): Promise<BridgePrinter[]> {
  const printers = await webContents.getPrintersAsync();

  return printers.map((printer) => ({
    id: printer.name,
    name: printer.displayName || printer.name,
    isDefault: printer.isDefault,
    status: printer.status,
  }));
}

async function printBrowserWindow(
  window: BrowserWindow,
  printerName: string,
  request: {
    url: string;
    extraHeaders?: string;
  },
) {
  window.webContents.setZoomFactor(1);
  await window.loadURL(request.url, {
    extraHeaders: request.extraHeaders,
  });
  const printableMetrics = await waitForPrintableDocument(window.webContents);
  await delay(240);

  const contentHeightMicrons = Math.ceil(
    (printableMetrics.contentHeightPx + 24) * MICRONS_PER_CSS_PIXEL,
  );
  const pageHeightMicrons = Math.max(
    THERMAL_PRINT_MIN_HEIGHT_MICRONS,
    Math.min(THERMAL_PRINT_MAX_HEIGHT_MICRONS, contentHeightMicrons),
  );

  await new Promise<void>((resolve, reject) => {
    window.webContents.print(
      {
        silent: true,
        printBackground: false,
        deviceName: printerName,
        scaleFactor: 100,
        dpi: {
          horizontal: THERMAL_PRINT_DPI,
          vertical: THERMAL_PRINT_DPI,
        },
        pageSize: {
          width: THERMAL_PAPER_WIDTH_MICRONS,
          height: pageHeightMicrons,
        },
        margins: {
          marginType: "none",
        },
      },
      (success, failureReason) => {
        if (!success) {
          reject(new Error(failureReason || "Falha ao enviar o documento para a impressora."));
          return;
        }

        resolve();
      },
    );
  });
}

async function waitForPrintableDocument(webContents: WebContents): Promise<{
  readyState: string;
  images: number;
  contentHeightPx: number;
}> {
  return webContents.executeJavaScript(
    `
      (async () => {
        const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

        if (document.readyState !== "complete") {
          await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
        }

        if (document.fonts && document.fonts.ready) {
          try {
            await document.fonts.ready;
          } catch {}
        }

        const images = Array.from(document.images || []);

        await Promise.all(images.map(async (image) => {
          if (image.complete && image.naturalWidth > 0) {
            return;
          }

          if (typeof image.decode === "function") {
            try {
              await image.decode();
              return;
            } catch {}
          }

          await new Promise((resolve) => {
            const finish = () => resolve(undefined);
            image.addEventListener("load", finish, { once: true });
            image.addEventListener("error", finish, { once: true });
            window.setTimeout(finish, 1600);
          });
        }));

        await sleep(180);
        return {
          readyState: document.readyState,
          images: images.length,
          contentHeightPx: Math.max(
            document.documentElement?.scrollHeight || 0,
            document.body?.scrollHeight || 0,
          ),
        };
      })();
    `,
    true,
  );
}

function createHiddenPrintWindow() {
  return new BrowserWindow({
    show: false,
    width: 420,
    height: 820,
    autoHideMenuBar: true,
    backgroundColor: "#ffffff",
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      javascript: true,
    },
  });
}

function encodePowerShellCommand(script: string) {
  return Buffer.from(script, "utf16le").toString("base64");
}

function normalizeTicketText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "");
}

function padRight(value: string, width: number) {
  return normalizeTicketText(value).slice(0, width).padEnd(width, " ");
}

function padLeft(value: string, width: number) {
  return normalizeTicketText(value).slice(0, width).padStart(width, " ");
}

function centerText(value: string, width: number) {
  const normalized = normalizeTicketText(value).slice(0, width);
  const totalPadding = Math.max(width - normalized.length, 0);
  const left = Math.floor(totalPadding / 2);
  const right = totalPadding - left;

  return `${" ".repeat(left)}${normalized}${" ".repeat(right)}`;
}

function splitLongLine(value: string, width: number) {
  const words = normalizeTicketText(value).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word;
      continue;
    }

    const candidate = `${current} ${word}`;

    if (candidate.length <= width) {
      current = candidate;
      continue;
    }

    lines.push(current);
    current = word;
  }

  if (current) {
    lines.push(current);
  }

  return lines.length > 0 ? lines : [""];
}

function pairLine(label: string, value: string, width = 32) {
  const normalizedLabel = normalizeTicketText(label).toUpperCase();
  const normalizedValue = normalizeTicketText(value);
  const minGap = 2;
  const availableValue = Math.max(width - normalizedLabel.length - minGap, 6);
  const clippedValue = normalizedValue.slice(0, availableValue);
  const gap = Math.max(width - normalizedLabel.length - clippedValue.length, minGap);
  return `${normalizedLabel}${" ".repeat(gap)}${clippedValue}`;
}

function divider(width = 32) {
  return "-".repeat(width);
}

function printWindowsTextTicket(printerName: string) {
  const width = 42;
  const timestamp = new Date().toLocaleString("pt-BR");
  const ticketLines = [
    centerText("TEMCHURROS FOOD TECH", width),
    divider(width),
    pairLine("Pedido operacional", "Entrega", width),
    divider(width),
    centerText("TC-TESTE", width),
    centerText(timestamp, width),
    centerText("Cupom de diagnostico 80 mm", width),
    divider(width),
    "CLIENTE",
    pairLine("Nome", "Cliente Teste", width),
    pairLine("Fone", "(11) 99999-0000", width),
    divider(width),
    "ATENDIMENTO",
    pairLine("Tipo", "Entrega", width),
    pairLine("Recebe", "Cliente Teste", width),
    ...splitLongLine("Rua Exemplo, 123", width).map((line) => padRight(line, width)),
    ...splitLongLine("Centro", width).map((line) => padRight(line, width)),
    ...splitLongLine("Sao Paulo - SP", width).map((line) => padRight(line, width)),
    padRight("CEP 01000-000", width),
    pairLine("Ref.", "Apartamento", width),
    divider(width),
    "ITENS DO PEDIDO",
    padRight("1x Churros Classico", width),
    pairLine("Unitario R$ 1,00", "R$ 1,00", width),
    padRight("1x Cafe Gelado", width),
    pairLine("Unitario R$ 1,00", "R$ 1,00", width),
    divider(width),
    "PAGAMENTO E TOTAIS",
    pairLine("Pagamento", "Pix - Pago", width),
    pairLine("Subtotal", "R$ 2,00", width),
    pairLine("Desconto", "R$ 0,00", width),
    pairLine("Entrega", "R$ 0,00", width),
    divider(width),
    pairLine("TOTAL", "R$ 2,00", width),
    divider(width),
    "OBSERVACOES",
    ...splitLongLine("Teste da bridge local com layout de pedido operacional.", width)
      .map((line) => padRight(line, width)),
    divider(width),
    centerText("IMPRESSORA", width),
    centerText(printerName, width),
    "",
    "",
  ];

  const ticketContent = `${ticketLines.join("\r\n")}\r\n\r\n\r\n`;

  const script = `
$ErrorActionPreference = 'Stop'
$printerName = ${JSON.stringify(printerName)}
$ticket = @'
${ticketContent}
'@
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

public static class RawPrinterBridge {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public class DOCINFO {
    [MarshalAs(UnmanagedType.LPWStr)]
    public string pDocName;
    [MarshalAs(UnmanagedType.LPWStr)]
    public string pOutputFile;
    [MarshalAs(UnmanagedType.LPWStr)]
    public string pDataType;
  }

  [DllImport("winspool.drv", EntryPoint = "OpenPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool OpenPrinter(string pPrinterName, out IntPtr phPrinter, IntPtr pDefault);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool ClosePrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool StartDocPrinter(IntPtr hPrinter, int level, [In] DOCINFO di);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool EndDocPrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool StartPagePrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool EndPagePrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool WritePrinter(IntPtr hPrinter, byte[] data, int count, out int written);
}
"@

  $bytes = [System.Text.Encoding]::ASCII.GetBytes($ticket)

$docInfo = New-Object RawPrinterBridge+DOCINFO
$docInfo.pDocName = 'TemChurros Diagnostico'
$docInfo.pDataType = 'RAW'

$printerHandle = [IntPtr]::Zero
$written = 0

if (-not [RawPrinterBridge]::OpenPrinter($printerName, [ref]$printerHandle, [IntPtr]::Zero)) {
  throw "Impressora invalida ou indisponivel: $printerName"
}

try {
  if (-not [RawPrinterBridge]::StartDocPrinter($printerHandle, 1, $docInfo)) {
    throw "Nao foi possivel iniciar o documento no spooler do Windows."
  }

  try {
    if (-not [RawPrinterBridge]::StartPagePrinter($printerHandle)) {
      throw "Nao foi possivel iniciar a pagina na impressora."
    }

    try {
      if (-not [RawPrinterBridge]::WritePrinter($printerHandle, $bytes, $bytes.Length, [ref]$written)) {
        throw "O Windows recusou os dados de impressao."
      }
    } finally {
      [RawPrinterBridge]::EndPagePrinter($printerHandle) | Out-Null
    }
  } finally {
    [RawPrinterBridge]::EndDocPrinter($printerHandle) | Out-Null
  }
} finally {
  [RawPrinterBridge]::ClosePrinter($printerHandle) | Out-Null
}
`;

  return new Promise<void>((resolve, reject) => {
    const child = spawn(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-EncodedCommand", encodePowerShellCommand(script)],
      {
        windowsHide: true,
      },
    );

    let stderr = "";

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      reject(error);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(
        new Error(
          stderr.trim() ||
            "O Windows nao conseguiu enviar o teste para a impressora selecionada.",
        ),
      );
    });
  });
}

export async function printOrderDocument(params: {
  printerName: string;
  url: string;
  extraHeaders: string;
}) {
  const printWindow = createHiddenPrintWindow();

  try {
    await printBrowserWindow(printWindow, params.printerName, {
      url: params.url,
      extraHeaders: params.extraHeaders,
    });
  } finally {
    printWindow.destroy();
  }
}

export async function printTestTicket(printerName: string) {
  const printWindow = createHiddenPrintWindow();
  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }

          html, body {
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #000000;
            font-family: "Courier New", Consolas, monospace;
          }

          body {
            width: 80mm;
          }

          .ticket {
            width: 80mm;
            box-sizing: border-box;
            padding: 4mm 3mm 5mm;
            font-size: 11px;
            line-height: 1.28;
          }

          .center {
            text-align: center;
          }

          .border {
            border-bottom: 1px dashed #000;
            padding-bottom: 3mm;
            margin-bottom: 3mm;
          }

          .tiny {
            font-size: 9px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            font-weight: 700;
          }

          .code {
            font-size: 28px;
            font-weight: 700;
            margin: 2.5mm 0 1.5mm;
            letter-spacing: 0.08em;
          }

          .row {
            display: flex;
            justify-content: space-between;
            gap: 0.75rem;
            margin-top: 1.25mm;
          }

          .label {
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.12em;
          }

          .value {
            text-align: right;
            flex: 1 1 auto;
          }

          .section-title {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.16em;
            margin: 0 0 2mm;
          }

          .box {
            border: 1px dashed #000;
            padding: 2mm;
            margin-top: 2mm;
          }

          .item {
            margin-bottom: 2mm;
          }

          .item strong {
            display: block;
            font-size: 11px;
            margin-bottom: 0.8mm;
          }

          .qr {
            display: flex;
            justify-content: center;
            margin-top: 2mm;
          }

          .qr img {
            display: block;
            width: 34mm;
            height: 34mm;
            border: 1px solid #000;
            background: #fff;
            image-rendering: pixelated;
          }
        </style>
      </head>
      <body>
        <article class="ticket">
          <header class="center border">
            <div class="tiny">TemChurros Food Tech</div>
            <div class="code">TC-TESTE</div>
            <div>${new Date().toLocaleString("pt-BR")}</div>
            <div class="tiny" style="margin-top:1.5mm;">Diagnostico completo 80 mm</div>
          </header>

          <section class="border">
            <p class="section-title">Cliente</p>
            <div class="row"><span class="label">Nome</span><span class="value">Cliente Teste</span></div>
            <div class="row"><span class="label">Fone</span><span class="value">(11) 99999-0000</span></div>
          </section>

          <section class="border">
            <p class="section-title">Entrega</p>
            <div class="box">
              <strong>Rua Exemplo, 123</strong>
              <div>Centro</div>
              <div>Sao Paulo - SP</div>
              <div>CEP 01000-000</div>
            </div>
          </section>

          <section class="border">
            <p class="section-title">Itens</p>
            <div class="item">
              <strong>1x Churros Classico</strong>
              <div class="row"><span>Unitario 1,00</span><span>1,00</span></div>
            </div>
            <div class="item">
              <strong>1x Cafe Gelado</strong>
              <div class="row"><span>Unitario 1,00</span><span>1,00</span></div>
            </div>
          </section>

          <section class="border">
            <p class="section-title">Pagamento</p>
            <div class="row"><span class="label">Metodo</span><span class="value">Pix - Pago</span></div>
            <div class="row"><span class="label">Subtotal</span><span class="value">R$ 2,00</span></div>
            <div class="row"><span class="label">Entrega</span><span class="value">R$ 0,00</span></div>
            <div class="row"><span class="label">Total</span><span class="value" style="font-weight:700;">R$ 2,00</span></div>
          </section>

          <section class="border">
            <p class="section-title">QR tecnico</p>
            <div class="qr">
              <img alt="" src="${DIAGNOSTIC_QR_DATA_URL}" />
            </div>
          </section>

          <footer class="center">
            <div class="tiny">Bridge local - impressora ${printerName}</div>
          </footer>
        </article>
      </body>
    </html>
  `;

  try {
    await printWindowsTextTicket(printerName);
    return;
  } catch {
    await printBrowserWindow(printWindow, printerName, {
      url: `data:text/html;charset=utf-8,${encodeURIComponent(html)}`,
    });
  } finally {
    printWindow.destroy();
  }
}
