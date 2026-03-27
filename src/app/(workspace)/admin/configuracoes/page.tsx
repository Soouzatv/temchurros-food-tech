import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Download,
  MessageCircleMore,
  Printer,
  WandSparkles,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BridgeHealthCard } from "@/features/printing/components/bridge-health-card";
import { PaymentSettingsCard } from "@/features/settings/components/payment-settings-card";
import { StoreSettingsForm } from "@/features/settings/components/store-settings-form";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import { getAdminConfigurationHubSnapshot } from "@/services/admin-configuration-service";
import { getStorePaymentSettingsSnapshot } from "@/services/store-payment-settings-service";

function getToneBadgeClassName(tone: "ready" | "attention" | "pending" | "offline") {
  if (tone === "ready") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (tone === "attention") {
    return "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow";
  }

  if (tone === "offline") {
    return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  }

  return "border-border/70 bg-background/60 text-muted-foreground";
}

function StatusBadge({
  tone,
  label,
}: {
  tone: "ready" | "attention" | "pending" | "offline";
  label: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
        getToneBadgeClassName(tone),
      )}
    >
      {label}
    </Badge>
  );
}

function OverviewCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof WandSparkles;
  label: string;
  value: string;
  detail: string;
  tone: "ready" | "attention" | "pending" | "offline";
}) {
  return (
    <Card className="workspace-stat-card border-border/60">
      <CardContent className="pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              {label}
            </p>
            <p className="font-heading text-xl font-semibold tracking-tight text-foreground">
              {value}
            </p>
          </div>
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-lg border",
              tone === "ready"
                ? "border-emerald-500/24 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : tone === "attention"
                  ? "border-brand-yellow/30 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow"
                  : tone === "offline"
                    ? "border-rose-500/24 bg-rose-500/12 text-rose-700 dark:text-rose-300"
                    : "border-border/70 bg-background/60 text-muted-foreground",
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

function MiniInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

export default async function AdminSettingsPage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const [snapshot, paymentSettings] = await Promise.all([
    getAdminConfigurationHubSnapshot(supabase, admin.store.id),
    getStorePaymentSettingsSnapshot(supabase, admin.store.id),
  ]);

  const basicStoreReady = Boolean(
    snapshot.store.storeName.trim() &&
      snapshot.store.storeDisplayName.trim() &&
      snapshot.store.whatsappNumber &&
      snapshot.store.businessHours,
  );
  const printingReady = Boolean(
    snapshot.printing.bridge?.isOnline && snapshot.printing.latestPrintedAt,
  );
  const pixReady = Boolean(paymentSettings.pixEnabled && paymentSettings.connectionReady);
  const setupItems = [
    { label: "Loja configurada", done: basicStoreReady, href: "#loja" },
    {
      label: "Cardapio pronto",
      done: snapshot.catalog.activeCategories > 0 && snapshot.catalog.products > 0,
      href: "/admin/produtos",
    },
    { label: "Pix ativo", done: pixReady, href: "#pagamentos" },
    { label: "Bridge online", done: Boolean(snapshot.printing.bridge?.isOnline), href: "#impressao" },
    { label: "Impressao testada", done: printingReady, href: "#impressao" },
    { label: "WhatsApp configurado", done: snapshot.communication.isReady, href: "#comunicacao" },
    { label: "Primeiro pedido", done: snapshot.orders.hasOrders, href: "/admin/pedidos" },
  ];
  const setupCompleted = setupItems.filter((item) => item.done).length;
  const setupProgress = Math.round((setupCompleted / setupItems.length) * 100);
  const messagePreviews = snapshot.communication.previews.filter((preview) =>
    ["support", "out_for_delivery"].includes(preview.type),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuracoes"
        title="Ajustes da loja"
        description="Configure loja, Pix, impressao, comunicacao e operacao."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/admin/downloads">Bridge local</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/produtos">Cardapio</Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        <OverviewCard
          icon={WandSparkles}
          label="Setup"
          value={`${setupProgress}%`}
          detail={`${setupCompleted} de ${setupItems.length} etapas concluidas`}
          tone={setupCompleted === setupItems.length ? "ready" : setupCompleted > 0 ? "attention" : "pending"}
        />
        <OverviewCard
          icon={CreditCard}
          label="Pagamentos"
          value={paymentSettings.statusLabel}
          detail={
            paymentSettings.usingGlobalCredentials
              ? "Usando credencial da plataforma."
              : "Usando credencial desta loja."
          }
          tone={paymentSettings.statusTone}
        />
        <OverviewCard
          icon={Printer}
          label="Impressao"
          value={snapshot.printing.statusLabel}
          detail={
            snapshot.printing.bridge?.printerName ?? "Impressora ainda nao selecionada"
          }
          tone={snapshot.printing.tone}
        />
        <OverviewCard
          icon={MessageCircleMore}
          label="Comunicacao"
          value={snapshot.communication.statusLabel}
          detail={
            snapshot.store.whatsappNumber
              ? snapshot.store.whatsappNumber
              : "WhatsApp ainda nao informado"
          }
          tone={snapshot.communication.tone}
        />
      </section>

      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)]">
        <div className="space-y-4">
          <StoreSettingsForm
            key={`${snapshot.store.logoUrl ?? ""}:${snapshot.store.faviconUrl ?? ""}:${snapshot.store.whatsappNumber ?? ""}:${snapshot.store.storeDisplayName}`}
            initialSettings={snapshot.store}
          />

          <Card id="comunicacao" className="workspace-stat-card border-border/60">
            <CardContent className="pt-5">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Comunicacao
                    </p>
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                      Preview das mensagens
                    </h2>
                  </div>
                  <StatusBadge
                    tone={snapshot.communication.tone}
                    label={snapshot.communication.statusLabel}
                  />
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  {messagePreviews.map((preview) => (
                    <div
                      key={preview.type}
                      className="rounded-lg border border-border/70 bg-background/55 p-4"
                    >
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        {preview.label}
                      </p>
                      <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6 text-foreground">
                        {preview.message}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <PaymentSettingsCard
            key={`${paymentSettings.schemaReady}:${paymentSettings.globalCredentialsConfigured}:${paymentSettings.credentialMode}:${paymentSettings.hasAccessToken}:${paymentSettings.lastValidatedAt ?? ""}`}
            initialSettings={paymentSettings}
          />

          <Card id="impressao" className="workspace-stat-card border-border/60">
            <CardContent className="pt-5">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Impressao
                    </p>
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                      Bridge e impressora
                    </h2>
                  </div>
                  <StatusBadge tone={snapshot.printing.tone} label={snapshot.printing.statusLabel} />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MiniInfo
                    label="Impressora"
                    value={snapshot.printing.bridge?.printerName ?? "Nao selecionada"}
                  />
                  <MiniInfo
                    label="Auto print"
                    value={snapshot.printing.bridge?.autoPrintEnabled ? "Ativo" : "Inativo"}
                  />
                  <MiniInfo
                    label="Ultima comunicacao"
                    value={
                      snapshot.printing.bridge?.lastSeenAt
                        ? formatDateTime(snapshot.printing.bridge.lastSeenAt)
                        : "Nenhuma"
                    }
                  />
                  <MiniInfo
                    label="Ultima impressao"
                    value={
                      snapshot.printing.latestPrintedAt
                        ? formatDateTime(snapshot.printing.latestPrintedAt)
                        : "Nenhuma"
                    }
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/admin/downloads">
                      Baixar bridge
                      <Download className="size-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/admin/downloads">Testar na bridge</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <BridgeHealthCard
            bridge={snapshot.printing.bridge}
            actionHref="/admin/downloads"
            actionLabel="Abrir detalhes da bridge"
          />

          <Card id="operacao" className="workspace-stat-card border-border/60">
            <CardContent className="pt-5">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Operacao
                    </p>
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                      Regras ativas
                    </h2>
                  </div>
                  <StatusBadge
                    tone={snapshot.operations.tone}
                    label={snapshot.operations.statusLabel}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MiniInfo
                    label="Pedido minimo"
                    value={formatCurrency(snapshot.store.minimumOrderAmount)}
                  />
                  <MiniInfo
                    label="Taxa base"
                    value={formatCurrency(snapshot.store.baseDeliveryFee)}
                  />
                  <MiniInfo
                    label="Preparo medio"
                    value={`${snapshot.operations.estimatedPrepTimeMinutes} min`}
                  />
                  <MiniInfo
                    label="Raio de entrega"
                    value={`${snapshot.operations.deliveryRadiusKm.toFixed(1)} km`}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge
                    tone={snapshot.store.isOpen ? "ready" : "attention"}
                    label={snapshot.store.isOpen ? "Loja aberta" : "Loja fechada"}
                  />
                  <StatusBadge
                    tone={snapshot.store.supportsPickup ? "ready" : "pending"}
                    label={snapshot.store.supportsPickup ? "Retirada ativa" : "Retirada pausada"}
                  />
                  <StatusBadge
                    tone={snapshot.store.supportsDelivery ? "ready" : "pending"}
                    label={snapshot.store.supportsDelivery ? "Entrega ativa" : "Entrega pausada"}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="workspace-stat-card border-border/60">
            <CardContent className="pt-5">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Checklist
                    </p>
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                      Implantacao da loja
                    </h2>
                  </div>
                  <StatusBadge
                    tone={setupCompleted === setupItems.length ? "ready" : "attention"}
                    label={`${setupProgress}% pronto`}
                  />
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-border/70">
                  <div
                    className="h-full rounded-full bg-brand-blue transition-all"
                    style={{ width: `${setupProgress}%` }}
                  />
                </div>

                <div className="grid gap-3">
                  {setupItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-background/55 px-4 py-3 transition hover:border-brand-blue/20 hover:bg-background/75"
                    >
                      <span className="text-sm font-medium text-foreground">{item.label}</span>
                      {item.done ? (
                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-300" />
                      ) : (
                        <span className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                          Pendente
                        </span>
                      )}
                    </Link>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <MiniInfo
                    label="Categorias ativas"
                    value={`${snapshot.catalog.activeCategories}/${snapshot.catalog.categories}`}
                  />
                  <MiniInfo
                    label="Produtos publicados"
                    value={String(snapshot.catalog.products)}
                  />
                  <MiniInfo
                    label="Pedidos"
                    value={snapshot.orders.hasOrders ? "Ja recebidos" : "Sem pedidos"}
                  />
                  <MiniInfo
                    label="Bridge"
                    value={snapshot.printing.bridge?.isOnline ? "Online" : "Offline"}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
