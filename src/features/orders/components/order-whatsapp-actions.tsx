import { MessageCircleMore } from "lucide-react";

import { Button } from "@/components/ui/button";
import { orderWhatsAppTemplateOptions } from "@/features/communications/templates";
import type {
  OrderWhatsAppMessageType,
  StoreCommunicationProfile,
} from "@/features/communications/types";
import type { OrderRecord } from "@/features/orders/types";
import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from "@/services/whatsapp-service";

interface OrderWhatsAppActionsProps {
  order: OrderRecord;
  communication: StoreCommunicationProfile;
  compact?: boolean;
}

function getMessageOptions(order: OrderRecord) {
  return orderWhatsAppTemplateOptions.filter((option) => {
    switch (option.type) {
      case "support":
        return true;
      case "payment_pending":
        return Boolean(order.payment?.method === "pix" && order.payment.status !== "paid");
      case "confirmed":
        return order.status === "confirmed";
      case "preparing":
        return order.status === "preparing";
      case "out_for_delivery":
        return order.fulfillmentMode === "delivery" && order.status === "out_for_delivery";
      case "delivered":
        return order.status === "delivered";
      default:
        return false;
    }
  });
}

export function OrderWhatsAppActions({
  order,
  communication,
  compact = false,
}: OrderWhatsAppActionsProps) {
  const hasPhone = Boolean(order.customer?.phone);
  const messageOptions = getMessageOptions(order);

  return (
    <div className="flex flex-wrap gap-2">
      {messageOptions.map((option) => {
        const href = buildWhatsAppUrl(
          order.customer?.phone,
          buildOrderWhatsAppMessage({
            order,
            communication,
            type: option.type as OrderWhatsAppMessageType,
          }),
        );

        return (
          <Button
            key={option.type}
            variant="outline"
            size={compact ? "sm" : "default"}
            asChild={Boolean(href)}
            disabled={!hasPhone || !href}
          >
            {href ? (
              <a href={href} target="_blank" rel="noreferrer">
                <MessageCircleMore className="size-4" />
                {option.label}
              </a>
            ) : (
              <span>
                <MessageCircleMore className="size-4" />
                {option.label}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
