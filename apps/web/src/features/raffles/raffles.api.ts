import type { CreateRaffleInput, HealthResponse, Raffle } from '@raffle-tracking/shared';
import { api } from '@/lib/api';

export async function getRaffles(): Promise<Raffle[]> {
  const { data } = await api.get<Raffle[]>('/raffles');
  return data;
}

export async function createRaffle(input: CreateRaffleInput): Promise<Raffle> {
  const { data } = await api.post<Raffle>('/raffles', input);
  return data;
}

export async function deleteRaffle(id: string): Promise<void> {
  await api.delete(`/raffles/${id}`);
}

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health');
  return data;
}
