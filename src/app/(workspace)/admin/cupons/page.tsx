import { AdminFormDrawer } from "@/components/shared/admin-form-drawer";
import Link from "next/link";

import { CouponForm } from "@/features/coupons/components/coupon-form";
import { CouponTable } from "@/features/coupons/components/coupon-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { readSearchParam } from "@/lib/db/search-params";
import { getServerClient } from "@/lib/supabase/server";
import { getCouponById, listCouponsByStore } from "@/services/coupon-service";

export default async function AdminCouponsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireWorkspaceAdmin();
  const supabase = await getServerClient();
  const resolvedSearchParams = await searchParams;
  const editId = readSearchParam(resolvedSearchParams.edit);
  const createMode = readSearchParam(resolvedSearchParams.novo) === "1";
  const isDrawerOpen = createMode || Boolean(editId);

  const [coupons, editingCoupon] = await Promise.all([
    listCouponsByStore(supabase, admin.store.id),
    editId ? getCouponById(supabase, editId, admin.store.id) : null,
  ]);

  const stats = [
    {
      label: "Cupons totais",
      value: coupons.length,
      detail: "Campanhas cadastradas para a loja atual.",
    },
    {
      label: "Cupons ativos",
      value: coupons.filter((coupon) => coupon.is_active).length,
      detail: "Disponiveis para validacao no checkout.",
    },
    {
      label: "Resgates",
      value: coupons.reduce((total, coupon) => total + coupon.redeemed_count, 0),
      detail: "Usos confirmados em pedidos nao cancelados.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cupons"
        title="Campanhas reais ligadas ao checkout e ao historico de pedidos."
        description="Os cupons agora podem ser criados, editados, ativados e desativados com regras reais de validade, minimo de pedido e limite de uso."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/checkout">Testar checkout</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/cupons?novo=1">Novo cupom</Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 lg:grid-cols-3">
        {stats.map((item) => (
          <Card key={item.label} className="workspace-stat-card border-border/60">
            <CardContent className="pt-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                {item.label}
              </p>
              <p className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground">
                {item.value}
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <CouponTable coupons={coupons} editId={editId} />

      <AdminFormDrawer
        open={isDrawerOpen}
        closeHref="/admin/cupons"
        title={editingCoupon ? `Editar ${editingCoupon.code}` : "Novo cupom"}
        description={
          editingCoupon
            ? "Atualize regras da campanha sem espremer a tabela principal."
            : "Crie uma nova campanha promocional em uma sobreposicao ampla, mais limpa e mais fiel ao comportamento do painel."
        }
      >
        <CouponForm
          initialCoupon={editingCoupon}
          variant="drawer"
          closeHref="/admin/cupons"
        />
      </AdminFormDrawer>
    </div>
  );
}
