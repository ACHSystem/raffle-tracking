import type { RaffleStatus } from '../schemas/raffle.js';

export interface Raffle {
  id: string;
  name: string;
  description: string | null;
  ticketPrice: number;
  drawDate: string;
  status: RaffleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface HealthResponse {
  status: 'ok';
  database: 'connected';
  timestamp: string;
}
