import { z } from 'zod';
import { isValidCedula, isValidPhone } from './person-format';
import { CURRENCIES, PAYMENT_METHODS } from './tickets.types';

const cedulaSchema = z
  .string()
  .trim()
  .refine(isValidCedula, 'Ingresa una cédula válida (7 u 8 dígitos)');

const phoneSchema = z
  .string()
  .trim()
  .refine(isValidPhone, 'Ingresa un teléfono válido (7 dígitos)');

export function parseTicketNumbers(value: string): string[] {
  return value
    .split(/[\n,;]+/)
    .map((number) => number.trim())
    .filter(Boolean);
}

export const ticketFormSchema = z
  .object({
    buyerName: z.string().trim().min(3, 'Ingresa el nombre completo del comprador'),
    buyerId: cedulaSchema,
    buyerPhone: phoneSchema,
    sellerName: z.string().trim().min(3, 'Ingresa el nombre del vendedor'),
    sellerId: cedulaSchema,
    sellerPhone: phoneSchema,
    quantity: z
      .number()
      .int('La cantidad debe ser un número entero')
      .min(1, 'Debe vender al menos un ticket')
      .max(50, 'El máximo es 50 tickets por registro'),
    ticketNumbers: z.string().trim().min(1, 'Ingresa los números de ticket'),
    amount: z.number().positive('El monto debe ser mayor a cero'),
    currency: z.enum(CURRENCIES),
    paymentMethod: z.enum(PAYMENT_METHODS),
  })
  .superRefine((values, context) => {
    const numbers = parseTicketNumbers(values.ticketNumbers);

    if (numbers.length !== values.quantity) {
      context.addIssue({
        code: 'custom',
        path: ['ticketNumbers'],
        message: `Ingresa exactamente ${values.quantity} número(s) de ticket, separados por coma.`,
      });
    }

    if (new Set(numbers).size !== numbers.length) {
      context.addIssue({
        code: 'custom',
        path: ['ticketNumbers'],
        message: 'Los números de ticket no pueden repetirse.',
      });
    }
  });

export type TicketFormValues = z.input<typeof ticketFormSchema>;

export const registrationFormSchema = z.object({
  name: z.string().trim().min(3, 'Ingresa tu nombre completo'),
  id: cedulaSchema,
  phone: phoneSchema,
});

export type RegistrationFormValues = z.infer<typeof registrationFormSchema>;
