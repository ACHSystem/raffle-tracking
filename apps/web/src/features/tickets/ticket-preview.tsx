import { FiCalendar } from 'react-icons/fi';
import { formatMoney } from '@/lib/format';
import { Barcode } from './barcode';
import { paymentMethodLabels } from './ticket-status';
import type { Currency, PaymentMethod } from './tickets.types';

const issueDate = new Intl.DateTimeFormat('es-VE', { dateStyle: 'medium' }).format(new Date());

interface TicketPreviewProps {
  raffleName?: string;
  ticketNumbers: string[];
  buyerName: string;
  buyerId: string;
  buyerPhone: string;
  sellerName: string;
  sellerId: string;
  sellerPhone: string;
  quantity: number;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
}

export function TicketPreview({
  raffleName,
  ticketNumbers,
  buyerName,
  buyerId,
  buyerPhone,
  sellerName,
  sellerId,
  sellerPhone,
  quantity,
  amount,
  currency,
  paymentMethod,
}: TicketPreviewProps) {
  const mainTicket = ticketNumbers[0] || 'MED-000000';
  const ticketLabel = ticketNumbers.length > 0 ? ticketNumbers.join(' · ') : mainTicket;

  return (
    <article className="print-ticket ticket-surface ticket-notch ticket-grain p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="brand-heading text-2xl text-brand-wine">MED COM</p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            {raffleName || 'Rifa solidaria'}
          </p>
        </div>
        <span className="rounded-full bg-brand-wine px-3 py-1 text-[10px] font-bold tracking-wide text-brand-offwhite uppercase">
          {quantity || 1} ticket{(quantity || 1) === 1 ? '' : 's'}
        </span>
      </div>

      <div className="ticket-dashed my-4" />

      <div className="text-center">
        <p className="brand-heading text-lg text-brand-wine">¡Gracias por tu compra!</p>
        <p className="font-ticket mt-2 text-2xl font-bold tracking-wide text-brand-navy">
          {mainTicket}
        </p>
        {ticketNumbers.length > 1 ? (
          <p className="font-ticket mt-1 text-[10px] tracking-wide text-muted-foreground uppercase">
            {ticketLabel}
          </p>
        ) : null}
      </div>

      <div className="ticket-dashed my-4" />

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div className="col-span-2">
          <dt className="text-[9px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Comprador
          </dt>
          <dd className="font-ticket mt-0.5 text-sm text-brand-navy">
            {buyerName || 'Nombre del comprador'}
          </dd>
          <dd className="mt-1 text-[11px] text-muted-foreground">
            {buyerId || 'Cédula'} · {buyerPhone || 'Teléfono'}
          </dd>
        </div>

        <div>
          <dt className="text-[9px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Vendedor
          </dt>
          <dd className="font-ticket mt-0.5 text-xs text-brand-navy">{sellerName || 'Vendedor'}</dd>
          <dd className="mt-0.5 text-[10px] text-muted-foreground">
            {sellerId || 'Cédula'} · {sellerPhone || 'Teléfono'}
          </dd>
        </div>

        <div>
          <dt className="text-[9px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Modalidad
          </dt>
          <dd className="font-ticket mt-0.5 text-xs text-brand-navy">
            {paymentMethodLabels[paymentMethod]}
          </dd>
          <dd className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
            <FiCalendar className="size-3" aria-hidden />
            {issueDate}
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-xl bg-brand-wine px-4 py-3 text-center text-brand-offwhite">
        <p className="text-[9px] font-bold tracking-[0.2em] text-brand-cream/70 uppercase">
          Total pagado
        </p>
        <p className="font-ticket mt-1 text-2xl">{formatMoney(amount || 0, currency)}</p>
      </div>

      <div className="mt-4">
        <Barcode value={mainTicket} />
      </div>

      <p className="mt-2 text-center text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
        Conserva este ticket · MED COM
      </p>
    </article>
  );
}
