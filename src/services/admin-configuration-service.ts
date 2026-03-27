import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { OrderWhatsAppMessageType } from "@/features/communications/types";
import type { OrderRecord } from "@/features/orders/types";
import { getMercadoPagoPublicAppUrl } from "@/lib/payments/mercado-pago";
import type { Database } from "@/lib/supabase/database.types";
import { getAdminDashboardSummary } from "@/services/dashboard-service";
import { getPrintBridgeDownloadSnapshot } from "@/services/print-bridge-download-service";
import {
  listStorePrintBridgeStatuses,
  type StorePrintBridgeStatus,
} from "@/services/print-bridge-monitor-service";
import {
  getStoreSettingsSnapshot,
  type StoreSettingsSnapshot,
} from "@/services/store-settings-service";
import { buildOrderWhatsAppMessage } from "@/services/whatsapp-service";

type PrintLogRow = Database["public"]["Tables"]["order_print_logs"]["Row"];

export type ConfigurationTone = "ready" | "attention" | "pending" | "offline";

export interface ConfigurationChecklistItem {
  id: string;
  label: string;
  description: string;
  href: string;
  completed: boolean;
  tone: ConfigurationTone;
}

export interface GuidedAssistantStep {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  tone: ConfigurationTone;
}

export interface GuidedValidationSummary {
  tone: ConfigurationTone;
  label: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

export interface PaymentConfigurationSummary {
  tone: ConfigurationTone;
  statusLabel: string;
  description: string;
  isPixActive: boolean;
  readinessItems: Array<{
    label: string;
    complete: boolean;
  }>;
  nextSteps: string[];
  assistantSteps: GuidedAssistantStep[];
  validation: GuidedValidationSummary;
  lastSuccessfulPaymentAt: string | null;
  paidPixCount: number;
  pendingPixCount: number;
}

export interface PrintingConfigurationSummary {
  tone: ConfigurationTone;
  statusLabel: string;
  description: string;
  bridge: StorePrintBridgeStatus | null;
  latestPrintedAt: string | null;
  latestPrintedPrinter: string | null;
  latestFailureAt: string | null;
  latestFailureMessage: string | null;
  assistantSteps: GuidedAssistantStep[];
  validation: GuidedValidationSummary;
}

export interface CommunicationPreview {
  type: OrderWhatsAppMessageType;
  label: string;
  message: string;
}

export interface CommunicationConfigurationSummary {
  tone: ConfigurationTone;
  statusLabel: string;
  description: string;
  isReady: boolean;
  previews: CommunicationPreview[];
}

export interface OperationsConfigurationSummary {
  tone: ConfigurationTone;
  statusLabel: string;
  description: string;
  supportsPickup: boolean;
  supportsDelivery: boolean;
  estimatedPrepTimeMinutes: number;
  deliveryRadiusKm: number;
  isOpen: boolean;
}

export interface DownloadConfigurationSummary {
  hasArtifact: boolean;
  version: string | null;
  href: string | null;
  publishedAt: string | null;
}

export interface AdminConfigurationHubSnapshot {
  store: StoreSettingsSnapshot;
  payment: PaymentConfigurationSummary;
  printing: PrintingConfigurationSummary;
  communication: CommunicationConfigurationSummary;
  operations: OperationsConfigurationSummary;
  downloads: DownloadConfigurationSummary;
  checklist: {
    completed: number;
    total: number;
    progressPercent: number;
    items: ConfigurationChecklistItem[];
  };
  catalog: {
    categories: number;
    activeCategories: number;
    products: number;
    featuredProducts: number;
  };
  orders: {
    hasOrders: boolean;
    recentOrder: OrderRecord | null;
  };
}

function getPreviewLabel(type: OrderWhatsAppMessageType) {
  const labels: Record<OrderWhatsAppMessageType, string> = {
    support: "Atendimento",
    payment_pending: "Pagamento pendente",
    confirmed: "Pedido confirmado",
    preparing: "Em preparo",
    out_for_delivery: "Saiu para entrega",
    delivered: "Entregue",
  };

  return labels[type];
}

function deriveToneFromBooleans({
  ready,
  attention,
}: {
  ready: boolean;
  attention?: boolean;
}): ConfigurationTone {
  if (ready) {
    return "ready";
  }

  if (attention) {
    return "attention";
  }

  return "pending";
}

function buildGuidedStep(params: {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  tone?: ConfigurationTone;
}): GuidedAssistantStep {
  return {
    id: params.id,
    label: params.label,
    description: params.description,
    completed: params.completed,
    tone:
      params.tone ??
      (params.completed ? "ready" : "pending"),
  };
}

function buildFallbackPreviewOrder(store: StoreSettingsSnapshot): OrderRecord {
  const timestamp = new Date().toISOString();

  return {
    id: "preview-order",
    code: "TC-0000",
    status: "confirmed",
    channel: "web",
    fulfillmentMode: "delivery",
    notes: "Sem observacoes adicionais.",
    subtotalAmount: 36.9,
    discountAmount: 0,
    deliveryFeeAmount: store.baseDeliveryFee,
    totalAmount: 36.9 + store.baseDeliveryFee,
    placedAt: timestamp,
    confirmedAt: timestamp,
    fulfilledAt: null,
    cancelledAt: null,
    printedAt: null,
    lastPrintedAt: null,
    reprintCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
    customer: {
      id: "preview-customer",
      fullName: "Cliente TemChurros",
      phone: store.whatsappNumber ?? "+55 11 99999-0000",
      email: "cliente@example.com",
      notes: null,
    },
    address: {
      id: "preview-address",
      label: "Endereco principal",
      recipientName: "Cliente TemChurros",
      phone: store.whatsappNumber ?? "+55 11 99999-0000",
      street: "Rua Exemplo",
      number: "123",
      complement: null,
      neighborhood: "Centro",
      city: "Sao Paulo",
      state: "SP",
      postalCode: "01000-000",
      latitude: null,
      longitude: null,
      summary: "Rua Exemplo, 123 - Centro - Sao Paulo - SP - 01000-000",
    },
    coupon: null,
    payment: {
      id: "preview-payment",
      provider: "mercadopago",
      providerReference: null,
      providerPaymentId: null,
      externalReference: null,
      providerExternalReference: null,
      method: "pix",
      status: "pending",
      statusDetail: null,
      amount: 36.9 + store.baseDeliveryFee,
      currencyCode: "BRL",
      qrCode: null,
      pixCopyPaste: null,
      qrCodeBase64: null,
      ticketUrl: null,
      expiresAt: null,
      paidAt: null,
    },
    items: [
      {
        id: "preview-item",
        productId: null,
        productName: "Pedido exemplo",
        quantity: 1,
        unitPrice: 36.9,
        totalPrice: 36.9,
        notes: null,
      },
    ],
    history: [],
  };
}

function buildPreviewOrder(
  baseOrder: OrderRecord,
  type: OrderWhatsAppMessageType,
): OrderRecord {
  if (type === "payment_pending") {
    return {
      ...baseOrder,
      status: "pending",
      payment: {
        ...(baseOrder.payment ?? {
          id: "preview-payment",
          provider: "mercadopago",
          providerReference: null,
          providerPaymentId: null,
          externalReference: null,
          providerExternalReference: null,
          method: "pix" as const,
          status: "pending" as const,
          statusDetail: null,
          amount: baseOrder.totalAmount,
          currencyCode: "BRL",
          qrCode: null,
          pixCopyPaste: null,
          qrCodeBase64: null,
          ticketUrl: null,
          expiresAt: null,
          paidAt: null,
        }),
        method: "pix",
        status: "pending",
        paidAt: null,
      },
    };
  }

  if (type === "confirmed") {
    return {
      ...baseOrder,
      status: "confirmed",
      payment: baseOrder.payment
        ? { ...baseOrder.payment, status: "paid", paidAt: baseOrder.payment.paidAt ?? new Date().toISOString() }
        : null,
    };
  }

  if (type === "preparing") {
    return {
      ...baseOrder,
      status: "preparing",
      payment: baseOrder.payment
        ? { ...baseOrder.payment, status: "paid", paidAt: baseOrder.payment.paidAt ?? new Date().toISOString() }
        : null,
    };
  }

  if (type === "out_for_delivery") {
    return {
      ...baseOrder,
      status: "out_for_delivery",
      fulfillmentMode: "delivery",
      payment: baseOrder.payment
        ? { ...baseOrder.payment, status: "paid", paidAt: baseOrder.payment.paidAt ?? new Date().toISOString() }
        : null,
    };
  }

  if (type === "delivered") {
    return {
      ...baseOrder,
      status: "delivered",
      fulfillmentMode: "delivery",
      payment: baseOrder.payment
        ? { ...baseOrder.payment, status: "paid", paidAt: baseOrder.payment.paidAt ?? new Date().toISOString() }
        : null,
    };
  }

  return baseOrder;
}

function buildCommunicationPreviews(
  store: StoreSettingsSnapshot,
  recentOrder: OrderRecord | null,
): CommunicationPreview[] {
  const baseOrder = recentOrder ?? buildFallbackPreviewOrder(store);
  const previewTypes: OrderWhatsAppMessageType[] = [
    "payment_pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
  ];

  return previewTypes.map((type) => ({
    type,
    label: getPreviewLabel(type),
    message: buildOrderWhatsAppMessage({
      order: buildPreviewOrder(baseOrder, type),
      communication: store,
      type,
    }),
  }));
}

function buildPaymentSummary(params: {
  lastSuccessfulPaymentAt: string | null;
  paidPixCount: number;
  pendingPixCount: number;
}): PaymentConfigurationSummary {
  const { lastSuccessfulPaymentAt, paidPixCount, pendingPixCount } = params;
  const publicAppUrlConfigured = Boolean(getMercadoPagoPublicAppUrl());
  const readinessItems = [
    {
      label: "Conta que recebe os Pix conectada",
      complete: Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim()),
    },
    {
      label: "Confirmacao automatica dos pagamentos ligada",
      complete: Boolean(process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim()),
    },
    {
      label: "Links publicos da loja funcionando",
      complete: publicAppUrlConfigured,
    },
  ];

