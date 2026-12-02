import type { Currency, PaymentMethod, PaymentStatus } from './tickets.types';

export const currencyLabels: Record<Currency, string> = {
  USD: 'USD',
  BS: 'BS',
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  PAGO_MOVIL: 'Pago móvil',
  TRANSFERENCIA: 'Transferencia',
  EFECTIVO: 'Efectivo',
  ZELLE: 'Zelle',
  BINANCE: 'Binance',
  OTRO: 'Otro',
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: 'Pendiente',
  VERIFIED: 'Verificado',
  REJECTED: 'Rechazado',
};

export const paymentStatusClasses: Record<PaymentStatus, string> = {
  PENDING: 'border-brand-red/25 bg-brand-red/10 text-brand-red',
  VERIFIED: 'border-brand-navy/20 bg-brand-navy/10 text-brand-navy',
  REJECTED: 'border-brand-wine/30 bg-brand-wine text-brand-offwhite',
};
