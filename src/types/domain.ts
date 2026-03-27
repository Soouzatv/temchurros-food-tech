import type { LucideIcon } from "lucide-react";

export type NavigationMatcher = "exact" | "prefix";

export interface NavigationItem {
  title: string;
  href: string;
  description: string;
  icon: LucideIcon;
  matcher?: NavigationMatcher;
  badge?: string;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

export type ProductAccent = "blue" | "gold" | "orange";

export interface Product {
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  prepTime: string;
  tags: string[];
  accent: ProductAccent;
  featured?: boolean;
}

export type OrderStatus =
  | "novo"
  | "confirmado"
  | "em-producao"
  | "pronto"
  | "em-rota"
  | "entregue"
  | "agendado"
  | "atrasado";

export interface OrderPreview {
  id: string;
  code: string;
  customerName: string;
  status: OrderStatus;
  channel: string;
  eta: string;
  total: number;
  items: string[];
  note?: string;
  address?: string;
  zone?: string;
  courier?: string;
}
