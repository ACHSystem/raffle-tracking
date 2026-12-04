import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiGrid,
  FiInbox,
  FiPrinter,
  FiSearch,
  FiShare2,
  FiTag,
} from 'react-icons/fi';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { raffleStatusLabels } from '@/features/raffles/raffle-status';
import { useCurrentRaffleStore } from '@/features/raffles/raffles.store';
import { TicketCard } from '@/features/tickets/ticket-card';
import { shareTicketImages } from '@/features/tickets/ticket-share';
import { TicketPreview } from '@/features/tickets/ticket-preview';
import { paymentStatusLabels } from '@/features/tickets/ticket-status';
import { useTicketsStore } from '@/features/tickets/tickets.store';
import type { PaymentStatus, SoldTicket } from '@/features/tickets/tickets.types';
import { getErrorMessage } from '@/lib/errors';
import { formatDate, formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';

type StatusFilter = 'ALL' | PaymentStatus;

const statusFilters: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDING', label: paymentStatusLabels.PENDING },
  { value: 'VERIFIED', label: paymentStatusLabels.VERIFIED },
  { value: 'REJECTED', label: paymentStatusLabels.REJECTED },
];

interface SummaryTileProps {
  label: string;
  value: string;
  detail?: string;
  icon: typeof FiInbox;
  dark?: boolean;
}

function SummaryTile({ label, value, detail, icon: Icon, dark = false }: SummaryTileProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border p-3.5',
        dark
          ? 'border-brand-wine bg-brand-wine text-brand-offwhite'
          : 'border-brand-wine/10 bg-card text-card-foreground',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className={cn(
            'text-[10px] font-bold tracking-[0.16em] uppercase',
            dark ? 'text-brand-cream/60' : 'text-muted-foreground',
          )}
        >
          {label}
        </p>
        <Icon
          className={cn('size-4', dark ? 'text-brand-cream/70' : 'text-brand-red')}
          aria-hidden
        />
      </div>
      <p className="font-ticket mt-2 text-xl font-bold tracking-tight">{value}</p>
      {detail ? (
        <p
          className={cn(
            'mt-0.5 text-[10px]',
            dark ? 'text-brand-cream/55' : 'text-muted-foreground',
          )}
        >
          {detail}
        </p>
      ) : null}
    </div>
  );
}

