import { z } from 'zod';

export const USER_ROLES = ['ADMIN', 'SELLER', 'CLIENT'] as const;

export const userRoleSchema = z.enum(USER_ROLES);

const nameSchema = z
  .string()
  .trim()
  .min(2, 'El nombre debe tener al menos 2 caracteres')
  .max(60, 'El nombre no puede superar los 60 caracteres');

const usernameSchema = z
  .string()
  .trim()
  .min(3, 'El usuario debe tener al menos 3 caracteres')
  .max(40, 'El usuario no puede superar los 40 caracteres')
  .regex(
    /^[a-zA-Z0-9._-]+$/,
    'El usuario solo puede contener letras, números, puntos, guiones y guiones bajos',
  );

const identifySchema = z
  .string()
  .trim()
  .regex(/^V-\d{1,2}\.\d{3}\.\d{3}$/, 'La cédula debe tener el formato V-12.345.678');

const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^0(412|422|416|426|414|424) \(\d{3}\) \d{4}$/,
    'El teléfono debe tener el formato 0414 (555) 0199',
  );

export const updateProfileSchema = z
  .object({
    firstName: nameSchema.optional(),
    lastName: nameSchema.optional(),
    username: usernameSchema.optional(),
    identify: identifySchema.optional(),
    phone: phoneSchema.optional(),
  })
  .refine((value) => Object.values(value).some((item) => item !== undefined), {
    message: 'Debes indicar al menos un campo para actualizar',
  });

export type UserRole = z.infer<typeof userRoleSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
