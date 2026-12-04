import { FiStar } from 'react-icons/fi';
import { formatDate, formatMoney } from '@/lib/format';
import { Barcode } from './barcode';
import { paymentMethodLabels } from './ticket-status';
import type { Currency, PaymentMethod } from './tickets.types';

const defaultIssueDate = new Date().toISOString();

interface TicketPreviewProps {
  raffleName?: string;
  drawDate?: string;
  ticketNumber: string;
  buyerName: string;
  buyerPhone: string;
  sellerName: string;
  sellerId: string;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  issueDate?: string;
}

export function TicketPreview({
  raffleName,
  drawDate,
  ticketNumber,
  buyerName,
  buyerPhone,
  sellerName,
  sellerId,
  amount,
  currency,
  paymentMethod,
  issueDate,
}: TicketPreviewProps) {
  const displayNumber = ticketNumber.trim() || 'MED-000000';
  const issued = formatDate(issueDate ?? defaultIssueDate);

  return (
    <div className="ticket-frame">
      <article className="print-ticket ticket-sheet" aria-label={`Ticket ${displayNumber}`}>
        <div className="ticket-stub">
          <img
            src="/logo.png"
            alt="MED COM"
            width={412}
            height={458}
            className="ticket-stub-logo"
          />

          <div>
            <FiStar className="ticket-star" aria-hidden />
            <p className="ticket-stub-label">Válido para</p>
            <p className="ticket-stub-qty">1 ticket</p>
          </div>

          <p className="brand-heading ticket-stub-luck">
            Good
            <br />
            luck!
          </p>
        </div>

        <div className="ticket-body">
          <header className="ticket-head">
            <p className="ticket-kicker">{raffleName || 'Rifa MED COM'}</p>
            <p className="brand-heading ticket-title">¡Gracias por tu compra!</p>
            <p className="ticket-subtitle">¡Lo mejor está por venir!</p>
          </header>

          <dl className="ticket-fields">
            <div className="ticket-field ticket-field-wide">
              <dt>Nombre completo</dt>
              <dd>{buyerName || 'Nombre del comprador'}</dd>
            </div>

            <div className="ticket-field">
              <dt>Vendedor</dt>
              <dd>{sellerName || 'Vendedor'}</dd>
            </div>

            <div className="ticket-field">
              <dt>Cédula vendedor</dt>
              <dd>{sellerId || 'V-00.000.000'}</dd>
            </div>

            <div className="ticket-field">
              <dt>Teléfono</dt>
              <dd>{buyerPhone || '0000 (000) 0000'}</dd>
            </div>

            <div className="ticket-field">
              <dt>Monto</dt>
              <dd>{formatMoney(amount || 0, currency)}</dd>
            </div>
          </dl>

          <footer className="ticket-foot">
            <span>{paymentMethodLabels[paymentMethod]}</span>
            <span>Sorteo: {drawDate ? formatDate(drawDate) : 'por confirmar'}</span>
            <span>Emitido: {issued}</span>
          </footer>
        </div>

        <div className="ticket-code">
          <div className="ticket-code-rotor">
            <Barcode value={displayNumber} displayValue={false} className="ticket-code-bars" />
            <span className="ticket-code-number">{displayNumber}</span>
          </div>
        </div>
      </article>
    </div>
  );
}