  const configurationReady = readinessItems.every((item) => item.complete);
  const hasValidatedRealPayment = Boolean(lastSuccessfulPaymentAt);
  const nextSteps = readinessItems
    .filter((item) => !item.complete)
    .map((item) => {
      if (item.label.includes("recebe os Pix")) {
        return "Conecte a conta que vai receber os pagamentos da loja.";
      }

      if (item.label.includes("Confirmacao automatica")) {
        return "Finalize a etapa que permite ao sistema confirmar o Pix sem acao manual.";
      }

      return "Defina o endereco publico da loja para links de acompanhamento e retorno.";
    });

  const assistantSteps = [
    buildGuidedStep({
      id: "pix-account",
      label: "Recebimento conectado",
      description: "A conta que recebe Pix da loja ja esta vinculada ao sistema.",
      completed: readinessItems[0]?.complete ?? false,
      tone: readinessItems[0]?.complete ? "ready" : "attention",
    }),
    buildGuidedStep({
      id: "pix-confirmation",
      label: "Confirmacao automatica pronta",
      description: "O sistema consegue identificar sozinho quando o pagamento cai.",
      completed: readinessItems[1]?.complete ?? false,
      tone: readinessItems[1]?.complete ? "ready" : "attention",
    }),
    buildGuidedStep({
      id: "pix-links",
      label: "Links do cliente funcionando",
      description: "Checkout, acompanhamento e retornos externos usam um endereco publico valido.",
      completed: readinessItems[2]?.complete ?? false,
      tone: readinessItems[2]?.complete ? "ready" : "attention",
    }),
    buildGuidedStep({
      id: "pix-live-test",
      label: "Validacao real concluida",
      description: "Um pedido Pix ja foi pago e confirmado automaticamente na operacao.",
      completed: hasValidatedRealPayment,
      tone: hasValidatedRealPayment
        ? "ready"
        : configurationReady
          ? "attention"
          : "pending",
    }),
  ];

