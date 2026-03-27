import type { ReactNode } from "react";

import type { OrderRecord } from "@/features/orders/types";
import {
  formatPhoneNumber,
  formatPostalCode,
  getFulfillmentModeLabel,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
} from "@/features/orders/utils";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface ThermalOrderTicketProps {
  order: OrderRecord;
  storeName: string;
  routeQrCodeDataUrl?: string | null;
  printMode?: "first_print" | "reprint";
}

function getDeliveryReference(order: OrderRecord) {
  if (order.fulfillmentMode !== "delivery") {
    return null;
  }

  const label = order.address?.label?.trim();

  if (label && label.toLowerCase() !== "checkout web") {
    return label;
  }

  const match = order.notes?.match(/referencia de entrega:\s*([^|]+)/i);
  return match?.[1]?.trim() ?? null;
}

function getVisibleNotes(order: OrderRecord) {
  if (!order.notes) {
    return null;
  }

  const sanitized = order.notes
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !part.toLowerCase().startsWith("referencia de entrega:"))
    .join(" | ");

  return sanitized || null;
}

function TicketRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="thermal-ticket__row">
      <span className="thermal-ticket__label">{label}</span>
      <span className={`thermal-ticket__value${strong ? " thermal-ticket__value--strong" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function TicketSection({
  title,
  children,
  bordered = true,
}: {
  title: string;
  children: ReactNode;
  bordered?: boolean;
}) {
  return (
    <section className={`thermal-ticket__section${bordered ? "" : " thermal-ticket__section--plain"}`}>
      <p className="thermal-ticket__section-title">{title}</p>
      {children}
    </section>
  );
}

export function ThermalOrderTicket({
  order,
  storeName,
  routeQrCodeDataUrl,
  printMode = "first_print",
}: ThermalOrderTicketProps) {
  const reference = getDeliveryReference(order);
  const visibleNotes = getVisibleNotes(order);
  const paymentSummary = order.payment
    ? `${getPaymentMethodLabel(order.payment.method)} - ${getPaymentStatusMeta(order.payment.status).label}`
    : "Pagamento nao registrado";

  return (
    <article className="thermal-ticket" data-paper-width="80">
      <div className="thermal-ticket__inner">
        <header className="thermal-ticket__header">
          <p className="thermal-ticket__brand">{storeName}</p>
          <div className="thermal-ticket__header-strip">
            <span>Pedido operacional</span>
            <span>{getFulfillmentModeLabel(order.fulfillmentMode)}</span>
          </div>
          <h1 className="thermal-ticket__code">{order.code}</h1>
          <p className="thermal-ticket__meta">{formatDateTime(order.placedAt)}</p>
          {printMode === "reprint" ? (
            <p className="thermal-ticket__meta thermal-ticket__meta--quiet">Reimpressao</p>
          ) : null}
        </header>

        <TicketSection title="Cliente" bordered={false}>
          <TicketRow label="Nome" value={order.customer?.fullName ?? "Cliente"} />
          <TicketRow label="Fone" value={formatPhoneNumber(order.customer?.phone)} />
        </TicketSection>

        <TicketSection title="Atendimento">
          <TicketRow label="Tipo" value={getFulfillmentModeLabel(order.fulfillmentMode)} />
          {order.fulfillmentMode === "delivery" && order.address ? (
            <div className="thermal-ticket__box">
              <p className="thermal-ticket__box-line thermal-ticket__box-line--strong">
                {order.address.street}, {order.address.number ?? "s/n"}
              </p>
              {order.address.complement ? (
                <p className="thermal-ticket__box-line">{order.address.complement}</p>
              ) : null}
              {order.address.neighborhood ? (
                <p className="thermal-ticket__box-line">{order.address.neighborhood}</p>
              ) : null}
              <p className="thermal-ticket__box-line">
                {order.address.city} - {order.address.state}
              </p>
              <p className="thermal-ticket__box-line">
                CEP {formatPostalCode(order.address.postalCode)}
              </p>
            </div>
          ) : (
            <div className="thermal-ticket__box">
              <p className="thermal-ticket__box-line thermal-ticket__box-line--strong">
                Retirada no balcao
              </p>
            </div>
          )}
          {reference ? <TicketRow label="Ref." value={reference} /> : null}
        </TicketSection>

        <TicketSection title="Itens do pedido">
          <div className="thermal-ticket__items">
            {order.items.map((item) => (
              <div key={item.id} className="thermal-ticket__item">
                <div className="thermal-ticket__row">
                  <span className="thermal-ticket__item-name">
                    {item.quantity}x {item.productName}
                  </span>
                  <span className="thermal-ticket__value thermal-ticket__value--strong">
                    {formatCurrency(item.totalPrice)}
                  </span>
                </div>
                <div className="thermal-ticket__row thermal-ticket__row--subtle">
                  <span>Unitario {formatCurrency(item.unitPrice)}</span>
                  <span>Qtd {item.quantity}</span>
                </div>
                {item.notes ? (
                  <p className="thermal-ticket__note-inline">Adicionais: {item.notes}</p>
                ) : null}
              </div>
            ))}
          </div>
        </TicketSection>

        <TicketSection title="Pagamento e totais">
          <TicketRow label="Pagamento" value={paymentSummary} />
          <TicketRow label="Subtotal" value={formatCurrency(order.subtotalAmount)} />
          <TicketRow label="Desconto" value={formatCurrency(order.discountAmount)} />
          <TicketRow label="Entrega" value={formatCurrency(order.deliveryFeeAmount)} />
          <div className="thermal-ticket__total">
            <TicketRow label="Total" value={formatCurrency(order.totalAmount)} strong />
          </div>
        </TicketSection>

        {visibleNotes ? (
          <TicketSection title="Observacoes">
            <div className="thermal-ticket__box">
              <p className="thermal-ticket__box-line">{visibleNotes}</p>
            </div>
          </TicketSection>
        ) : null}

        {order.fulfillmentMode === "delivery" && routeQrCodeDataUrl ? (
          <TicketSection title="QR da rota do motoboy">
            <div className="thermal-ticket__qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={routeQrCodeDataUrl}
                alt=""
                aria-hidden="true"
                className="thermal-ticket__qr-image"
              />
            </div>
          </TicketSection>
        ) : null}

        <footer className="thermal-ticket__footer">
          <p className="thermal-ticket__brand">{storeName}</p>
        </footer>
      </div>
    </article>
  );
}
