export const CEDULA_PREFIXES = ['V'] as const;
export type CedulaPrefix = (typeof CEDULA_PREFIXES)[number];

export const PHONE_PREFIXES = ['0412', '0422', '0416', '0426', '0414', '0424'] as const;
export type PhonePrefix = (typeof PHONE_PREFIXES)[number];

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCedulaDigits(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseCedula(value?: string): { prefix: CedulaPrefix; digits: string } {
  const prefixMatch = value
    ?.trim()
    .toUpperCase()
    .match(/^[A-Z]/);
  const prefix = CEDULA_PREFIXES.find((item) => item === prefixMatch?.[0]) ?? 'V';
  const digits = onlyDigits(value ?? '').slice(0, 8);

  return { prefix, digits };
}

export function formatCedulaValue(prefix: CedulaPrefix, digits: string): string {
  return `${prefix}-${formatCedulaDigits(digits)}`;
}

export function isValidCedula(value: string): boolean {
  const trimmed = value.trim();
  const digits = onlyDigits(trimmed);

  return /^V/i.test(trimmed) && digits.length >= 7 && digits.length <= 8;
}

export function formatPhoneDigits(digits: string): string {
  if (!digits) {
    return '';
  }

  if (digits.length <= 3) {
    return `(${digits}`;
  }

  return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
}

export function parsePhone(value?: string): { prefix: PhonePrefix; digits: string } {
  const allDigits = onlyDigits(value ?? '');
  const prefix = PHONE_PREFIXES.find((item) => allDigits.startsWith(item)) ?? '0412';
  const digits = allDigits.startsWith(prefix)
    ? allDigits.slice(prefix.length, prefix.length + 7)
    : allDigits.slice(0, 7);

  return { prefix, digits };
}

export function formatPhoneValue(prefix: PhonePrefix, digits: string): string {
  return `${prefix} ${formatPhoneDigits(digits)}`.trim();
}

export function isValidPhone(value: string): boolean {
  const digits = onlyDigits(value);
  const prefix = PHONE_PREFIXES.find((item) => digits.startsWith(item));

  if (!prefix) {
    return false;
  }

  return digits.length === prefix.length + 7;
}
