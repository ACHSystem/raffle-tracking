import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { initialRequests, initialTickets } from './tickets.mock';
import type {
  NewRegistrationInput,
  NewTicketInput,
  PaymentStatus,
  RegistrationRequest,
  SoldTicket,
} from './tickets.types';

interface TicketsState {
  tickets: SoldTicket[];
  requests: RegistrationRequest[];
  addTicket: (input: NewTicketInput) => SoldTicket;
  setTicketStatus: (id: string, status: PaymentStatus) => void;
  addRequest: (input: NewRegistrationInput) => RegistrationRequest;
  markRequestConverted: (id: string) => void;
}

function createId(): string {
  return crypto.randomUUID();
}

function createFolio(): string {
  return `SOL-${Date.now().toString().slice(-6)}`;
}

export const useTicketsStore = create<TicketsState>()(
  persist(
    (set) => ({
      tickets: initialTickets,
      requests: initialRequests,

      addTicket: (input) => {
        const ticket: SoldTicket = {
          ...input,
          id: createId(),
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({ tickets: [ticket, ...state.tickets] }));

        return ticket;
      },

      setTicketStatus: (id, status) => {
        set((state) => ({
          tickets: state.tickets.map((ticket) =>
            ticket.id === id ? { ...ticket, status } : ticket,
          ),
        }));
      },

      addRequest: (input) => {
        const request: RegistrationRequest = {
          ...input,
          id: createId(),
          folio: createFolio(),
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({ requests: [request, ...state.requests] }));

        return request;
      },

      markRequestConverted: (id) => {
        set((state) => ({
          requests: state.requests.map((request) =>
            request.id === id ? { ...request, status: 'CONVERTED' } : request,
          ),
        }));
      },
    }),
    { name: 'medcom-tickets', version: 1 },
  ),
);

// Mantiene sincronizadas las pestañas del demo local: si el comprador envía el
// formulario del QR en otra pestaña, el panel del administrador se actualiza.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'medcom-tickets') {
      void useTicketsStore.persist.rehydrate();
    }
  });
}
