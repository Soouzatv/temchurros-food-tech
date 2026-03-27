import { notFound } from "next/navigation";

import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { PrintOnMount } from "@/features/orders/components/print-on-mount";
import { ThermalDiagnosticTicket } from "@/features/orders/components/thermal-diagnostic-ticket";
import type { PrintDiagnosticVariant } from "@/features/orders/print";
import { buildQrCodeDataUrl } from "@/services/print-service";
import { getStoreSettingsSnapshot } from "@/services/store-settings-service";

const allowedVariants = new Set<PrintDiagnosticVariant>(["minimal", "qr", "full"]);

export default async function PrintDiagnosticPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = await searchParams;
  const variant = String(resolvedSearchParams.variant ?? "minimal") as PrintDiagnosticVariant;
  const shouldAutoPrint = String(resolvedSearchParams.autoprint ?? "") === "1";

  if (!allowedVariants.has(variant)) {
    notFound();
  }

  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const settings = await getStoreSettingsSnapshot(supabase, admin.store.id);
  const qrCodeDataUrl =
    variant === "minimal"
      ? null
      : await buildQrCodeDataUrl("https://maps.google.com/?q=-23.56741,-46.66122");

  return (
    <div className="thermal-print-page text-black">
      <PrintOnMount enabled={shouldAutoPrint} />
      <div className="thermal-print-stage">
        <ThermalDiagnosticTicket
          storeName={settings.storeName}
          variant={variant}
          qrCodeDataUrl={qrCodeDataUrl}
        />
      </div>
    </div>
  );
}
