"use client";

import { Copy, KeyRound, Link2, Store, TimerReset } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface BridgeSetupCardProps {
  serverUrl: string;
  sharedToken: string | null;
  storeSlug: string;
  pollIntervalMs: number;
}

async function copyText(value: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(successMessage);
  } catch {
    toast.error("Nao foi possivel copiar agora.");
  }
}

function SetupRow({
  icon: Icon,
  label,
  value,
  copyLabel,
}: {
  icon: typeof Link2;
  label: string;
  value: string;
  copyLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-background/55 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          <Icon className="size-3.5" />
          {label}
        </div>
        <p className="mt-2 break-all font-mono text-sm text-foreground">{value}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={() => copyText(value, copyLabel)}
      >
        <Copy className="size-4" />
        Copiar
      </Button>
    </div>
  );
}

export function BridgeSetupCard({
  serverUrl,
  sharedToken,
  storeSlug,
  pollIntervalMs,
}: BridgeSetupCardProps) {
  const fullSetup = [
    `URL do servidor: ${serverUrl}`,
    `Token compartilhado: ${sharedToken ?? "Ainda nao configurado"}`,
    `Store slug: ${storeSlug}`,
    `Intervalo de polling: ${pollIntervalMs}`,
  ].join("\n");

  return (
    <Card className="workspace-stat-card border-border/60">
      <CardContent className="pt-6">
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Configuracao rapida
            </p>
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Copie estes dados para a bridge
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Abra o programa da bridge e cole as informacoes abaixo. Nao precisa editar arquivo.
            </p>
          </div>

          <div className="grid gap-3">
            <SetupRow
              icon={Link2}
              label="URL do servidor"
              value={serverUrl}
              copyLabel="URL copiada."
            />
            <SetupRow
              icon={KeyRound}
              label="Token compartilhado"
              value={sharedToken ?? "Ainda nao configurado"}
              copyLabel="Token copiado."
            />
            <SetupRow
              icon={Store}
              label="Store slug"
              value={storeSlug}
              copyLabel="Slug copiado."
            />
            <SetupRow
              icon={TimerReset}
              label="Intervalo de polling"
              value={String(pollIntervalMs)}
              copyLabel="Intervalo copiado."
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={() => copyText(fullSetup, "Dados da bridge copiados.")}
            >
              <Copy className="size-4" />
              Copiar tudo
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
