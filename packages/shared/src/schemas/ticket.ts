import { z } from 'zod';

export const generateTicketNumbersSchema = z.object({
  raffleId: z.string().min(1, 'El identificador de la rifa es obligatorio'),
  quantity: z
    .number()
    .int('La cantidad debe ser un número entero')
    .min(1, 'Debe generar al menos un número')
    .max(50, 'El máximo es 50 números por solicitud'),
});

export type GenerateTicketNumbersInput = z.infer<typeof generateTicketNumbersSchema>;
