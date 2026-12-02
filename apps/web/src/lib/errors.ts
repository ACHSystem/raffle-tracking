import type { ApiErrorBody } from '@raffle-tracking/shared';
import axios from 'axios';

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (error.code === 'ERR_NETWORK') {
      return 'No pudimos conectar con la API. Verifica que el backend esté corriendo.';
    }

    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (message) {
      return message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}