  const tone = hasValidatedRealPayment
    ? "ready"
    : configurationReady
      ? "attention"
      : deriveToneFromBooleans({
          ready: false,
          attention: readinessItems.some((item) => item.complete),
        });

  const statusLabel = hasValidatedRealPayment
    ? "Pix validado"
    : configurationReady
      ? "Pix pronto para testar"
      : "Pix em configuracao";

  const description = hasValidatedRealPayment
    ? "A loja ja recebeu pelo menos um Pix confirmado automaticamente. O fluxo esta pronto para uso real."
    : configurationReady
      ? "A configuracao principal ja esta pronta. Falta apenas validar com um pedido de teste para ganhar confianca operacional."
      : "Ainda faltam etapas para a loja comecar a receber Pix com confirmacao automatica.";

  const validation: GuidedValidationSummary = hasValidatedRealPayment
    ? {
        tone: "ready",
        label: "Validacao concluida",
        description: `Ultimo Pix confirmado automaticamente em ${new Date(lastSuccessfulPaymentAt!).toLocaleString("pt-BR")}.`,
        actionHref: "/admin/pedidos",
        actionLabel: "Ver pedidos",
      }
    : configurationReady
      ? {
          tone: "attention",
          label: "Falta testar em ambiente real",
          description:
            "Crie um pedido de teste com Pix, pague a cobranca e confirme se o pedido vira confirmado sozinho no painel.",
          actionHref: "/checkout",
          actionLabel: "Fazer pedido de teste",
        }
      : {
          tone,
          label: "Configuracao ainda incompleta",
          description:
            "Assim que as etapas acima forem concluídas, o painel passa a sinalizar quando o Pix estiver realmente pronto para a loja.",
          actionHref: "/admin/configuracoes#pagamentos",
          actionLabel: "Revisar o Pix",
        };

