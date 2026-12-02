import {
  CURRENCIES,
  PAYMENT_METHODS,
  type Currency,
  type PaymentMethod,
  type Person,
} from './tickets.types';

export interface SaleContext {
  seller: Person;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  quantity: number;
}

function isCurrency(value: string | null): value is Currency {
  return value !== null && CURRENCIES.includes(value as Currency);
}

function isPaymentMethod(value: string | null): value is PaymentMethod {
  return value !== null && PAYMENT_METHODS.includes(value as PaymentMethod);
}

export function buildRegistrationUrl(context: SaleContext): string {
  const params = new URLSearchParams({
    vendedor: context.seller.name,
    cedula: context.seller.id,
    telefono: context.seller.phone,
    monto: String(context.amount),
    moneda: context.currency,
    modalidad: context.paymentMethod,
    cantidad: String(context.quantity),
  });

  return `${window.location.origin}/registro?${params.toString()}`;
}

export function readSaleContext(params: URLSearchParams, fallbackSeller: Person): SaleContext {
  const rawAmount = Number(params.get('monto'));
  const rawQuantity = Number(params.get('cantidad'));
  const currency = params.get('moneda');
  const paymentMethod = params.get('modalidad');

  return {
    seller: {
      name: params.get('vendedor')?.trim() || fallbackSeller.name,
      id: params.get('cedula')?.trim() || fallbackSeller.id,
      phone: params.get('telefono')?.trim() || fallbackSeller.phone,
    },
    amount: Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 10,
    currency: isCurrency(currency) ? currency : 'USD',
    paymentMethod: isPaymentMethod(paymentMethod) ? paymentMethod : 'PAGO_MOVIL',
    quantity:
      Number.isFinite(rawQuantity) && rawQuantity > 0 ? Math.min(Math.floor(rawQuantity), 50) : 1,
  };
}
