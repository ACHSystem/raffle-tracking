import { useMemo, useState } from 'react';
import { FiCheck, FiClock, FiInbox, FiSearch, FiShield, FiX } from 'react-icons/fi';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { paymentMethodLabels } from '@/features/tickets/ticket-status';
import { TicketStatusBadge } from '@/features/tickets/ticket-status-badge';
import { useTicketsStore } from '@/features/tickets/tickets.store';
import type { PaymentStatus } from '@/features/tickets/tickets.types';
import { formatDateTime, formatMoney } from '@/lib/format';

export function VerificationPage() {
  const tickets = useTicketsStore((state) => state.tickets);
  const setTicketStatus = useTicketsStore((state) => state.setTicketStatus);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalizedQuery) {
      return tickets.filter((ticket) => ticket.status === 'PENDING');
    }

    const queryDigits = normalizedQuery.replace(/\D/g, '');

    return tickets.filter((ticket) => {
      const matchesDigits =
        queryDigits.length > 0 &&
        (ticket.buyer.id.replace(/\D/g, '').includes(queryDigits) ||
          ticket.buyer.phone.replace(/\D/g, '').includes(queryDigits));

      return (
        ticket.ticketNumbers.some((number) => number.toLowerCase().includes(normalizedQuery)) ||
        ticket.buyer.name.toLowerCase().includes(normalizedQuery) ||
        ticket.seller.name.toLowerCase().includes(normalizedQuery) ||
        matchesDigits
      );
    });
  }, [normalizedQuery, tickets]);

  const handleStatus = (id: string, status: PaymentStatus) => {
    setTicketStatus(id, status);
    toast.success(status === 'VERIFIED' ? 'Pago verificado' : 'Pago rechazado');
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[10px] font-bold tracking-[0.22em] text-brand-red uppercase">
          Control de pagos
        </p>
        <h1 className="brand-heading mt-1 text-3xl text-brand-wine">Verificar pagos</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Busca un ticket por número, comprador o cédula para revisar y actualizar su estado.
        </p>
      </div>

      <div className="relative">
        <FiSearch
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          className="h-11 pl-10"
          placeholder="MED-000124, nombre o cédula"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Buscar pago por ticket, comprador o cédula"
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {normalizedQuery ? 'Resultados' : 'Pendientes por verificar'}
        </p>
        <span className="rounded-full bg-brand-wine/10 px-2.5 py-1 text-[10px] font-bold text-brand-wine">
          {results.length}
        </span>
      </div>

      {results.length > 0 ? (
        <div className="flex flex-col gap-3">
          {results.map((ticket) => (
            <article key={ticket.id} className="ticket-surface ticket-notch p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                    Ticket
                  </p>
                  <p className="font-ticket truncate text-lg font-bold text-brand-navy">
                    {ticket.ticketNumbers[0]}
                  </p>
                </div>
                <TicketStatusBadge status={ticket.status} />
              </div>

              <div className="ticket-dashed my-3" />

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="col-span-2">
                  <p className="font-semibold text-brand-navy">{ticket.buyer.name}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {ticket.buyer.id} · {ticket.buyer.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Vendedor
                  </p>
                  <p className="mt-0.5 text-xs text-brand-navy">{ticket.seller.name}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Pago
                  </p>
                  <p className="font-ticket mt-0.5 text-sm font-bold text-brand-wine">
                    {formatMoney(ticket.amount, ticket.currency)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {paymentMethodLabels[ticket.paymentMethod]}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-wine/10 pt-3 text-[10px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <FiClock className="size-3" aria-hidden />
                  {formatDateTime(ticket.createdAt)}
                </span>
                <span>
                  {ticket.quantity} ticket{ticket.quantity === 1 ? '' : 's'}
                </span>
              </div>

              {ticket.status === 'PENDING' ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    className="h-11 bg-brand-wine text-brand-offwhite hover:bg-brand-wine/90"
                    onClick={() => handleStatus(ticket.id, 'VERIFIED')}
                  >
                    <FiCheck />
                    Verificar
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-11 border-brand-red/30 text-brand-red hover:bg-brand-red/10 hover:text-brand-red"
                      >
                        <FiX />
                        Rechazar
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Rechazar este pago?</AlertDialogTitle>
                        <AlertDialogDescription>
                          El ticket {ticket.ticketNumbers[0]} quedará marcado como rechazado.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="h-11">Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          className="h-11"
                          onClick={() => handleStatus(ticket.id, 'REJECTED')}
                        >
                          Rechazar pago
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="ticket-surface ticket-notch flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-wine/10 text-brand-wine">
            <FiInbox className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-semibold text-brand-navy">
              {normalizedQuery ? 'Sin coincidencias' : 'Todo verificado'}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {normalizedQuery
                ? 'Revisa el número de ticket o prueba con otro dato.'
                : 'No hay pagos pendientes por revisar.'}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-2xl border border-brand-wine/10 bg-card p-3 text-[11px] leading-relaxed text-muted-foreground">
        <FiShield className="mt-0.5 size-4 shrink-0 text-brand-red" aria-hidden />
        <p>
          La verificación se guarda en este navegador. Cuando conectemos la API, el estado se
          sincronizará con el backend.
        </p>
      </div>
    </div>
  );
}