export function SoldTicketsPage() {
  const tickets = useTicketsStore((state) => state.tickets);
  const requests = useTicketsStore((state) => state.requests);
  const raffle = useCurrentRaffleStore((state) => state.raffle);
  const loadCurrentRaffle = useCurrentRaffleStore((state) => state.loadCurrentRaffle);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [previewTicket, setPreviewTicket] = useState<SoldTicket | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const previewRefs = useRef<Array<HTMLDivElement | null>>([]);

  const openPreview = (ticket: SoldTicket) => {
    previewRefs.current = [];
    setPreviewTicket(ticket);
  };

  const handleShare = async () => {
    if (!previewTicket) {
      return;
    }

    const nodes = previewRefs.current.filter((node): node is HTMLDivElement => Boolean(node));

    if (nodes.length === 0) {
      toast.error('No pudimos preparar la imagen del ticket.');
      return;
    }

    setIsSharing(true);

    try {
      const mainNumber = previewTicket.ticketNumbers[0] ?? 'ticket';
      const result = await shareTicketImages(nodes, {
        title:
          previewTicket.ticketNumbers.length > 1
            ? `Tickets ${previewTicket.ticketNumbers.join(', ')}`
            : `Ticket ${mainNumber}`,
        text: `${previewTicket.buyer.name} · ${formatMoney(previewTicket.amount, previewTicket.currency)}`,
        filePrefix: mainNumber,
      });

      if (result === 'downloaded') {
        toast.success('Imagen del ticket descargada');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }

      toast.error(getErrorMessage(error));
    } finally {
      setIsSharing(false);
    }
  };

  useEffect(() => {
    void loadCurrentRaffle();
  }, [loadCurrentRaffle]);

  const pendingRequests = requests.filter((request) => request.status === 'PENDING');

  const totals = useMemo(() => {
    return tickets.reduce(
      (accumulator, ticket) => {
        accumulator.tickets += ticket.quantity;

        if (ticket.currency === 'USD') {
          accumulator.usd += ticket.amount;
        } else {
          accumulator.bs += ticket.amount;
        }

        if (ticket.status === 'PENDING') {
          accumulator.pending += 1;
        }

        return accumulator;
      },
      { tickets: 0, usd: 0, bs: 0, pending: 0 },
    );
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();
    const queryDigits = query.replace(/\D/g, '');

    return tickets.filter((ticket) => {
      const matchesDigits =
        queryDigits.length > 0 &&
        (ticket.buyer.id.replace(/\D/g, '').includes(queryDigits) ||
          ticket.buyer.phone.replace(/\D/g, '').includes(queryDigits));

      const matchesQuery =
        !query ||
        ticket.ticketNumbers.some((number) => number.toLowerCase().includes(query)) ||
        ticket.buyer.name.toLowerCase().includes(query) ||
        ticket.seller.name.toLowerCase().includes(query) ||
        matchesDigits;

      const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [search, statusFilter, tickets]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[10px] font-bold tracking-[0.22em] text-brand-red uppercase">
          Panel de ventas
        </p>
        <h1 className="brand-heading mt-1 text-3xl text-brand-wine">Tickets vendidos</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Revisa los pagos registrados, su estado y los datos del comprador y vendedor.
        </p>
      </div>

      {raffle ? (
        <section
          aria-label="Rifa en curso"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-wine/10 bg-brand-wine p-4 text-brand-offwhite"
        >
          <div className="min-w-0">
            <p className="text-[9px] font-bold tracking-[0.18em] text-brand-cream/60 uppercase">
              Rifa en curso
            </p>
            <p className="mt-0.5 truncate text-sm font-bold">{raffle.name}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-brand-cream/60">
              <FiCalendar className="size-3" aria-hidden />
              Sorteo: {formatDate(raffle.drawDate)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-brand-cream/10 px-2.5 py-1 text-[9px] font-bold text-brand-cream">
            {raffleStatusLabels[raffle.status]}
          </span>
        </section>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <SummaryTile
          label="Tickets"
          value={String(totals.tickets)}
          detail={`${tickets.length} ${tickets.length === 1 ? 'registro' : 'registros'}`}
          icon={FiTag}
          dark
        />
        <SummaryTile
          label="Pendientes"
          value={String(totals.pending)}
          detail="Por verificar"
          icon={FiClock}
        />
        <SummaryTile
          label="Total USD"
          value={formatMoney(totals.usd, 'USD')}
          detail="Pagos en dólares"
          icon={FiDollarSign}
        />
        <SummaryTile
          label="Total BS"
          value={formatMoney(totals.bs, 'BS')}
          detail="Pagos en bolívares"
          icon={FiInbox}
        />
      </div>

      {pendingRequests.length > 0 ? (
        <Link
          to="/tickets"
          className="flex items-center gap-3 rounded-2xl border border-brand-red/20 bg-brand-red/10 p-3.5 transition-colors hover:bg-brand-red/15"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-red text-brand-offwhite">
            <FiGrid className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-brand-wine">
              {pendingRequests.length} {pendingRequests.length === 1 ? 'solicitud' : 'solicitudes'}{' '}
              del QR
            </span>
            <span className="block text-[11px] text-muted-foreground">
              Hay registros nuevos esperando que completes su ticket.
            </span>
          </span>
          <span className="text-xs font-bold text-brand-red">Ver</span>
        </Link>
      ) : null}

      <div className="relative">
        <FiSearch
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          className="h-11 pl-10"
          placeholder="Buscar ticket, comprador o cédula"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Buscar tickets vendidos"
        />
      </div>

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Filtrar por estado">
        {statusFilters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={statusFilter === filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={cn(
              'min-h-11 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors',
              statusFilter === filter.value
                ? 'border-brand-wine bg-brand-wine text-brand-offwhite'
                : 'border-brand-wine/15 bg-card text-brand-navy hover:bg-brand-cream',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {filteredTickets.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filteredTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} onPreview={openPreview} />
          ))}
        </div>
      ) : (
        <div className="ticket-surface ticket-notch flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-wine/10 text-brand-wine">
            <FiInbox className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-semibold text-brand-navy">No encontramos tickets</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Prueba con otro término o cambia el filtro de estado.
            </p>
          </div>
        </div>
      )}

      <Dialog
        open={Boolean(previewTicket)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewTicket(null);
          }
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ticket {previewTicket?.ticketNumbers[0]}</DialogTitle>
            <DialogDescription>
              {previewTicket
                ? `${previewTicket.buyer.name} · ${previewTicket.ticketNumbers.join(' · ')}`
                : ''}
            </DialogDescription>
          </DialogHeader>

          {previewTicket ? (
            <div className="flex flex-col gap-4">
              {previewTicket.ticketNumbers.map((number, index) => (
                <div
                  key={number}
                  ref={(node) => {
                    previewRefs.current[index] = node;
                  }}
                >
                  <TicketPreview
                    raffleName={raffle?.name}
                    drawDate={raffle?.drawDate}
                    ticketNumber={number}
                    buyerName={previewTicket.buyer.name}
                    buyerPhone={previewTicket.buyer.phone}
                    sellerName={previewTicket.seller.name}
                    sellerId={previewTicket.seller.id}
                    amount={previewTicket.amount}
                    currency={previewTicket.currency}
                    paymentMethod={previewTicket.paymentMethod}
                    issueDate={previewTicket.createdAt}
                  />
                </div>
              ))}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => void handleShare()}
              disabled={isSharing}
            >
              <FiShare2 />
              {isSharing ? 'Generando…' : 'Compartir'}
            </Button>
            <Button type="button" className="h-11" onClick={() => window.print()}>
              <FiPrinter />
              Imprimir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