  return {
    tone,
    statusLabel,
    description,
    isPixActive: configurationReady,
    readinessItems,
    nextSteps,
    assistantSteps,
    validation,
    lastSuccessfulPaymentAt,
    paidPixCount,
    pendingPixCount,
  };
}

function buildPrintingSummary(params: {
  hasDownload: boolean;
  bridge: StorePrintBridgeStatus | null;
  latestPrintedLog: PrintLogRow | null;
  latestFailedLog: PrintLogRow | null;
}): PrintingConfigurationSummary {
  const { hasDownload, bridge, latestPrintedLog, latestFailedLog } = params;
  const bridgeConnected = Boolean(bridge);
  const printerSelected = Boolean(bridge?.printerName);
  const hasPrintedTest = Boolean(latestPrintedLog?.printed_at);
  const autoPrintEnabled = Boolean(bridge?.autoPrintEnabled);
  const heartbeatOnline = Boolean(bridge?.isOnline);
  const hasRecentFailure = Boolean(latestFailedLog?.created_at || bridge?.lastError);

  const assistantSteps = [
    buildGuidedStep({
      id: "bridge-download",
      label: "Bridge pronta para baixar",
      description: "O instalador da ponte de impressao esta disponivel no painel da loja.",
      completed: hasDownload,
      tone: hasDownload ? "ready" : "pending",
    }),
    buildGuidedStep({
      id: "bridge-installed",
      label: "Bridge instalada na loja",
      description: "A instalacao e considerada concluida quando a bridge se conecta pela primeira vez.",
      completed: bridgeConnected,
      tone: bridgeConnected ? "ready" : "attention",
    }),
    buildGuidedStep({
      id: "bridge-printer",
      label: "Impressora selecionada",
      description: "A ponte ja sabe em qual impressora termica enviar os pedidos.",
      completed: printerSelected,
      tone: bridgeConnected && !printerSelected ? "attention" : printerSelected ? "ready" : "pending",
    }),
    buildGuidedStep({
      id: "bridge-test",
      label: "Teste de impressao concluido",
      description: "Ja existe pelo menos um cupom impresso com sucesso pela operacao.",
      completed: hasPrintedTest,
      tone: hasPrintedTest ? "ready" : printerSelected ? "attention" : "pending",
    }),
    buildGuidedStep({
      id: "bridge-autoprint",
      label: "Auto print ligado",
      description: "Novos pedidos podem seguir automaticamente para a impressora.",
      completed: autoPrintEnabled,
      tone: autoPrintEnabled ? "ready" : bridgeConnected ? "attention" : "pending",
    }),
    buildGuidedStep({
      id: "bridge-heartbeat",
      label: "Bridge online agora",
      description: "A comunicacao com a loja continua ativa e o heartbeat esta atualizado.",
      completed: heartbeatOnline,
      tone: heartbeatOnline ? "ready" : bridgeConnected ? "offline" : "pending",
    }),
  ];

  if (!bridge) {
    return {
      tone: "pending",
      statusLabel: "Aguardando instalacao",
      description:
        "A impressao automatica ainda nao foi conectada. Baixe a bridge local, conclua o setup e deixe o app aberto na loja.",
      bridge: null,
      latestPrintedAt: latestPrintedLog?.printed_at ?? null,
      latestPrintedPrinter: latestPrintedLog?.printer_name ?? null,
      latestFailureAt: latestFailedLog?.created_at ?? null,
      latestFailureMessage: latestFailedLog?.message ?? null,
      assistantSteps,
      validation: {
        tone: "attention",
        label: "Primeiro passo",
        description:
          "Baixe a bridge no computador da loja, conclua o setup inicial e aguarde a primeira conexao para o painel reconhecer a instalacao.",
        actionHref: "/admin/downloads",
        actionLabel: "Abrir instalacao",
      },
    };
  }

  if (!bridge.isOnline) {
    return {
      tone: "offline",
      statusLabel: "Bridge offline",
      description:
        "A bridge ja foi instalada, mas nao esta se comunicando agora com o painel. Verifique se o app local continua aberto.",
      bridge,
      latestPrintedAt: latestPrintedLog?.printed_at ?? null,
      latestPrintedPrinter: latestPrintedLog?.printer_name ?? null,
      latestFailureAt: latestFailedLog?.created_at ?? null,
      latestFailureMessage: latestFailedLog?.message ?? bridge.lastError ?? null,
      assistantSteps,
      validation: {
        tone: "offline",
        label: "Bridge fora do ar",
        description:
          "Abra novamente o aplicativo da bridge no computador da loja para reativar a comunicacao e o auto print.",
        actionHref: "/admin/downloads",
        actionLabel: "Ver checklist da bridge",
      },
    };
  }

  const isReady = Boolean(bridge.printerName && bridge.autoPrintEnabled && hasPrintedTest);

  return {
    tone: deriveToneFromBooleans({
      ready: isReady,
      attention: true,
    }),
    statusLabel: isReady ? "Impressao pronta" : "Setup em andamento",
    description: isReady
      ? "A impressora termica esta pronta para receber novos pedidos automaticamente."
      : "A bridge respondeu ao painel, mas ainda falta selecionar a impressora ou ativar o auto print.",
    bridge,
    latestPrintedAt: latestPrintedLog?.printed_at ?? null,
    latestPrintedPrinter: latestPrintedLog?.printer_name ?? bridge.printerName ?? null,
    latestFailureAt: latestFailedLog?.created_at ?? null,
    latestFailureMessage: latestFailedLog?.message ?? bridge.lastError ?? null,
    assistantSteps,
    validation: isReady
      ? {
          tone: hasRecentFailure ? "attention" : "ready",
          label: hasRecentFailure ? "Operacao pronta com ressalva" : "Fluxo validado",
          description: hasRecentFailure
            ? "A impressao automatica esta ativa, mas houve uma falha recente que vale revisar na loja."
            : "A bridge esta conectada, a impressora foi escolhida e a operacao ja validou uma impressao com sucesso.",
          actionHref: "/admin/downloads",
          actionLabel: "Abrir central da bridge",
        }
      : {
          tone: "attention",
          label: "Falta concluir o setup",
          description:
            hasPrintedTest
              ? "Ative o auto print para automatizar a impressao de novos pedidos."
              : "Selecione a impressora e rode um teste de impressao dentro da bridge para fechar a implantacao.",
          actionHref: "/admin/downloads",
          actionLabel: "Concluir instalacao",
        },
  };
}

