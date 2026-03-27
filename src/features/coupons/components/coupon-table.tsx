import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { CouponRowWithStats } from "@/services/coupon-service";

import { CouponStatusForm } from "@/features/coupons/components/coupon-status-form";

interface CouponTableProps {
  coupons: CouponRowWithStats[];
  editId?: string;
}

function getDiscountLabel(coupon: CouponRowWithStats) {
  if (coupon.discount_type === "percentage") {
    return `${coupon.discount_value}%`;
  }

  return formatCurrency(coupon.discount_value);
}

export function CouponTable({ coupons, editId }: CouponTableProps) {
  if (coupons.length === 0) {
    return (
      <EmptyState
        title="Nenhum cupom cadastrado ainda."
        description="Crie a primeira campanha para ativacao, recompra ou janela promocional."
      />
    );
  }

  return (
    <section className="workspace-table-shell overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border/70 px-6 py-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Cupons
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            Campanhas ativas da loja
          </h2>
          <div className="flex flex-wrap gap-2">
            <span className="metric-chip">{coupons.length} campanhas</span>
            <span className="metric-chip">
              {coupons.filter((coupon) => coupon.is_active).length} ativas
            </span>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/cupons?novo=1">Novo cupom</Link>
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-background/60 text-xs tracking-[0.18em] text-muted-foreground uppercase">
            <tr>
              <th className="px-6 py-4 font-medium">Cupom</th>
              <th className="px-6 py-4 font-medium">Desconto</th>
              <th className="px-6 py-4 font-medium">Minimo</th>
              <th className="px-6 py-4 font-medium">Uso</th>
              <th className="px-6 py-4 font-medium">Validade</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Acoes</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => {
              const isEditing = editId === coupon.id;

              return (
                <tr
                  key={coupon.id}
                  className={`border-t border-border/70 align-top ${
                    isEditing ? "bg-brand-blue/6 dark:bg-white/4" : "hover:bg-background/34"
                  }`}
                >
                  <td className="px-6 py-5">
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">{coupon.code}</p>
                      <p className="text-sm text-foreground/80">{coupon.title}</p>
                      <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                        {coupon.description ?? "Sem descricao adicional."}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm text-foreground">
                    {getDiscountLabel(coupon)}
                  </td>
                  <td className="px-6 py-5 text-sm text-foreground">
                    {formatCurrency(coupon.minimum_order_amount)}
                  </td>
                  <td className="px-6 py-5 text-sm text-muted-foreground">
                    {coupon.redeemed_count}
                    {coupon.usage_limit ? ` / ${coupon.usage_limit}` : " usos"}
                  </td>
                  <td className="px-6 py-5 text-sm text-muted-foreground">
                    {coupon.ends_at ? formatDateTime(coupon.ends_at) : "Sem data final"}
                  </td>
                  <td className="px-6 py-5">
                    <Badge
                      variant="outline"
                      className={
                        coupon.is_active
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-border/70 bg-background/60 text-muted-foreground"
                      }
                    >
                      {coupon.is_active ? "Ativo" : "Inativo"}
                    </Badge>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/cupons?edit=${coupon.id}`}>Editar</Link>
                      </Button>
                      <CouponStatusForm couponId={coupon.id} isActive={coupon.is_active} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
