import type { Raffle } from '@raffle-tracking/shared';
import { create } from 'zustand';
import { getErrorMessage } from '@/lib/errors';
import { getCurrentRaffle } from './raffles.api';

interface CurrentRaffleState {
  raffle: Raffle | null;
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadCurrentRaffle: (force?: boolean) => Promise<void>;
  reset: () => void;
}

export const useCurrentRaffleStore = create<CurrentRaffleState>((set, get) => ({
  raffle: null,
  isLoading: false,
  hasLoaded: false,
  error: null,

  async loadCurrentRaffle(force = false) {
    if (get().isLoading || (get().hasLoaded && !force)) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const raffle = await getCurrentRaffle();
      set({ raffle, hasLoaded: true });
    } catch (error) {
      set({ raffle: null, error: getErrorMessage(error) });
    } finally {
      set({ isLoading: false });
    }
  },

  reset() {
    set({ raffle: null, isLoading: false, hasLoaded: false, error: null });
  },
}));
