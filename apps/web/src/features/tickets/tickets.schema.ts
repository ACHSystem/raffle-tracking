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

export const ticketFormSchema = z.object({
  buyerName: z.string().trim().min(3, 'Ingresa el nombre completo del comprador'),
  buyerId: cedulaSchema,
  buyerPhone: phoneSchema,
  quantity: z
    .string()
    .trim()
    .min(1, 'Ingresa la cantidad de tickets')
    .regex(/^\d+$/, 'La cantidad solo puede contener números')
    .refine((value) => {
      const quantity = Number(value);
      return quantity >= 1 && quantity <= 50;
    }, 'La cantidad debe estar entre 1 y 50'),
  amount: z.number().positive('El monto debe ser mayor a cero'),
  currency: z.enum(CURRENCIES),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

export type TicketFormValues = z.input<typeof ticketFormSchema>;

export const registrationFormSchema = z.object({
  name: z.string().trim().min(3, 'Ingresa tu nombre completo'),
  id: cedulaSchema,
  phone: phoneSchema,
});

export type RegistrationFormValues = z.infer<typeof registrationFormSchema>;
