import Link from "next/link";
import {
  Download,
  FileCode2,
  HardDriveDownload,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BridgeHealthCard } from "@/features/printing/components/bridge-health-card";
import { BridgeSetupCard } from "@/features/printing/components/bridge-setup-card";
import { buildPrintDiagnosticHref } from "@/features/orders/print";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatDateTime } from "@/lib/utils";
import { getPrintBridgeDownloadSnapshot } from "@/services/print-bridge-download-service";
import { listStorePrintBridgeStatuses } from "@/services/print-bridge-monitor-service";

const setupSteps = [
  "Baixe o executavel Windows e abra o programa no computador da loja.",
  "Preencha URL do servidor, token da bridge, store slug e polling direto na interface.",
  "Salve a configuracao e rode o teste de conexao para validar o acesso ao backend.",
  "Atualize a lista de impressoras, selecione a impressora termica e rode o teste de impressao.",
  "Ative o auto print e mantenha o app aberto para consumir `/api/printing/jobs` e reportar heartbeat.",
];

export default async function AdminDownloadsPage() {
  const admin = await requireWorkspaceAdmin();
  const supabase = getAdminClient();
  const [download, bridges] = await Promise.all([
    getPrintBridgeDownloadSnapshot(),
    listStorePrintBridgeStatuses(supabase, admin.store.id),
  ]);
  const serverUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://seu-dominio.com";
  const sharedToken = process.env.PRINT_BRIDGE_SHARED_TOKEN?.trim() || null;
  const pollIntervalMs = 10000;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Downloads"
        title="Bridge local Windows para impressao automatica da loja."
        description="Baixe o agente local, acompanhe o status da bridge e valide a instalacao da impressora termica da operacao."
        actions={
          download ? (
            <>
              <Button variant="outline" asChild>
                <Link href="/admin/configuracoes">Voltar para configuracoes</Link>
              </Button>
              <Button asChild>
                <a href={download.artifact.href} download>
                  Baixar bridge
                  <Download className="size-4" />
                </a>
              </Button>
            </>
          ) : undefined
        }
      />

      {!download ? (
        <EmptyState
          title="Nenhum build do bridge foi publicado ainda."
          description="Gere o executavel do Windows e publique o artefato para liberar a area de download no painel."
        />
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <span className="flex size-10 items-center justify-center rounded-lg border border-brand-yellow/22 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                    <HardDriveDownload className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Build disponivel
                    </p>
                    <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                      v{download.version}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {download.platform} - {download.artifact.sizeLabel}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <span className="flex size-10 items-center justify-center rounded-lg border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-white">
                    <Workflow className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Publicacao
                    </p>
                    <h2 className="mt-2 font-heading text-xl font-semibold tracking-tight text-foreground">
                      {formatDateTime(download.publishedAt)}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      Artefato sincronizado para a area de download do painel.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="workspace-stat-card border-border/60">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <span className="flex size-10 items-center justify-center rounded-lg border border-emerald-500/24 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Integridade
                    </p>
                    <h2 className="mt-2 font-heading text-lg font-semibold tracking-tight text-foreground">
                      SHA-256 disponivel
                    </h2>
                    <p className="mt-3 break-all font-mono text-xs leading-6 text-muted-foreground">
                      {download.artifact.sha256}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 2xl:grid-cols-2">
            <BridgeHealthCard bridge={bridges[0] ?? null} actionHref="/admin" actionLabel="Voltar para o painel" />

            <BridgeSetupCard
              serverUrl={serverUrl}
              sharedToken={sharedToken}
              storeSlug={admin.store.slug}
              pollIntervalMs={pollIntervalMs}
            />
          </section>

          <section className="grid gap-4">
            <Card className="workspace-table-shell border-border/60">
              <CardContent className="pt-6">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Diagnostico
                    </p>
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                      Testes tecnicos de impressao
                    </h2>
                    <p className="text-sm leading-6 text-muted-foreground">
                      Use estes testes para descobrir se o problema esta no texto, no QR ou no
                      cupom completo antes de reativar o auto print.
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      Primeiro teste pelo navegador. Depois use o botao <strong>Testar impressao</strong> na bridge e compare o resultado fisico.
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-lg border border-border/70 bg-background/55 p-4">
                      <div className="space-y-3">
                        <div>
                          <p className="font-medium text-foreground">Cupom minimo</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Somente texto simples, sem QR e sem dados complexos.
                          </p>
                        </div>
                        <Button variant="outline" asChild>
                          <Link href={buildPrintDiagnosticHref("minimal", { autoPrint: true })} target="_blank">
                            Imprimir minimo
                          </Link>
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-border/70 bg-background/55 p-4">
                      <div className="space-y-3">
                        <div>
                          <p className="font-medium text-foreground">Cupom com QR</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Mesmo cupom de teste, mas incluindo o QR em PNG/base64.
                          </p>
                        </div>
                        <Button variant="outline" asChild>
                          <Link href={buildPrintDiagnosticHref("qr", { autoPrint: true })} target="_blank">
                            Imprimir com QR
                          </Link>
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-border/70 bg-background/55 p-4">
                      <div className="space-y-3">
                        <div>
                          <p className="font-medium text-foreground">Cupom completo</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Teste completo do layout termico com secoes, itens e QR.
                          </p>
                        </div>
                        <Button asChild>
                          <Link href={buildPrintDiagnosticHref("full", { autoPrint: true })} target="_blank">
                            Imprimir completo
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4">
            <Card className="workspace-table-shell border-border/60">
              <CardContent className="pt-6">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Arquivos
                    </p>
                    <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                      Pacote do bridge local
                    </h2>
                  </div>

                  <div className="grid gap-3">
                    <div className="rounded-lg border border-border/70 bg-background/55 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{download.artifact.fileName}</p>
                          <p className="text-sm text-muted-foreground">
                            Executavel portatil para Windows com interface local e auto print.
                          </p>
                        </div>
                        <Button asChild>
                          <a href={download.artifact.href} download>
                            Baixar .exe
                            <Download className="size-4" />
                          </a>
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-border/70 bg-background/55 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{download.envExample.fileName}</p>
                          <p className="text-sm text-muted-foreground">
                            Modelo de configuracao local do bridge para URL, token e store.
                          </p>
                        </div>
                        <Button variant="outline" asChild>
                          <a href={download.envExample.href} download>
                            Baixar .env
                            <FileCode2 className="size-4" />
                          </a>
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-border/70 bg-background/55 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{download.readme.fileName}</p>
                          <p className="text-sm text-muted-foreground">
                            Guia rapido do bridge com build, instalacao e operacao.
                          </p>
                        </div>
                        <Button variant="outline" asChild>
                          <a href={download.readme.href} download>
                            Baixar guia
                            <Download className="size-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="workspace-table-shell border-border/60">
            <CardContent className="pt-6">
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Como instalar
                  </p>
                  <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                    Checklist de implantacao na loja
                  </h2>
                </div>

                <div className="grid gap-3">
                  {setupSteps.map((step, index) => (
                    <div
                      key={step}
                      className="flex items-start gap-4 rounded-lg border border-border/70 bg-background/55 px-4 py-4"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-yellow/30 bg-brand-yellow/12 font-semibold text-brand-ink dark:text-brand-yellow">
                        {index + 1}
                      </span>
                      <p className="text-sm leading-6 text-muted-foreground">{step}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-dashed border-border/70 bg-background/45 px-4 py-4 text-sm leading-6 text-muted-foreground">
                  O executavel publicado e portatil e pode ser usado imediatamente na operacao.
                  Como ele ainda nao esta code-signed, o Windows pode exibir um aviso de
                  confianca na primeira abertura.
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
