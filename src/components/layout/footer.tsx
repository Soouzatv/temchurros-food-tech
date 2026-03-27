import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";

import { Logo } from "@/components/branding/logo";
import { Button } from "@/components/ui/button";
import { marketingNavigation, workspaceNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="site-footer-shell">
      <div className="page-shell py-10">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
          <section className="site-grid-shell p-6">
            <div className="space-y-4">
              <Logo />
              <div className="space-y-3">
                <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
                  Plataforma TemChurros
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                  Vendas, checkout e operacao no mesmo produto.
                </h2>
                <p className="max-w-xl text-sm leading-7 text-muted-foreground">
                  O projeto segue conectado ao Supabase, com catalogo real, carrinho,
                  pedidos, acompanhamento e backoffice operacional.
                </p>
              </div>
              <Button asChild className="bg-brand-yellow text-brand-ink hover:bg-brand-gold">
                <Link href={siteConfig.secondaryCta.href}>
                  Abrir operacao
                  <ArrowUpRight />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/downloads/bridge-local">
                  Baixar bridge Windows
                  <Download />
                </Link>
              </Button>
            </div>
          </section>

          <section className="site-grid-shell p-6">
            <div className="space-y-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
                Jornada publica
              </p>
              <div className="space-y-2">
                {marketingNavigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <span className="block font-medium text-foreground">{item.title}</span>
                    <span className="mt-1 block text-xs leading-6">{item.description}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="site-grid-shell p-6">
            <div className="space-y-4">
              <p className="text-[0.68rem] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
                Workspace
              </p>
              <div className="space-y-2">
                {workspaceNavigation.flatMap((group) => group.items).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <span className="block font-medium text-foreground">{item.title}</span>
                    <span className="mt-1 block text-xs leading-6">{item.description}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-border/70 pt-5 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>{siteConfig.slogan}</p>
          <p>{siteConfig.supportEmail}</p>
        </div>
      </div>
    </footer>
  );
}
