import type { OrderPreview, OrderStatus } from "@/types/domain";

export const dashboardMetrics = [
  {
    label: "Pedidos em curso",
    value: "28",
    detail: "Entre producao, retirada e entrega.",
  },
  {
    label: "Tempo medio de preparo",
    value: "7m 40s",
    detail: "Mantendo a janela ideal para pico de demanda.",
  },
  {
    label: "Ticket medio atual",
    value: "R$ 32,80",
    detail: "Combos e bebidas puxando margem.",
  },
  {
    label: "Recompra em 30 dias",
    value: "41%",
    detail: "Base recorrente em crescimento consistente.",
  },
];

export const liveOrders: OrderPreview[] = [
  {
    id: "PED-1042",
    code: "TC-2401",
    customerName: "Larissa Monteiro",
    status: "em-producao",
    channel: "App proprio",
    eta: "12 min",
    total: 49.9,
    items: ["Tem Prime Box", "Espresso Caramelado"],
    note: "Caprichar na embalagem premium.",
    address: "Rua Padre Joao Manuel, 845",
    zone: "Paulista",
  },
  {
    id: "PED-1043",
    code: "TC-2402",
    customerName: "Ricardo Alvim",
    status: "novo",
    channel: "Checkout web",
    eta: "18 min",
    total: 34.9,
    items: ["Dupla Metrica", "Nuvem de Leite"],
    note: "Cliente recorrente do almoco.",
    address: "Alameda Santos, 390",
    zone: "Jardins",
  },
  {
    id: "PED-1044",
    code: "TC-2403",
    customerName: "Camila Torres",
    status: "pronto",
    channel: "Retirada",
    eta: "Coleta em 4 min",
    total: 26.9,
    items: ["Aveludado da Casa"],
    address: "Retirada balcao premium",
  },
  {
    id: "PED-1045",
    code: "TC-2404",
    customerName: "Thiago Nery",
    status: "em-rota",
    channel: "Entrega expressa",
    eta: "Saiu ha 6 min",
    total: 38.8,
    items: ["Brasa Paulista", "Espresso Caramelado"],
    courier: "Maya Silva",
    address: "Rua Augusta, 1290",
    zone: "Consolacao",
  },
  {
    id: "PED-1046",
    code: "TC-2405",
    customerName: "Sofia Mello",
    status: "confirmado",
    channel: "QR de mesa",
    eta: "9 min",
    total: 18.9,
    items: ["Nuvem de Leite"],
    address: "Mesa 08 - lounge frontal",
  },
  {
    id: "PED-1047",
    code: "TC-2406",
    customerName: "Bruno Castelo",
    status: "atrasado",
    channel: "Marketplace parceiro",
    eta: "Atencao imediata",
    total: 52.8,
    items: ["Tem Prime Box", "Brasa Paulista"],
    note: "Verificar fila da fritura premium.",
    address: "Rua Bela Cintra, 521",
    zone: "Centro expandido",
  },
];

export const financeHighlights = [
  {
    title: "Receita do turno",
    value: "R$ 4.860",
    detail: "Fluxo puxado por combos premium e retirada.",
  },
  {
    title: "Margem estimada",
    value: "27,4%",
    detail: "Linha assinatura sustentando lucro do dia.",
  },
  {
    title: "Cupons convertidos",
    value: "18",
    detail: "Maior resposta no canal proprio.",
  },
];

export const categoryInsights = [
  {
    name: "Linha assinatura",
    activeProducts: 5,
    role: "Posicionamento premium",
    marginProfile: "Maior rentabilidade e valor percebido.",
  },
  {
    name: "Classicos",
    activeProducts: 4,
    role: "Entrada e recompra",
    marginProfile: "Alta velocidade de producao e boa aderencia.",
  },
  {
    name: "Combos",
    activeProducts: 3,
    role: "Elevacao de ticket",
    marginProfile: "Mix desenhado para horarios de pico.",
  },
  {
    name: "Bebidas autorais",
    activeProducts: 4,
    role: "Upsell inteligente",
    marginProfile: "Complemento estrategico de experiencia.",
  },
];

export const customerHighlights = [
  {
    name: "Larissa Monteiro",
    frequency: "6 pedidos no mes",
    favorite: "Tem Prime Box",
    averageTicket: "R$ 46,20",
    note: "Cliente com perfil ideal para clube premium.",
  },
  {
    name: "Ricardo Alvim",
    frequency: "3 pedidos no mes",
    favorite: "Dupla Metrica",
    averageTicket: "R$ 34,90",
    note: "Responde bem a campanhas de horario de almoco.",
  },
  {
    name: "Camila Torres",
    frequency: "Retirada recorrente",
    favorite: "Aveludado da Casa",
    averageTicket: "R$ 29,10",
    note: "Valida ofertas exclusivas de balcao.",
  },
];

export const couponHighlights = [
  {
    code: "BRILHA10",
    audience: "Primeira compra no canal proprio",
    impact: "+19% de ativacao na semana",
    status: "Ativo",
  },
  {
    code: "PICOBOX",
    audience: "Rush de sexta a noite",
    impact: "Combo premium liderando conversao",
    status: "Programado",
  },
  {
    code: "VOLTAQUENTE",
    audience: "Clientes inativos ha 21 dias",
    impact: "Recompra com custo controlado",
    status: "Em analise",
  },
];

export const configurationAreas = [
  {
    title: "Identidade e tema",
    summary:
      "Tokens de cor, tipografia forte e contrastes prontos para escalar novas telas.",
  },
  {
    title: "Camada de dados",
    summary:
      "Estrutura de cliente e env para Supabase ja definida, pronta para autenticacao e tabelas.",
  },
  {
    title: "Jornadas operacionais",
    summary:
      "Areas de pedidos, cozinha, entregas e financeiro separadas por responsabilidade.",
  },
  {
    title: "Extensao futura",
    summary:
      "Arquitetura preparada para dashboards, automacoes, CRM e relatorios sem refatoracao rasa.",
  },
];

export const deliveryZones = [
  {
    area: "Paulista",
    eta: "14 min",
    drivers: "3 entregadores ativos",
    load: "Pico controlado",
  },
  {
    area: "Jardins",
    eta: "18 min",
    drivers: "2 entregadores ativos",
    load: "Fluxo premium estavel",
  },
  {
    area: "Consolacao",
    eta: "22 min",
    drivers: "1 entregador ativo",
    load: "Fila pedindo redistribuicao",
  },
];

export const kitchenColumns: {
  title: string;
  description: string;
  statuses: OrderStatus[];
}[] = [
  {
    title: "Entradas recentes",
    description: "Pedidos que acabaram de cair na operacao.",
    statuses: ["novo", "confirmado"],
  },
  {
    title: "Em producao",
    description: "Itens no meio do fluxo de montagem e fritura.",
    statuses: ["em-producao", "agendado", "atrasado"],
  },
  {
    title: "Prontos para sair",
    description: "Pedidos liberados para coleta, balcao ou rota.",
    statuses: ["pronto", "em-rota", "entregue"],
  },
];
