import { z } from 'zod';

export const RAFFLE_STATUSES = ['DRAFT', 'ACTIVE', 'FINISHED'] as const;

export const raffleStatusSchema = z.enum(RAFFLE_STATUSES);

export const raffleIdSchema = z.string().min(1, 'El identificador es obligatorio');

const drawDateSchema = z
  .string()
  .min(1, 'La fecha del sorteo es obligatoria')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'La fecha del sorteo no es válida');

const raffleBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(100, 'El nombre no puede superar los 100 caracteres'),
  description: z
    .string()
    .trim()
    .max(500, 'La descripción no puede superar los 500 caracteres')
    .optional(),
  ticketPrice: z
    .number()
    .int('El precio debe ser un número entero')
    .positive('El precio debe ser mayor a cero'),
  drawDate: drawDateSchema,
});

export const createRaffleSchema = raffleBaseSchema.extend({
  status: raffleStatusSchema.default('DRAFT'),
});

export const updateRaffleSchema = raffleBaseSchema.partial().extend({
  status: raffleStatusSchema.optional(),
});

export type RaffleStatus = z.infer<typeof raffleStatusSchema>;
export type CreateRaffleInput = z.infer<typeof createRaffleSchema>;
export type UpdateRaffleInput = z.infer<typeof updateRaffleSchema>;
