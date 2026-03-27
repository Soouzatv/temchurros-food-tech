import Link from "next/link";
import {
  AlertTriangle,
  Clock3,
  HardDriveDownload,
  MonitorCog,
  Power,
  Printer,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BridgeHealthBadge } from "@/features/printing/components/bridge-health-badge";
import { formatDateTime } from "@/lib/utils";
import type { StorePrintBridgeStatus } from "@/services/print-bridge-monitor-service";

export function BridgeHealthCard({
  bridge,
  actionHref,
  actionLabel,
}: {
  bridge: StorePrintBridgeStatus | null;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <Card className="workspace-stat-card border-border/60">
      <CardContent className="pt-6">
        {!bridge ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Bridge local
                </p>
                <h2 className="mt-2 font-heading text-lg font-semibold tracking-tight text-foreground">
                  Nenhum agente reportado
                </h2>
              </div>
              <span className="flex size-9 items-center justify-center rounded-lg border border-slate-400/18 bg-slate-400/10 text-slate-600 dark:text-slate-300">
                <HardDriveDownload className="size-4" />
              </span>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              A loja ainda nao recebeu heartbeat de nenhuma bridge. Instale o agente Windows,
              conclua o setup e deixe o app aberto para aparecer aqui.
            </p>
            {actionHref && actionLabel ? (
              <Button variant="outline" asChild>
                <Link href={actionHref}>{actionLabel}</Link>
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Bridge local
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                    {bridge.machineName ?? bridge.bridgeId}
                  </h2>
                  <BridgeHealthBadge tone={bridge.healthTone} />
                </div>
              </div>
              <span className="flex size-9 items-center justify-center rounded-lg border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-white">
                <MonitorCog className="size-4" />
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Ultima atividade
                </p>
                <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                  <Clock3 className="size-4 text-muted-foreground" />
                  {formatDateTime(bridge.lastSeenAt)}
                </p>
              </div>

              <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Impressora
                </p>
                <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                  <Printer className="size-4 text-muted-foreground" />
                  {bridge.printerName ?? "Nao selecionada"}
                </p>
              </div>

              <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Auto print
                </p>
                <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                  <Power className="size-4 text-muted-foreground" />
                  {bridge.autoPrintEnabled ? "Ativo" : "Inativo"}
                </p>
              </div>

              <div className="rounded-lg border border-border/70 bg-background/55 px-4 py-4">
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Versao
                </p>
                <p className="mt-2 text-sm font-medium text-foreground">
                  {bridge.appVersion ?? "Nao informada"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm leading-6 text-muted-foreground">
                {bridge.connectionMessage ?? "Bridge operacional conectado ao backend da loja."}
              </p>
              {bridge.lastError ? (
                <div className="rounded-lg border border-rose-500/22 bg-rose-500/8 px-4 py-4 text-sm leading-6 text-rose-800 dark:text-rose-200">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <AlertTriangle className="size-4" />
                    Falha recente
                  </span>
                  <p className="mt-2">{bridge.lastError}</p>
                </div>
              ) : null}
            </div>

            {actionHref && actionLabel ? (
              <Button variant="outline" asChild>
                <Link href={actionHref}>{actionLabel}</Link>
              </Button>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
