import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { getAdminClient } from "@/lib/supabase/admin";
import { validateMercadoPagoWebhook } from "@/services/mercadopago-service";
import { syncMercadoPagoPaymentById } from "@/services/payment-service";
import { markStorePaymentWebhookValidated } from "@/services/store-payment-settings-service";

function readDataId(request: NextRequest, payload: Record<string, unknown> | null) {
  const urlDataId = request.nextUrl.searchParams.get("data.id");

  if (urlDataId) {
    return urlDataId;
  }

  const urlId = request.nextUrl.searchParams.get("id");

  if (urlId) {
    return urlId;
  }

  const payloadData =
    payload?.data && typeof payload.data === "object"
      ? (payload.data as Record<string, unknown>)
      : null;

  if (payloadData && typeof payloadData.id === "string") {
    return payloadData.id;
  }

  if (payloadData && typeof payloadData.id === "number") {
    return String(payloadData.id);
  }

  return null;
}

function readTopic(request: NextRequest, payload: Record<string, unknown> | null) {
  return (
    request.nextUrl.searchParams.get("type") ??
    request.nextUrl.searchParams.get("topic") ??
    (typeof payload?.type === "string" ? payload.type : null) ??
    (typeof payload?.topic === "string" ? payload.topic : null)
  );
}

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const dataId = readDataId(request, payload);
  const topic = readTopic(request, payload);
  const signatureIsValid = validateMercadoPagoWebhook({
    signatureHeader: request.headers.get("x-signature"),
    requestIdHeader: request.headers.get("x-request-id"),
    dataId,
  });

  if (!signatureIsValid) {
    console.warn("[mercado-pago-webhook] invalid signature", {
      topic,
      dataId,
    });
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 401 });
  }

  if (topic !== "payment" || !dataId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    console.info("[mercado-pago-webhook] processing", {
      topic,
      dataId,
    });

    const supabase = getAdminClient();
    const result = await syncMercadoPagoPaymentById(supabase, dataId);
    await markStorePaymentWebhookValidated(supabase, result.storeId);

    revalidatePath("/admin");
    revalidatePath("/admin/pedidos");
    revalidatePath("/admin/financeiro");
    revalidatePath(`/acompanhar/${result.orderCode}`);

    return NextResponse.json({ ok: true, orderCode: result.orderCode });
  } catch (error) {
    console.error("[mercado-pago-webhook]", error);

    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "webhook_processing_failed",
      },
      { status: 500 },
    );
  }
}
