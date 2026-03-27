"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  Loader2,
  QrCode,
  RotateCw,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { syncOrderPaymentStatusAction } from "@/actions/payments";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge } from "@/features/orders/components/payment-status-badge";
import type { OrderPaymentSnapshot } from "@/features/orders/types";
import { getPaymentMethodLabel } from "@/features/orders/utils";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface PixPaymentPanelProps {
  orderId: string;
  orderCode: string;
  payment: OrderPaymentSnapshot;
  autoOpen?: boolean;
}

const pendingStatuses = new Set(["pending", "authorized"]);

function formatRemainingTime(remainingMs: number | null) {
  if (remainingMs === null) {
    return "Sem prazo";
  }

  if (remainingMs <= 0) {
    return "Expirado";
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function PixPaymentPanel({
  orderId,
  orderCode,
  payment,
  autoOpen = false,
}: PixPaymentPanelProps) {
  const router = useRouter();
  const [isSyncing, startSyncTransition] = useTransition();
  const [isQrPopupManuallyOpen, setIsQrPopupManuallyOpen] = useState(false);
  const [dismissedAutoPopup, setDismissedAutoPopup] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!pendingStatuses.has(payment.status)) {
      return;
    }

    const intervalId = window.setInterval(() => {
      router.refresh();
    }, 5000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [payment.status, router]);

  useEffect(() => {
    if (!pendingStatuses.has(payment.status) || !payment.expiresAt) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [payment.expiresAt, payment.status]);

  async function handleCopyPixCode() {
    const pixCopyPaste = payment.pixCopyPaste ?? payment.qrCode;

    if (!pixCopyPaste) {
      toast.error("O codigo Pix ainda nao esta disponivel.");
      return;
    }

    try {
      await navigator.clipboard.writeText(pixCopyPaste);
      toast.success("Codigo Pix copiado.");
    } catch {
      toast.error("Nao foi possivel copiar o codigo Pix agora.");
    }
  }

  async function handleManualSync() {
    startSyncTransition(async () => {
      const response = await syncOrderPaymentStatusAction(orderId);

      if (response.status === "success") {
        toast.success(response.message);
        router.refresh();
        return;
      }

      toast.error(response.message);
    });
  }

  const qrImage = payment.qrCodeBase64
    ? `data:image/png;base64,${payment.qrCodeBase64}`
    : null;
  const waitingForPix = pendingStatuses.has(payment.status);
  const remainingMs = useMemo(() => {
    if (!payment.expiresAt) {
      return null;
    }

    return Math.max(new Date(payment.expiresAt).getTime() - nowMs, 0);
  }, [nowMs, payment.expiresAt]);
  const remainingTimeLabel = useMemo(() => formatRemainingTime(remainingMs), [remainingMs]);
  const isExpired = waitingForPix && remainingMs !== null && remainingMs <= 0;
  const isQrPopupOpen =
    waitingForPix &&
    (isQrPopupManuallyOpen || (autoOpen && !dismissedAutoPopup));

  function handleOpenQrPopup() {
    setIsQrPopupManuallyOpen(true);
  }

  function handleCloseQrPopup() {
    setIsQrPopupManuallyOpen(false);
    setDismissedAutoPopup(true);
  }

  return (
    <>
      {isQrPopupOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-[28px] border border-border/70 bg-background shadow-2xl">
            <button
              type="button"
              onClick={handleCloseQrPopup}
              className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-border/70 bg-background/85 text-muted-foreground transition hover:text-foreground"
              aria-label="Fechar popup Pix"
            >
              <X className="size-4" />
            </button>

            <div className="space-y-5 p-6 sm:p-7">
              <div className="space-y-2">
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Pix para pagamento
                </p>
                <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                  Pague o pedido {orderCode}
                </h3>
              </div>

              <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-border/70 bg-muted/25 p-4">
                  {qrImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrImage}
                      alt={`QR Code Pix do pedido ${orderCode}`}
                      className="size-full max-h-[192px] max-w-[192px] rounded-xl border border-border/70 bg-white object-contain p-3"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
                      <Loader2 className="size-6 animate-spin" />
                      Gerando QR Code Pix
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-brand-yellow/20 bg-brand-yellow/10 px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                          Tempo restante
                        </p>
                        <p className="mt-2 font-heading text-3xl font-semibold text-foreground">
                          {remainingTimeLabel}
                        </p>
                      </div>
                      <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-brand-yellow/25 bg-background/70 text-brand-ink dark:text-brand-yellow">
                        <Clock3 className="size-5" />
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {isExpired
                        ? "O tempo de pagamento terminou. Gere um novo Pix para continuar."
                        : "Este QR Code fica disponivel por 5 minutos a partir da criacao do pagamento."}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/70 bg-background px-4 py-4">
                    <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                      Codigo copia e cola
                    </p>
                    <p className="mt-3 break-all font-mono text-sm leading-7 text-foreground">
                      {payment.pixCopyPaste ?? payment.qrCode ?? "Aguardando retorno do Mercado Pago."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      onClick={handleCopyPixCode}
                      disabled={!payment.pixCopyPaste && !payment.qrCode}
                      className="bg-brand-yellow text-brand-ink hover:bg-brand-gold"
                    >
                      <Copy className="size-4" />
                      Copiar Pix
                    </Button>

                    {waitingForPix ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleManualSync}
                        disabled={isSyncing}
                      >
                        {isSyncing ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <RotateCw className="size-4" />
                        )}
                        {isSyncing ? "Atualizando..." : "Atualizar status"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="site-grid-shell p-6">
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Pagamento
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
                {getPaymentMethodLabel(payment.method)} do pedido {orderCode}
              </h2>
            </div>
            <PaymentStatusBadge status={payment.status} />
          </div>

          <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
            <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-border/70 bg-muted/25 p-4">
              {qrImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrImage}
                  alt={`QR Code Pix do pedido ${orderCode}`}
                  className="size-full max-h-[188px] max-w-[188px] rounded-lg border border-border/70 bg-white object-contain p-3"
                />
              ) : waitingForPix ? (
                <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
                  <Loader2 className="size-6 animate-spin" />
                  Gerando QR Code Pix
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
                  <QrCode className="size-6" />
                  QR Code nao disponivel
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-background px-4 py-4">
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  Copia e cola
                </p>
                <p className="mt-3 break-all font-mono text-sm leading-7 text-foreground">
                  {payment.pixCopyPaste ?? payment.qrCode ?? "Aguardando retorno do Mercado Pago."}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/25 px-4 py-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Valor
                  </p>
                  <p className="mt-3 font-heading text-2xl font-semibold text-foreground">
                    {formatCurrency(payment.amount)}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/25 px-4 py-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Expiracao
                  </p>
                  <p className="mt-3 text-sm font-medium text-foreground">
                    {payment.expiresAt ? formatDateTime(payment.expiresAt) : "Sem prazo informado"}
                  </p>
                  {waitingForPix ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Tempo restante: <span className="font-semibold text-foreground">{remainingTimeLabel}</span>
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={handleCopyPixCode}
                  disabled={!payment.pixCopyPaste && !payment.qrCode}
                  className="bg-brand-yellow text-brand-ink hover:bg-brand-gold"
                >
                  <Copy className="size-4" />
                  Copiar Pix
                </Button>

                {waitingForPix ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleOpenQrPopup}
                  >
                    <QrCode className="size-4" />
                    Abrir QR em destaque
                  </Button>
                ) : null}

                {waitingForPix ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleManualSync}
                    disabled={isSyncing}
                  >
                    {isSyncing ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <RotateCw className="size-4" />
                    )}
                    {isSyncing ? "Atualizando..." : "Atualizar agora"}
                  </Button>
                ) : null}
                {payment.ticketUrl ? (
                  <Button variant="outline" asChild>
                    <a href={payment.ticketUrl} target="_blank" rel="noreferrer">
                      Abrir comprovante
                      <ExternalLink className="size-4" />
                    </a>
                  </Button>
                ) : null}
              </div>

              <div className="rounded-xl border border-border/70 bg-muted/20 px-4 py-4 text-sm leading-7 text-muted-foreground">
                {payment.status === "paid" ? (
                  <span className="inline-flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="size-4" />
                    Pagamento confirmado. O pedido ja foi liberado para a operacao.
                  </span>
                ) : isExpired ? (
                  <span className="font-medium text-rose-700 dark:text-rose-200">
                    O QR Code Pix expirou. Gere um novo pagamento para continuar.
                  </span>
                ) : (
                  <span>
                    Atualizamos o pagamento automaticamente enquanto o Pix estiver pendente.
                  </span>
                )}
                {payment.statusDetail ? <span> Detalhe: {payment.statusDetail}.</span> : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
