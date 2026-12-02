import type { RegistrationRequest, SoldTicket } from './tickets.types';

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const seller = {
  name: 'María Rodríguez',
  id: 'V-18.456.789',
  phone: '0414 (555) 0199',
};

export const initialTickets: SoldTicket[] = [
  {
    id: 'ticket-seed-1',
    ticketNumbers: ['MED-000124', 'MED-000125'],
    buyer: { name: 'Ana Torres', id: 'V-19.876.543', phone: '0414 (555) 0123' },
    seller,
    quantity: 2,
    amount: 20,
    currency: 'USD',
    paymentMethod: 'ZELLE',
    status: 'VERIFIED',
    origin: 'MANUAL',
    createdAt: daysAgo(1),
  },
  {
    id: 'ticket-seed-2',
    ticketNumbers: ['MED-000126'],
    buyer: { name: 'Luis Herrera', id: 'V-16.234.567', phone: '0424 (555) 0144' },
    seller,
    quantity: 1,
    amount: 500,
    currency: 'BS',
    paymentMethod: 'PAGO_MOVIL',
    status: 'PENDING',
    origin: 'MANUAL',
    createdAt: daysAgo(2),
  },
  {
    id: 'ticket-seed-3',
    ticketNumbers: ['MED-000127', 'MED-000128', 'MED-000129'],
    buyer: { name: 'Carmen Díaz', id: 'V-21.345.678', phone: '0412 (555) 0188' },
    seller,
    quantity: 3,
    amount: 30,
    currency: 'USD',
    paymentMethod: 'BINANCE',
    status: 'PENDING',
    origin: 'QR',
    createdAt: daysAgo(3),
  },
  {
    id: 'ticket-seed-4',
    ticketNumbers: ['MED-000130'],
    buyer: { name: 'José Martínez', id: 'V-14.987.654', phone: '0416 (555) 0101' },
    seller,
    quantity: 1,
    amount: 750,
    currency: 'BS',
    paymentMethod: 'TRANSFERENCIA',
    status: 'VERIFIED',
    origin: 'MANUAL',
    createdAt: daysAgo(4),
  },
  {
    id: 'ticket-seed-5',
    ticketNumbers: ['MED-000131'],
    buyer: { name: 'Valeria Rojas', id: 'V-20.111.222', phone: '0426 (555) 0177' },
    seller,
    quantity: 1,
    amount: 10,
    currency: 'USD',
    paymentMethod: 'EFECTIVO',
    status: 'REJECTED',
    origin: 'MANUAL',
    createdAt: daysAgo(5),
  },
  {
    id: 'ticket-seed-6',
    ticketNumbers: ['MED-000132', 'MED-000133'],
    buyer: { name: 'Pedro Salas', id: 'V-17.555.888', phone: '0414 (555) 0166' },
    seller,
    quantity: 2,
    amount: 20,
    currency: 'USD',
    paymentMethod: 'PAGO_MOVIL',
    status: 'VERIFIED',
    origin: 'QR',
    createdAt: daysAgo(6),
  },
];

export const initialRequests: RegistrationRequest[] = [
  {
    id: 'request-seed-1',
    folio: 'SOL-480231',
    buyer: { name: 'Daniela Pérez', id: 'V-22.345.678', phone: '0412 (555) 0130' },
    seller,
    quantity: 1,
    amount: 10,
    currency: 'USD',
    paymentMethod: 'PAGO_MOVIL',
    status: 'PENDING',
    createdAt: daysAgo(0),
  },
];
