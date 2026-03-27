import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { CartProvider } from "@/features/cart/cart-provider";
import { siteConfig } from "@/config/site";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider storeSlug={siteConfig.storeSlug}>
      <div className="site-layout min-h-screen">
        <Header />
        <main className="site-content">{children}</main>
        <Footer />
      </div>
    </CartProvider>
  );
}
