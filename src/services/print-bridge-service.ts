import "server-only";

import { timingSafeEqual } from "node:crypto";

import { getAdminClient } from "@/lib/supabase/admin";
import { getServerClient } from "@/lib/supabase/server";
import { resolveWorkspaceAdminContext } from "@/services/auth-service";

export const PRINT_BRIDGE_TOKEN_HEADER = "x-temchurros-print-bridge-token";
export const PRINT_BRIDGE_STORE_HEADER = "x-temchurros-store-slug";
export const PRINT_BRIDGE_ID_HEADER = "x-temchurros-bridge-id";

export class PrintBridgeRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "PrintBridgeRequestError";
  }
}

function getConfiguredPrintBridgeToken() {
  return process.env.PRINT_BRIDGE_SHARED_TOKEN?.trim() || null;
}

function safeCompare(provided: string, expected: string) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

export function hasValidPrintBridgeToken(requestHeaders: Headers) {
  const expected = getConfiguredPrintBridgeToken();
  const provided = requestHeaders.get(PRINT_BRIDGE_TOKEN_HEADER)?.trim();

  if (!expected || !provided) {
    return false;
  }

  return safeCompare(provided, expected);
}

export async function resolveBridgeStoreContext(request: Request) {
  if (!hasValidPrintBridgeToken(request.headers)) {
    throw new PrintBridgeRequestError(401, "Token da bridge invalido ou ausente.");
  }

  const requestUrl = new URL(request.url);
  const storeSlug =
    request.headers.get(PRINT_BRIDGE_STORE_HEADER)?.trim() ||
    requestUrl.searchParams.get("store")?.trim();

  if (!storeSlug) {
    throw new PrintBridgeRequestError(
      400,
      "Store slug nao informado na configuracao da bridge.",
    );
  }

  const supabase = getAdminClient();
  const { data: store, error } = await supabase
    .from("stores")
    .select("id, slug, name, contact_email, is_active")
    .eq("slug", storeSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !store) {
    throw new PrintBridgeRequestError(404, "Store slug nao encontrado ou loja inativa.");
  }

  return {
    access: "bridge" as const,
    store,
    bridgeId: request.headers.get(PRINT_BRIDGE_ID_HEADER)?.trim() || null,
  };
}

export async function resolvePrintingStoreContext(request: Request) {
  const serverClient = await getServerClient();
  const admin = await resolveWorkspaceAdminContext(serverClient);

  if (admin) {
    return {
      access: "workspace" as const,
      store: admin.store,
      bridgeId: null,
    };
  }

  return resolveBridgeStoreContext(request);
}

export async function resolvePrintDocumentAccess(
  requestHeaders: Headers,
  storeId: string,
) {
  const serverClient = await getServerClient();
  const admin = await resolveWorkspaceAdminContext(serverClient);

  if (admin && admin.store.id === storeId) {
    return {
      access: "workspace" as const,
      bridgeId: null,
    };
  }

  if (!hasValidPrintBridgeToken(requestHeaders)) {
    return null;
  }

  return {
    access: "bridge" as const,
    bridgeId: requestHeaders.get(PRINT_BRIDGE_ID_HEADER)?.trim() || null,
  };
}
