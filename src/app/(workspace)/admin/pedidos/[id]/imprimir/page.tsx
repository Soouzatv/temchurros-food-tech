import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { getAdminClient } from "@/lib/supabase/admin";
import { PrintOnMount } from "@/features/orders/components/print-on-mount";
import { ThermalOrderTicket } from "@/features/orders/components/thermal-order-ticket";
import { buildOrderPrintBridgePayload } from "@/features/orders/print";
import { getOrderById } from "@/services/order-service";
import { resolvePrintDocumentAccess } from "@/services/print-bridge-service";
import { getOrderRouteQrCodeData, registerOrderPrintEvent } from "@/services/print-service";
import { getStoreSettingsSnapshot } from "@/services/store-settings-service";

export default async function PrintOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const requestHeaders = await headers();
  const shouldAutoPrint = String(resolvedSearchParams.autoprint ?? "") === "1";
  const source = String(resolvedSearchParams.source ?? "browser");
  const supabase = getAdminClient();
  const { data: orderLookup, error: orderLookupError } = await supabase
    .from("orders")
    .select("store_id")
    .eq("id", id)
    .maybeSingle();

  if (orderLookupError || !orderLookup) {
    notFound();
  }

  const access = await resolvePrintDocumentAccess(requestHeaders, orderLookup.store_id);

  if (!access) {
    notFound();
  }

  const [initialOrder, settings] = await Promise.all([
    getOrderById(supabase, id, orderLookup.store_id),
    getStoreSettingsSnapshot(supabase, orderLookup.store_id),
  ]);

  if (!initialOrder) {
    notFound();
  }

  const printEvent =
    source === "bridge"
      ? {
          mode: initialOrder.printedAt ? ("reprint" as const) : ("first_print" as const),
        }
      : await registerOrderPrintEvent(supabase, {
          storeId: orderLookup.store_id,
          orderId: id,
          source: "manual",
          bridgeId: access.bridgeId,
        });
  const order =
    source === "bridge"
      ? initialOrder
      : (await getOrderById(supabase, id, orderLookup.store_id)) ?? initialOrder;
  const { qrCodeDataUrl } = await getOrderRouteQrCodeData(order);
  const printBridgePayload = buildOrderPrintBridgePayload(order, printEvent.mode);

  return (
    <div
      className="thermal-print-page text-black"
      data-print-mode={printEvent.mode}
      data-print-bridge={encodeURIComponent(JSON.stringify(printBridgePayload))}
    >
      <PrintOnMount enabled={shouldAutoPrint} />
      <div className="thermal-print-stage">
        <ThermalOrderTicket
          order={order}
          storeName={settings.storeName}
          routeQrCodeDataUrl={qrCodeDataUrl}
          printMode={printEvent.mode}
        />
      </div>
    </div>
  );
}