function buildCommunicationSummary(
  store: StoreSettingsSnapshot,
  recentOrder: OrderRecord | null,
): CommunicationConfigurationSummary {
  const isReady = Boolean(
    store.whatsappNumber &&
      store.messageSignature &&
      store.defaultSupportMessage &&
      store.defaultDeliveryMessage,
  );

  return {
    tone: deriveToneFromBooleans({
      ready: isReady,
      attention: Boolean(store.whatsappNumber || store.messageSignature),
    }),
    statusLabel: isReady ? "Comunicacao pronta" : "Comunicacao em ajuste",
    description: isReady
      ? "A loja ja tem mensagens padrao prontas para atendimento, cobranca de Pix e entrega."
      : "Preencha o WhatsApp e os textos padrao para deixar o contato com o cliente mais rapido no dia a dia.",
    isReady,
    previews: buildCommunicationPreviews(store, recentOrder),
  };
}

function buildOperationsSummary(store: StoreSettingsSnapshot): OperationsConfigurationSummary {
  const hasAtLeastOneChannel = store.supportsDelivery || store.supportsPickup;
  const isReady = hasAtLeastOneChannel && store.estimatedPrepTimeMinutes > 0;

  return {
    tone: deriveToneFromBooleans({
      ready: isReady,
      attention: hasAtLeastOneChannel || store.estimatedPrepTimeMinutes > 0,
    }),
    statusLabel: store.isOpen ? "Operacao aberta" : "Operacao pausada",
    description: store.isOpen
      ? "A loja esta pronta para receber pedidos dentro das regras configuradas."
      : "A loja esta fechada para novos pedidos, mas as configuracoes continuam salvas para a proxima abertura.",
    supportsPickup: store.supportsPickup,
    supportsDelivery: store.supportsDelivery,
    estimatedPrepTimeMinutes: store.estimatedPrepTimeMinutes,
    deliveryRadiusKm: store.deliveryRadiusKm,
    isOpen: store.isOpen,
  };
}

