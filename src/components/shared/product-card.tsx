import { Clock3, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types/domain";

const accentMap = {
  blue: {
    glow: "from-brand-blue/16 via-brand-blue/10 to-transparent",
    chip: "border-brand-blue/25 bg-brand-blue/10 text-brand-blue dark:bg-brand-blue/20 dark:text-white",
  },
  gold: {
    glow: "from-brand-yellow/24 via-brand-gold/14 to-transparent",
    chip: "border-brand-yellow/35 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow",
  },
  orange: {
    glow: "from-brand-orange/20 via-brand-orange/10 to-transparent",
    chip: "border-brand-orange/30 bg-brand-orange/12 text-brand-orange dark:bg-brand-orange/20",
  },
} as const;

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const accent = accentMap[product.accent];

  return (
    <Card className="surface-panel relative h-full overflow-hidden border-border/60">
      <div className={`absolute inset-x-0 top-0 h-28 bg-linear-to-b ${accent.glow}`} />
      <CardContent className="relative flex h-full flex-col gap-5 pt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={accent.chip}>
                {product.category}
              </Badge>
              {product.featured ? (
                <Badge variant="outline" className="border-border/70 bg-background/60">
                  <Sparkles />
                  assinatura
                </Badge>
              ) : null}
            </div>
            <div className="space-y-1">
              <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                {product.name}
              </h3>
              <p className="text-sm leading-7 text-muted-foreground">{product.description}</p>
            </div>
          </div>
          <span className="font-heading text-2xl font-semibold text-foreground">
            {formatCurrency(product.price)}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-2 text-xs font-medium text-muted-foreground">
            <Clock3 className="size-3.5" />
            preparo {product.prepTime}
          </span>
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border/70 bg-background/60 px-3 py-2 text-xs font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
