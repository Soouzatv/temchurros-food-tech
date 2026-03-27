import {
  ChartNoAxesCombined,
  ChefHat,
  CircleDollarSign,
  Download,
  LayoutDashboard,
  MapPinned,
  PackageSearch,
  Percent,
  Settings2,
  ShoppingBag,
  SquareMenu,
  Users,
} from "lucide-react";

import type { NavigationGroup, NavigationItem } from "@/types/domain";

export const marketingNavigation: NavigationItem[] = [
  {
    title: "Inicio",
    href: "/",
    description: "Visao geral da plataforma",
    icon: LayoutDashboard,
    matcher: "exact",
  },
  {
    title: "Cardapio",
    href: "/cardapio",
    description: "Catalogo digital da TemChurros",
    icon: SquareMenu,
    matcher: "prefix",
  },
  {
    title: "Checkout",
    href: "/checkout",
    description: "Jornada de fechamento do pedido",
    icon: ShoppingBag,
    matcher: "prefix",
  },
  {
    title: "Acompanhar",
    href: "/acompanhar/TC-2401",
    description: "Rastreamento operacional do pedido",
    icon: PackageSearch,
    matcher: "prefix",
  },
];

export const workspaceNavigation: NavigationGroup[] = [
  {
    title: "Gestao",
    items: [
      {
        title: "Resumo",
        href: "/admin",
        description: "Painel executivo da operacao",
        icon: LayoutDashboard,
        matcher: "exact",
      },
      {
        title: "Pedidos",
        href: "/admin/pedidos",
        description: "Fila comercial em tempo real",
        icon: ShoppingBag,
        matcher: "prefix",
        badge: "Live",
      },
      {
        title: "Produtos",
        href: "/admin/produtos",
        description: "Mix, precos e posicionamento",
        icon: SquareMenu,
        matcher: "prefix",
      },
      {
        title: "Categorias",
        href: "/admin/categorias",
        description: "Curadoria do cardapio",
        icon: ChartNoAxesCombined,
        matcher: "prefix",
      },
      {
        title: "Clientes",
        href: "/admin/clientes",
        description: "Relacionamento e recorrencia",
        icon: Users,
        matcher: "prefix",
      },
      {
        title: "Cupons",
        href: "/admin/cupons",
        description: "Campanhas e incentivos",
        icon: Percent,
        matcher: "prefix",
      },
      {
        title: "Financeiro",
        href: "/admin/financeiro",
        description: "Receita, margem e repasses",
        icon: CircleDollarSign,
        matcher: "prefix",
      },
      {
        title: "Configuracoes",
        href: "/admin/configuracoes",
        description: "Branding, integracoes e estrutura",
        icon: Settings2,
        matcher: "prefix",
      },
      {
        title: "Downloads",
        href: "/admin/downloads",
        description: "Bridge local e instaladores",
        icon: Download,
        matcher: "prefix",
        badge: "Bridge",
      },
    ],
  },
  {
    title: "Operacao",
    items: [
      {
        title: "Cozinha",
        href: "/cozinha",
        description: "Producao e expedicao",
        icon: ChefHat,
        matcher: "prefix",
        badge: "Agora",
      },
      {
        title: "Entregas",
        href: "/entregas",
        description: "Rotas e distribuicao",
        icon: MapPinned,
        matcher: "prefix",
      },
    ],
  },
];
