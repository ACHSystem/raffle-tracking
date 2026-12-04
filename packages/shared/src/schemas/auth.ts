import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'El usuario es obligatorio')
    .max(40, 'El usuario no puede superar los 40 caracteres'),
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria')
    .max(100, 'La contraseña no puede superar los 100 caracteres'),
});

export type LoginInput = z.infer<typeof loginSchema>;
