export const CURRENCIES = ['USD', 'BS'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const PAYMENT_METHODS = [
  'PAGO_MOVIL',
  'TRANSFERENCIA',
  'EFECTIVO',
  'ZELLE',
  'BINANCE',
  'OTRO',
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['PENDING', 'VERIFIED', 'REJECTED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface Person {
  name: string;
  id: string;
  phone: string;
}

export interface SoldTicket {
  id: string;
  raffleId?: string;
  ticketNumbers: string[];
  buyer: Person;
  seller: Person;
  quantity: number;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  origin: 'MANUAL' | 'QR';
  createdAt: string;
}

export interface RegistrationRequest {
  id: string;
  folio: string;
  buyer: Person;
  seller: Person;
  quantity: number;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  status: 'PENDING' | 'CONVERTED';
  createdAt: string;
}

export interface NewTicketInput {
  raffleId?: string;
  ticketNumbers: string[];
  buyer: Person;
  seller: Person;
  quantity: number;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  origin: 'MANUAL' | 'QR';
}

export interface NewRegistrationInput {
  buyer: Person;
  seller: Person;
  quantity: number;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
}
