import type { GeneratedTicketNumbers } from '@raffle-tracking/shared';
import { api } from '@/lib/api';

export async function generateTicketNumbers(raffleId: string, quantity: number): Promise<string[]> {
  const { data } = await api.post<GeneratedTicketNumbers>('/tickets/numbers', {
    raffleId,
    quantity,
  });

  return data.numbers;
}
