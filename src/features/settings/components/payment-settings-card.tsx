"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { BadgeCheck, ExternalLink, Loader2, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  upsertStorePaymentSettingsAction,
  validateStorePaymentSettingsAction,
} from "@/actions/settings";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import {
  initialActionState,
  type ActionState,
} from "@/features/shared/action-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn, formatDateTime } from "@/lib/utils";
import type { StorePaymentSettingsSnapshot } from "@/services/store-payment-settings-service";

const selectClassName =
  "flex h-10 w-full rounded-md border border-border/70 bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface PaymentSettingsCardProps {
  initialSettings: StorePaymentSettingsSnapshot;
}

type PaymentSettingsFormValues = {
  pixEnabled: boolean;
  credentialMode: "global" | "store";
  publicKey?: string;
  accessToken?: string;
};

function getToneClassName(tone: StorePaymentSettingsSnapshot["statusTone"]) {
  if (tone === "ready") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (tone === "attention") {
    return "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow";
  }

  return "border-border/70 bg-background/60 text-muted-foreground";
}

export function PaymentSettingsCard({ initialSettings }: PaymentSettingsCardProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(
    upsertStorePaymentSettingsAction,
    initialActionState as ActionState<PaymentSettingsFormValues>,
  );
  const [isValidating, startValidation] = useTransition();
  const lastToastKey = useRef("");

  useEffect(() => {
    if (!state.message) {
      return;
    }

    const toastKey = `${state.status}:${state.message}`;

    if (lastToastKey.current === toastKey) {
      return;
    }

    lastToastKey.current = toastKey;

    if (state.status === "success") {
      toast.success(state.message);
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  const schemaPending = !initialSettings.schemaReady;
  const suggestStoreCredentials =
    !schemaPending &&
    !initialSettings.globalCredentialsConfigured &&
    initialSettings.canUseStoreCredentials;

  const values = useMemo(
    () => ({
      pixEnabled: Boolean(state.values?.pixEnabled ?? initialSettings.pixEnabled),
      credentialMode:
        state.values?.credentialMode ??
        (suggestStoreCredentials ? "store" : initialSettings.credentialMode),
      publicKey: String(state.values?.publicKey ?? initialSettings.publicKey ?? ""),
      accessToken: "",
    }),
    [initialSettings, state.values, suggestStoreCredentials],
  );

  const [pixEnabled, setPixEnabled] = useState(() => values.pixEnabled);
  const [credentialMode, setCredentialMode] = useState<"global" | "store">(
    () => values.credentialMode,
  );

  return (
    <Card id="pagamentos" className="workspace-stat-card border-border/60">
      <CardContent className="pt-5">
        <form action={formAction} className="space-y-5">
          <input type="hidden" name="pixEnabled" value={String(pixEnabled)} />
          <input type="hidden" name="credentialMode" value={credentialMode} />

          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Pagamentos
              </p>
              <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                Pix da loja
              </h2>
            </div>

            <span
              className={cn(
                "rounded-full border px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
                getToneClassName(initialSettings.statusTone),
              )}
            >
              {initialSettings.statusLabel}
            </span>
          </div>

          {schemaPending ? (
            <div className="rounded-lg border border-brand-yellow/35 bg-brand-yellow/12 px-4 py-4 text-sm leading-6 text-brand-ink dark:text-brand-yellow">
              <p className="font-medium text-foreground">
                Configuracao avancada de pagamentos aguardando atualizacao interna
              </p>
              <p className="mt-1">
                A loja continua usando a configuracao global atual da plataforma. Os campos de credencial por loja serao liberados assim que a atualizacao do banco for aplicada.
              </p>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <StatusBox
              label="Conexao"
              value={
                initialSettings.lastValidationStatus === "success"
                  ? "Conectada"
                  : initialSettings.connectionReady
                    ? "Pronta para validar"
                    : "Pendente"
              }
              detail={
                initialSettings.lastValidatedAt
                  ? `Ultima validacao em ${formatDateTime(initialSettings.lastValidatedAt)}`
                  : "Sem validacao recente"
              }
            />
            <StatusBox
              label="Webhook"
              value={
                initialSettings.webhookValidated
                  ? "Validado"
                  : initialSettings.webhookReady
                    ? "Pronto"
                    : "Pendente"
              }
              detail={
                initialSettings.webhookValidatedAt
                  ? `Fluxo automatico validado em ${formatDateTime(initialSettings.webhookValidatedAt)}`
                  : initialSettings.webhookUrl
                    ? initialSettings.webhookUrl
                    : "Endereco publico ainda nao configurado"
              }
            />
            <StatusBox
              label="Origem"
              value={
                initialSettings.usingGlobalCredentials
                  ? "Credencial da plataforma"
                  : "Credencial desta loja"
              }
              detail={
                initialSettings.usingGlobalCredentials
                  ? "A loja usa a integracao padrao da plataforma."
                  : "A loja usa uma credencial propria, salva com seguranca."
              }
            />
            <StatusBox
              label="Ultimo Pix"
              value={
                initialSettings.lastConfirmedPaymentAt
                  ? formatDateTime(initialSettings.lastConfirmedPaymentAt)
                  : "Nenhum confirmado"
              }
              detail={`${initialSettings.paidPixCount} pago(s) | ${initialSettings.pendingPixCount} aguardando`}
            />
          </div>

          <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-foreground">Pix ativo</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Desative se a loja nao puder receber pedidos com Pix agora.
                </p>
              </div>
              <Switch
                checked={pixEnabled}
                onCheckedChange={setPixEnabled}
                disabled={schemaPending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-credential-mode">Como esta loja vai se conectar</Label>
            <select
              id="payment-credential-mode"
              value={credentialMode}
              onChange={(event) =>
                setCredentialMode(event.target.value === "store" ? "store" : "global")
              }
              className={selectClassName}
              disabled={schemaPending}
            >
              <option value="global">Usar credencial da plataforma</option>
              <option
                value="store"
                disabled={!initialSettings.canUseStoreCredentials}
              >
                Usar credencial desta loja
              </option>
            </select>
            {suggestStoreCredentials ? (
              <p className="text-sm text-muted-foreground">
                A plataforma ainda nao conectou uma credencial global. Preencha abaixo os dados do Mercado Pago desta loja.
              </p>
            ) : null}
            {!initialSettings.canUseStoreCredentials ? (
              <p className="text-sm text-muted-foreground">
                O cofre seguro da plataforma ainda nao foi habilitado para credenciais por loja.
              </p>
            ) : null}
          </div>

          {credentialMode === "store" ? (
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="payment-public-key">Public Key</Label>
                <Input
                  id="payment-public-key"
                  name="publicKey"
                  defaultValue={values.publicKey}
                  className="h-10 rounded-md"
                  placeholder="APP_USR-..."
                  disabled={schemaPending}
                />
                <p className="text-sm text-muted-foreground">
                  Opcional para o Pix atual, mas util para futuras telas com SDK.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-access-token">Access Token</Label>
                <Input
                  id="payment-access-token"
                  name="accessToken"
                  type="password"
                  defaultValue={values.accessToken}
                  className="h-10 rounded-md"
                  placeholder={
                    initialSettings.accessTokenMasked
                      ? `${initialSettings.accessTokenMasked} salvo`
                      : "Cole o token da loja"
                  }
                  disabled={schemaPending}
                />
                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                  <LockKeyhole className="mt-0.5 size-4 shrink-0" />
                  <p>
                    O token completo nao volta para a tela depois de salvo. Se o campo ficar em branco, o token atual e mantido.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {credentialMode === "global" ? (
            <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Credencial global da plataforma</p>
              <p className="mt-2">
                {initialSettings.globalCredentialsConfigured
                  ? "A plataforma ja possui uma credencial pronta para esta loja."
                  : initialSettings.canUseStoreCredentials
                    ? "A plataforma ainda nao conectou a credencial global. Se preferir, troque para a credencial desta loja e preencha os dados do Mercado Pago."
                    : "A plataforma ainda nao conectou a credencial global do Mercado Pago."}
              </p>
              {initialSettings.accessTokenMasked ? (
                <p className="mt-2">Token salvo: {initialSettings.accessTokenMasked}</p>
              ) : null}
            </div>
          ) : null}

          {initialSettings.lastValidationMessage ? (
            <div
              className={cn(
                "rounded-lg border px-4 py-4 text-sm leading-6",
                initialSettings.lastValidationStatus === "success"
                  ? "border-emerald-500/25 bg-emerald-500/8 text-emerald-800 dark:text-emerald-200"
                  : schemaPending
                    ? "border-brand-yellow/35 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow"
                  : "border-rose-500/25 bg-rose-500/8 text-rose-800 dark:text-rose-200",
              )}
            >
              {initialSettings.lastValidationMessage}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  startValidation(async () => {
                    const result = await validateStorePaymentSettingsAction();

                    if (result.status === "success") {
                      toast.success(result.message);
                    } else {
                      toast.error(result.message);
                    }

                    router.refresh();
                  })
                }
                disabled={isValidating || schemaPending}
              >
                {isValidating ? <Loader2 className="animate-spin" /> : <BadgeCheck className="size-4" />}
                Validar conexao
              </Button>

              {initialSettings.webhookUrl ? (
                <Button variant="ghost" asChild>
                  <a href={initialSettings.webhookUrl} target="_blank" rel="noreferrer">
                    Ver webhook
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              ) : null}
            </div>

            <ActionSubmitButton
              idleLabel="Salvar pagamentos"
              pendingLabel="Salvando..."
              className="w-full sm:w-auto"
              disabled={schemaPending}
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function StatusBox({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 font-medium text-foreground">{value}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p>
    </div>
  );
}
