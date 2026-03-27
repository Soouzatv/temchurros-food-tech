import type { OrderWhatsAppMessageType } from "@/features/communications/types";

export const orderWhatsAppTemplateOptions: Array<{
  type: OrderWhatsAppMessageType;
  label: string;
}> = [
  { type: "support", label: "Falar com cliente" },
  { type: "payment_pending", label: "Cobrar Pix" },
  { type: "confirmed", label: "Confirmado" },
  { type: "preparing", label: "Em preparo" },
  { type: "out_for_delivery", label: "Saiu para entrega" },
  { type: "delivered", label: "Entregue" },
];

export function getOrderWhatsAppTemplateLabel(type: OrderWhatsAppMessageType) {
  return (
    orderWhatsAppTemplateOptions.find((option) => option.type === type)?.label ?? "Atendimento"
  );
}
