import type { Product } from "@/types/domain";

export const heroMetrics = [
  { value: "13", label: "rotas ja modeladas para o produto" },
  { value: "mobile-first", label: "navegacao pensada para venda rapida" },
  { value: "Supabase-ready", label: "camada preparada para dados e autenticacao" },
];

export const heroWorkflow = [
  "Cardapio com destaque para produtos premium e combos de alta margem.",
  "Checkout pronto para conectar pagamentos, cupons e CRM proprio.",
  "Backoffice com visao viva de pedidos, cozinha, entregas e financeiro.",
];

export const platformPillars = [
  {
    title: "Frente de venda com apetite visual",
    description:
      "Home, cardapio e checkout desenhados para comunicar marca premium sem perder velocidade de conversao.",
  },
  {
    title: "Operacao centralizada",
    description:
      "Pedidos, cozinha e entregas compartilham o mesmo ritmo visual, reduzindo atrito entre atendimento e producao.",
  },
  {
    title: "Arquitetura que aguenta evolucao real",
    description:
      "Stack enxuta, App Router, TypeScript e estrutura preparada para autenticacao, dados e automacoes futuras.",
  },
];

export const architectureHighlights = [
  "Tokens visuais proprietarios com contraste alto e leitura forte.",
  "Componentes reutilizaveis para paginas publicas e areas operacionais.",
  "Layout responsivo com shells separados para jornada de venda e backoffice.",
  "Base pronta para conectar banco, auth e storage com Supabase.",
];

export const menuCategories = [
  {
    slug: "classicos",
    name: "Classicos de fluxo rapido",
    description: "Receitas pensadas para alto giro e consistencia na producao.",
  },
  {
    slug: "premium",
    name: "Linha assinatura",
    description: "Sabores com margem mais alta e apresentacao de vitrine.",
  },
  {
    slug: "combos",
    name: "Combos de conversao",
    description: "Bundles para elevar ticket medio sem poluir a jornada.",
  },
  {
    slug: "bebidas",
    name: "Bebidas autorais",
    description: "Complementos frios para fechar experiencia de marca.",
  },
];

export const featuredProducts: Product[] = [
  {
    slug: "brasa-paulista",
    name: "Brasa Paulista",
    category: "Linha assinatura",
    description:
      "Massa dourada, doce de leite de cozimento lento e finalizacao com crocante de amendoim torrado.",
    price: 24.9,
    prepTime: "8 min",
    tags: ["Mais pedido", "Alto ticket"],
    accent: "gold",
    featured: true,
  },
  {
    slug: "nuvem-de-leite",
    name: "Nuvem de Leite",
    category: "Classicos",
    description:
      "Churros leve com recheio de leite ninho e cobertura fina de acucar tostado.",
    price: 18.9,
    prepTime: "6 min",
    tags: ["Fluxo rapido", "Baixa friccao"],
    accent: "blue",
  },
  {
    slug: "tem-prime-box",
    name: "Tem Prime Box",
    category: "Combos",
    description:
      "Trio de sabores assinatura com bebida autoral gelada para compartilhamento premium.",
    price: 49.9,
    prepTime: "10 min",
    tags: ["Combo", "Compartilhavel"],
    accent: "orange",
    featured: true,
  },
  {
    slug: "espresso-caramelado",
    name: "Espresso Caramelado",
    category: "Bebidas autorais",
    description:
      "Cafe gelado com caramelo leve e toque citrico para equilibrar os doces da linha premium.",
    price: 14.9,
    prepTime: "4 min",
    tags: ["Upsell", "Refrescante"],
    accent: "blue",
  },
  {
    slug: "aveludado-da-casa",
    name: "Aveludado da Casa",
    category: "Linha assinatura",
    description:
      "Ganache de avela com finalizacao dourada, criado para vitrines e campanhas sazonais.",
    price: 26.9,
    prepTime: "9 min",
    tags: ["Premium", "Campanha"],
    accent: "gold",
  },
  {
    slug: "dupla-metrica",
    name: "Dupla Metrica",
    category: "Combos",
    description:
      "Dois churros de sabores complementares com foco em conversao de horario de pico.",
    price: 34.9,
    prepTime: "8 min",
    tags: ["Ticket medio", "Hora do rush"],
    accent: "orange",
  },
];
