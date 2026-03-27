import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPinned, ReceiptText, ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { CheckoutExperience } from "@/features/checkout/components/checkout-experience";
import { formatCurrency } from "@/lib/utils";
import { getCheckoutContextBySlug } from "@/services/order-service";
import { getStorefrontCatalogBySlug } from "@/services/storefront-service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [catalog, checkoutContext] = await Promise.all([
    getStorefrontCatalogBySlug(siteConfig.storeSlug),
    getCheckoutContextBySlug(siteConfig.storeSlug),
  ]);

  if (!catalog || !checkoutContext) {
    notFound();
  }

  return (
    <div className="section-space">
      <div className="page-shell space-y-6">
        <PageHeader
          eyebrow="Checkout TemChurros"
          title="Revise o carrinho, informe os dados e gere o Pix do pedido."
          description="O checkout valida os dados da compra, cria o pedido e libera o pagamento em um fluxo unico."
          actions={
            <Button variant="outline" asChild>
              <Link href="/cardapio">Voltar ao cardapio</Link>
            </Button>
          }
        />

        <section className="grid gap-4 md:grid-cols-3">
          <div className="site-stat-card p-5">
            <ReceiptText className="size-5 text-brand-blue" />
            <p className="mt-4 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Pedido minimo
            </p>
            <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
              {formatCurrency(catalog.settings?.minimumOrderAmount ?? 0)}
            </p>
          </div>

          <div className="site-stat-card p-5">
            <MapPinned className="size-5 text-brand-blue" />
            <p className="mt-4 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Taxa base de entrega
            </p>
            <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
              {formatCurrency(checkoutContext.deliveryFeeEstimate)}
            </p>
          </div>

          <div className="site-stat-card p-5">
            <ShieldCheck className="size-5 text-brand-blue" />
            <p className="mt-4 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Processamento
            </p>
            <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
              No servidor
            </p>
          </div>
        </section>

        <CheckoutExperience
          storeName={catalog.store.name}
          settings={catalog.settings}
          featuredProducts={catalog.featuredProducts}
          deliveryFeeEstimate={checkoutContext.deliveryFeeEstimate}
        />
      </div>
    </div>
  );
}
