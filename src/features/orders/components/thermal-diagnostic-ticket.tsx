import type { PrintDiagnosticVariant } from "@/features/orders/print";
import { formatDateTime } from "@/lib/utils";

interface ThermalDiagnosticTicketProps {
  storeName: string;
  variant: PrintDiagnosticVariant;
  qrCodeDataUrl?: string | null;
}

function DiagnosticRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="thermal-ticket__row">
      <span className="thermal-ticket__label">{label}</span>
      <span className="thermal-ticket__value">{value}</span>
    </div>
  );
}

export function ThermalDiagnosticTicket({
  storeName,
  variant,
  qrCodeDataUrl,
}: ThermalDiagnosticTicketProps) {
  const generatedAt = formatDateTime(new Date().toISOString());
  const showQr = variant === "qr" || variant === "full";
  const showFull = variant === "full";

  return (
    <article className="thermal-ticket" data-paper-width="80">
      <div className="thermal-ticket__inner">
        <header className="thermal-ticket__header">
          <p className="thermal-ticket__brand">{storeName}</p>
          <div className="thermal-ticket__header-strip">
            <span>Diagnostico</span>
            <span>{variant.toUpperCase()}</span>
          </div>
          <h1 className="thermal-ticket__code">TESTE-01</h1>
          <p className="thermal-ticket__meta">{generatedAt}</p>
        </header>

        <section className="thermal-ticket__section thermal-ticket__section--plain">
          <p className="thermal-ticket__section-title">Texto minimo</p>
          <DiagnosticRow label="Cliente" value="Cliente Teste" />
          <DiagnosticRow label="Fone" value="(11) 99999-0000" />
          <DiagnosticRow label="Pagamento" value="Pix - Pago" />
          <DiagnosticRow label="Total" value="R$ 2,00" />
        </section>

        {showFull ? (
          <>
            <section className="thermal-ticket__section">
              <p className="thermal-ticket__section-title">Entrega</p>
              <div className="thermal-ticket__box">
                <p className="thermal-ticket__box-line thermal-ticket__box-line--strong">
                  Rua Exemplo, 123
                </p>
                <p className="thermal-ticket__box-line">Centro</p>
                <p className="thermal-ticket__box-line">Sao Paulo - SP</p>
                <p className="thermal-ticket__box-line">CEP 01000-000</p>
              </div>
            </section>

            <section className="thermal-ticket__section">
              <p className="thermal-ticket__section-title">Itens do pedido</p>
              <div className="thermal-ticket__items">
                <div className="thermal-ticket__item">
                  <div className="thermal-ticket__row">
                    <span className="thermal-ticket__item-name">1x Churros Classico</span>
                    <span className="thermal-ticket__value thermal-ticket__value--strong">
                      R$ 1,00
                    </span>
                  </div>
                  <div className="thermal-ticket__row thermal-ticket__row--subtle">
                    <span>Unitario R$ 1,00</span>
                    <span>Qtd 1</span>
                  </div>
                </div>
                <div className="thermal-ticket__item">
                  <div className="thermal-ticket__row">
                    <span className="thermal-ticket__item-name">1x Cafe Gelado</span>
                    <span className="thermal-ticket__value thermal-ticket__value--strong">
                      R$ 1,00
                    </span>
                  </div>
                  <div className="thermal-ticket__row thermal-ticket__row--subtle">
                    <span>Unitario R$ 1,00</span>
                    <span>Qtd 1</span>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : null}

        {showQr && qrCodeDataUrl ? (
          <section className="thermal-ticket__section">
            <p className="thermal-ticket__section-title">QR tecnico</p>
            <div className="thermal-ticket__qr">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrCodeDataUrl}
                alt=""
                aria-hidden="true"
                className="thermal-ticket__qr-image"
              />
            </div>
          </section>
        ) : null}

        <footer className="thermal-ticket__footer">
          <p className="thermal-ticket__brand">{storeName}</p>
          <p className="thermal-ticket__meta thermal-ticket__meta--quiet">
            Diagnostico termico {variant}
          </p>
        </footer>
      </div>
    </article>
  );
}
