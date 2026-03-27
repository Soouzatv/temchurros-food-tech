import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  HardDriveDownload,
  LaptopMinimalCheck,
  ShieldCheck,
} from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { getPrintBridgeDownloadSnapshot } from "@/services/print-bridge-download-service";

const highlights = [
  "Deteccao de impressoras instaladas no Windows.",
  "Selecao de impressora padrao com teste de impressao.",
  "Auto print de pedidos ainda nao impressos via endpoint do sistema.",
  "Heartbeat operacional para o admin enxergar online/offline da loja.",
  "Confirmacao de sucesso e falha de impressao no backend.",
];

const setupSteps = [
  "Baixe o executavel Windows e abra o programa no computador da loja.",
  "Preencha a URL do sistema, o token da bridge, o store slug e o polling direto na interface.",
  "Salve a configuracao e rode o teste de conexao.",
  "Atualize a lista de impressoras, selecione a impressora termica e rode o teste de impressao.",
  "Ative o auto print e deixe o bridge aberto para consumir jobs e reportar heartbeat.",
];

export default async function PrintBridgeDownloadPage() {
  const download = await getPrintBridgeDownloadSnapshot();
  const serverUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://seu-dominio.com";

  return (
    <div className="page-shell py-8 md:py-10">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Bridge local"
          title="Download do agente Windows para auto print da operacao."
          description="Esta area publica concentra o instalador do bridge local da TemChurros, usado para detectar impressoras no Windows e imprimir pedidos automaticamente sem depender do navegador."
          actions={
            download ? (
              <>
                <Button variant="outline" asChild>
                  <Link href="/admin">
                    Abrir operacao
                    <ArrowUpRight />
                  </Link>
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
            title="O build publico da bridge ainda nao foi publicado."
            description="Assim que o instalador Windows for sincronizado no site, esta pagina passa a liberar o download do executavel, do arquivo de configuracao e do guia rapido."
            actionLabel="Abrir operacao"
            actionHref="/admin"
          />
        ) : (
          <>
            <section className="grid gap-4 lg:grid-cols-3">
              <Card className="surface-panel border-border/65">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-brand-yellow/24 bg-brand-yellow/12 text-brand-ink dark:text-brand-yellow">
                      <HardDriveDownload className="size-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Build disponivel
                      </p>
                      <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                        v{download.version}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {download.platform} - {download.artifact.sizeLabel}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="surface-panel border-border/65">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-white">
                      <LaptopMinimalCheck className="size-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Operacao
                      </p>
                      <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
                        Auto print local
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        Bridge separado do app web, pronto para conectar a impressora da loja.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="surface-panel border-border/65">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-emerald-500/24 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="size-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Publicacao
                      </p>
                      <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
                        {formatDateTime(download.publishedAt)}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        Hash SHA-256 disponivel para conferencia do artefato.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <Card className="surface-panel border-border/65">
                <CardContent className="pt-6">
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Arquivos disponiveis
                      </p>
                      <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                        Pacote de instalacao da bridge
                      </h2>
                    </div>

                    <div className="grid gap-3">
                      <div className="rounded-[1.5rem] border border-border/70 bg-background/55 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1">
                            <p className="font-medium text-foreground">{download.artifact.fileName}</p>
                            <p className="text-sm text-muted-foreground">
                              Executavel Windows para detectar impressoras e imprimir pedidos.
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

                      <div className="rounded-[1.5rem] border border-border/70 bg-background/55 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1">
                            <p className="font-medium text-foreground">{download.envExample.fileName}</p>
                            <p className="text-sm text-muted-foreground">
                              Modelo inicial de configuracao local do bridge.
                            </p>
                          </div>
                          <Button variant="outline" asChild>
                            <a href={download.envExample.href} download>
                              Baixar .env
                              <Download className="size-4" />
                            </a>
                          </Button>
                        </div>
                      </div>

                      <div className="rounded-[1.5rem] border border-border/70 bg-background/55 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1">
                            <p className="font-medium text-foreground">{download.readme.fileName}</p>
                            <p className="text-sm text-muted-foreground">
                              Guia rapido com setup, operacao e suporte.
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

                    <div className="rounded-[1.5rem] border border-dashed border-border/70 bg-background/45 px-4 py-4">
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Hash SHA-256
                      </p>
                      <p className="mt-3 break-all font-mono text-xs leading-6 text-muted-foreground">
                        {download.artifact.sha256}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="surface-panel border-border/65">
                <CardContent className="pt-6">
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        O que esse programa faz
                      </p>
                      <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                        Ponte local para Windows
                      </h2>
                    </div>

                    <div className="grid gap-3">
                      {highlights.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-3 rounded-[1.4rem] border border-border/70 bg-background/55 px-4 py-4"
                        >
                          <span className="mt-0.5 text-emerald-600 dark:text-emerald-300">
                            <CheckCircle2 className="size-4" />
                          </span>
                          <p className="text-sm leading-7 text-muted-foreground">{item}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-[1.5rem] border border-border/70 bg-slate-950 px-4 py-4 font-mono text-sm leading-7 text-slate-100">
                      <p>PRINT_BRIDGE_SERVER_URL={serverUrl}</p>
                      <p>PRINT_BRIDGE_SHARED_TOKEN=preencher-na-loja</p>
                      <p>PRINT_BRIDGE_STORE_SLUG=temchurros</p>
                      <p>PRINT_BRIDGE_POLL_INTERVAL_MS=10000</p>
                    </div>

                    <p className="text-sm leading-7 text-muted-foreground">
                      O arquivo `.env.local` virou opcional. Ele serve como preconfiguracao tecnica,
                      mas o setup completo pode ser feito pela interface do bridge no primeiro uso.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <Card className="surface-panel border-border/65">
              <CardContent className="pt-6">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      Como instalar
                    </p>
                    <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                      Checklist rapido de implantacao
                    </h2>
                  </div>

                  <div className="grid gap-3">
                    {setupSteps.map((step, index) => (
                      <div
                        key={step}
                        className="flex items-start gap-4 rounded-[1.4rem] border border-border/70 bg-background/55 px-4 py-4"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-yellow/30 bg-brand-yellow/12 font-semibold text-brand-ink dark:text-brand-yellow">
                          {index + 1}
                        </span>
                        <p className="text-sm leading-7 text-muted-foreground">{step}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-[1.5rem] border border-dashed border-border/70 bg-background/45 px-4 py-4 text-sm leading-7 text-muted-foreground">
                    O executavel publicado e portatil. Como ele ainda nao esta code-signed,
                    o Windows pode exibir um aviso de confianca na primeira abertura.
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
