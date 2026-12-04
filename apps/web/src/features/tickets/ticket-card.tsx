import { FiCreditCard, FiEye, FiSmartphone, FiUser } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatMoney } from '@/lib/format';
import { paymentMethodLabels } from './ticket-status';
import { TicketStatusBadge } from './ticket-status-badge';
import type { SoldTicket } from './tickets.types';

interface TicketCardProps {
  ticket: SoldTicket;
  onPreview: (ticket: SoldTicket) => void;
}

export function TicketCard({ ticket, onPreview }: TicketCardProps) {
  const mainTicket = ticket.ticketNumbers[0] ?? 'Sin número';

  return (
    <article className="ticket-surface ticket-notch p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Ticket
          </p>
          <p className="font-ticket truncate text-lg font-bold text-brand-navy">{mainTicket}</p>
          {ticket.ticketNumbers.length > 1 ? (
            <p className="font-ticket mt-0.5 truncate text-[10px] text-muted-foreground">
              +{ticket.ticketNumbers.length - 1}{' '}
              {ticket.ticketNumbers.length - 1 === 1 ? 'número' : 'números'}
            </p>
          ) : null}
        </div>
        <TicketStatusBadge status={ticket.status} />
      </div>

      <div className="ticket-dashed my-3" />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-brand-navy">
            <FiUser className="size-3.5 shrink-0 text-brand-red" aria-hidden />
            {ticket.buyer.name}
          </p>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">
            {ticket.buyer.id} · {ticket.buyer.phone}
          </p>
          <p className="mt-2 truncate text-[11px] text-muted-foreground">
            Vendedor: <span className="font-medium text-brand-navy">{ticket.seller.name}</span>
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="font-ticket text-lg font-bold text-brand-wine">
            {formatMoney(ticket.amount, ticket.currency)}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {ticket.quantity} ticket{ticket.quantity === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-wine/10 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <FiCreditCard className="size-3" aria-hidden />
          {paymentMethodLabels[ticket.paymentMethod]}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <FiSmartphone className="size-3" aria-hidden />
          {formatDateTime(ticket.createdAt)}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 w-full"
          onClick={() => onPreview(ticket)}
        >
          <FiEye />
          Ver ticket
        </Button>
      </div>
    </article>
  );
}