function buildChecklist(params: {
  store: StoreSettingsSnapshot;
  payment: PaymentConfigurationSummary;
  printing: PrintingConfigurationSummary;
  communication: CommunicationConfigurationSummary;
  catalog: {
    activeCategories: number;
    products: number;
  };
  hasOrders: boolean;
}) {
  const { store, payment, printing, communication, catalog, hasOrders } = params;

  const hasBasicStoreConfig = Boolean(
    store.storeName.trim() &&
      store.storeDisplayName.trim() &&
      store.whatsappNumber &&
      store.businessHours &&
      store.institutionalMessage,
  );

  const items: ConfigurationChecklistItem[] = [
    {
      id: "store",
      label: "Loja configurada",
      description: "Nome, horario, WhatsApp e apresentacao principal da loja.",
      href: "/admin/configuracoes#loja",
      completed: hasBasicStoreConfig,
      tone: hasBasicStoreConfig ? "ready" : "attention",
    },
    {
      id: "payment",
      label: "Pix ativo",
      description: "A loja esta pronta para cobrar Pix e confirmar pagamentos automaticamente.",
      href: "/admin/configuracoes#pagamentos",
      completed: payment.isPixActive,
      tone: payment.tone,
    },
    {
      id: "bridge",
      label: "Bridge online",
      description: "A ponte de impressao esta conectada e aparecendo no painel da loja.",
      href: "/admin/configuracoes#impressao",
      completed: Boolean(printing.bridge?.isOnline),
      tone: printing.bridge ? (printing.bridge.isOnline ? "ready" : "offline") : "pending",
    },
    {
      id: "print",
      label: "Impressao testada",
      description: "Pelo menos uma impressao registrada com sucesso na operacao.",
      href: "/admin/configuracoes#impressao",
      completed: Boolean(printing.latestPrintedAt),
      tone: printing.latestPrintedAt ? "ready" : "pending",
    },
    {
      id: "communication",
      label: "WhatsApp configurado",
      description: "WhatsApp da loja, assinatura e mensagens prontas para atendimento.",
      href: "/admin/configuracoes#comunicacao",
      completed: communication.isReady,
      tone: communication.tone,
    },
    {
      id: "catalog",
      label: "Cardapio publicado",
      description: "Categorias e produtos ativos para receber pedidos reais.",
      href: "/admin/produtos",
      completed: catalog.activeCategories > 0 && catalog.products > 0,
      tone:
        catalog.activeCategories > 0 && catalog.products > 0
          ? "ready"
          : "attention",
    },
    {
      id: "orders",
      label: "Primeiro pedido realizado",
      description: "Validacao real de ponta a ponta na operacao da loja.",
      href: "/admin/pedidos",
      completed: hasOrders,
      tone: hasOrders ? "ready" : "pending",
    },
  ];

  const completed = items.filter((item) => item.completed).length;

  return {
    completed,
    total: items.length,
    progressPercent: Math.round((completed / items.length) * 100),
    items,
  };
}

