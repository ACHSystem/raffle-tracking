import type { Raffle } from '@raffle-tracking/shared';
import { api } from '@/lib/api';

export async function getCurrentRaffle(): Promise<Raffle> {
  const { data } = await api.get<Raffle>('/raffles/current');
  return data;
}
