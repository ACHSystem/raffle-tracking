import type { CreateRaffleInput, Raffle } from '@raffle-tracking/shared';
import { create } from 'zustand';
import { getErrorMessage } from '@/lib/errors';
import { createRaffle, deleteRaffle, getRaffles } from './raffles.api';

interface RafflesState {
  raffles: Raffle[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadRaffles: (force?: boolean) => Promise<void>;
  addRaffle: (input: CreateRaffleInput) => Promise<Raffle>;
  removeRaffle: (id: string) => Promise<void>;
}

export const useRafflesStore = create<RafflesState>((set, get) => ({
  raffles: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  async loadRaffles(force = false) {
    if (get().isLoading || (get().hasLoaded && !force)) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const raffles = await getRaffles();
      set({ raffles, hasLoaded: true });
    } catch (error) {
      set({ error: getErrorMessage(error) });
    } finally {
      set({ isLoading: false });
    }
  },

  async addRaffle(input) {
    const raffle = await createRaffle(input);
    set((state) => ({
      raffles: [raffle, ...state.raffles],
      hasLoaded: true,
      error: null,
    }));
    return raffle;
  },

  async removeRaffle(id) {
    await deleteRaffle(id);
    set((state) => ({
      raffles: state.raffles.filter((raffle) => raffle.id !== id),
    }));
  },
}));