export async function getAdminConfigurationHubSnapshot(
  supabase: SupabaseClient<Database>,
  storeId: string,
) {
  const [
    store,
    summary,
    bridges,
    latestPrintedLogResult,
    latestFailedLogResult,
    latestPaidPixResult,
    pendingPixCountResult,
    paidPixCountResult,
    download,
  ] =
    await Promise.all([
      getStoreSettingsSnapshot(supabase, storeId),
      getAdminDashboardSummary(supabase, storeId),
      listStorePrintBridgeStatuses(supabase, storeId),
      supabase
        .from("order_print_logs")
        .select("*")
        .eq("store_id", storeId)
        .eq("status", "printed")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("order_print_logs")
        .select("*")
        .eq("store_id", storeId)
        .eq("status", "failed")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("payments")
        .select("paid_at")
        .eq("store_id", storeId)
        .eq("provider", "mercadopago")
        .eq("method", "pix")
        .eq("status", "paid")
        .order("paid_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("payments")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("provider", "mercadopago")
        .eq("method", "pix")
        .in("status", ["pending", "authorized"]),
      supabase
        .from("payments")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeId)
        .eq("provider", "mercadopago")
        .eq("method", "pix")
        .eq("status", "paid"),
      getPrintBridgeDownloadSnapshot(),
    ]);

  const primaryBridge = bridges[0] ?? null;
  const latestPrintedLog = latestPrintedLogResult.data ?? null;
  const latestFailedLog = latestFailedLogResult.data ?? null;
  const recentOrder = summary.recentOrders[0] ?? null;
  const lastSuccessfulPaymentAt = latestPaidPixResult.data?.paid_at ?? null;
  const pendingPixCount = pendingPixCountResult.count ?? 0;
  const paidPixCount = paidPixCountResult.count ?? 0;

  const payment = buildPaymentSummary({
    lastSuccessfulPaymentAt,
    pendingPixCount,
    paidPixCount,
  });
  const printing = buildPrintingSummary({
    hasDownload: Boolean(download),
    bridge: primaryBridge,
    latestPrintedLog,
    latestFailedLog,
  });
  const communication = buildCommunicationSummary(store, recentOrder);
  const operations = buildOperationsSummary(store);
  const checklist = buildChecklist({
    store,
    payment,
    printing,
    communication,
    catalog: {
      activeCategories: summary.activeCategories,
      products: summary.products,
    },
    hasOrders: summary.recentOrders.length > 0,
  });

  return {
    store,
    payment,
    printing,
    communication,
    operations,
    downloads: {
      hasArtifact: Boolean(download),
      version: download?.version ?? null,
      href: download?.artifact.href ?? null,
      publishedAt: download?.publishedAt ?? null,
    },
    checklist,
    catalog: {
      categories: summary.categories,
      activeCategories: summary.activeCategories,
      products: summary.products,
      featuredProducts: summary.featuredProducts,
    },
    orders: {
      hasOrders: summary.recentOrders.length > 0,
      recentOrder,
    },
  } satisfies AdminConfigurationHubSnapshot;
}
