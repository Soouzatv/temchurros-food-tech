import type {
  BridgeConnectionProbe,
  BridgeHeartbeatPayload,
  BridgePrintJob,
  BridgeRuntimeEnv,
} from "./types";

const TOKEN_HEADER = "x-temchurros-print-bridge-token";
const STORE_HEADER = "x-temchurros-store-slug";
const BRIDGE_ID_HEADER = "x-temchurros-bridge-id";

function buildHeaders(env: BridgeRuntimeEnv, bridgeId: string) {
  return {
    [TOKEN_HEADER]: env.sharedToken,
    [STORE_HEADER]: env.storeSlug,
    [BRIDGE_ID_HEADER]: bridgeId,
  };
}

function buildUrl(baseUrl: string, route: string) {
  return `${baseUrl}${route.startsWith("/") ? route : `/${route}`}`;
}

async function parseErrorMessage(response: Response, fallback: string) {
  try {
    const payload = (await response.json()) as {
      error?: string;
    };

    return payload.error?.trim() || fallback;
  } catch {
    return fallback;
  }
}

async function assertResponseOk(response: Response, fallbackMessage: string) {
  if (response.ok) {
    return;
  }

  throw new Error(await parseErrorMessage(response, fallbackMessage));
}

export function buildPrintRequestHeaders(env: BridgeRuntimeEnv, bridgeId: string) {
  const headers = buildHeaders(env, bridgeId);

  return Object.entries(headers)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n")
    .concat("\n");
}

export async function testBridgeConnection(env: BridgeRuntimeEnv, bridgeId: string) {
  const response = await fetch(
    buildUrl(env.serverUrl, `/api/printing/jobs?limit=1&store=${encodeURIComponent(env.storeSlug)}`),
    {
      headers: buildHeaders(env, bridgeId),
      cache: "no-store",
    },
  );

  await assertResponseOk(response, "Nao foi possivel validar a conexao com o servidor.");

  const payload = (await response.json()) as {
    storeId: string;
    storeSlug: string;
    jobs?: BridgePrintJob[];
    bridge?: {
      bridgeId?: string | null;
    };
  };

  return {
    storeId: payload.storeId,
    storeSlug: payload.storeSlug,
    bridgeId: payload.bridge?.bridgeId ?? bridgeId,
    jobsAvailable: payload.jobs?.length ?? 0,
  } satisfies BridgeConnectionProbe;
}

export async function fetchPrintJobs(env: BridgeRuntimeEnv, bridgeId: string) {
  const response = await fetch(
    buildUrl(env.serverUrl, `/api/printing/jobs?limit=10&store=${encodeURIComponent(env.storeSlug)}`),
    {
      headers: buildHeaders(env, bridgeId),
      cache: "no-store",
    },
  );

  await assertResponseOk(response, "A bridge nao conseguiu buscar jobs de impressao.");

  const payload = (await response.json()) as {
    jobs?: BridgePrintJob[];
  };

  return payload.jobs ?? [];
}

export async function sendBridgeHeartbeat(
  env: BridgeRuntimeEnv,
  bridgeId: string,
  payload: BridgeHeartbeatPayload,
) {
  const response = await fetch(buildUrl(env.serverUrl, "/api/printing/bridge/heartbeat"), {
    method: "POST",
    headers: {
      ...buildHeaders(env, bridgeId),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  await assertResponseOk(response, "Nao foi possivel atualizar o status da bridge.");
}

async function postJobResult(
  env: BridgeRuntimeEnv,
  bridgeId: string,
  route: string,
  payload: {
    printerName?: string | null;
    printerId?: string | null;
    message?: string | null;
    metadata?: Record<string, unknown>;
  },
) {
  const response = await fetch(buildUrl(env.serverUrl, route), {
    method: "POST",
    headers: {
      ...buildHeaders(env, bridgeId),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  await assertResponseOk(response, "A bridge nao conseguiu registrar o resultado da impressao.");
}

export async function notifyPrintSuccess(
  env: BridgeRuntimeEnv,
  bridgeId: string,
  job: BridgePrintJob,
  payload: {
    printerName: string;
    printerId: string;
    metadata?: Record<string, unknown>;
  },
) {
  await postJobResult(env, bridgeId, job.completeUrl, payload);
}

export async function notifyPrintFailure(
  env: BridgeRuntimeEnv,
  bridgeId: string,
  job: BridgePrintJob,
  payload: {
    printerName?: string | null;
    printerId?: string | null;
    message: string;
    metadata?: Record<string, unknown>;
  },
) {
  await postJobResult(env, bridgeId, job.failUrl, payload);
}
