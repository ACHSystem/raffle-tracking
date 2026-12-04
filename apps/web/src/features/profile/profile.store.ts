import type { Profile, UpdateProfileInput } from '@raffle-tracking/shared';
import { create } from 'zustand';
import { useAuthStore } from '@/features/auth/auth.store';
import { getErrorMessage } from '@/lib/errors';
import { getProfile, updateProfile } from './profile.api';

interface ProfileState {
  profile: Profile | null;
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadProfile: (force?: boolean) => Promise<void>;
  saveProfile: (input: UpdateProfileInput) => Promise<Profile>;
  reset: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isLoading: false,
  hasLoaded: false,
  error: null,

  async loadProfile(force = false) {
    if (get().isLoading || (get().hasLoaded && !force)) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const profile = await getProfile();

      set({ profile, hasLoaded: true });
      useAuthStore.getState().updateFromProfile(profile);
    } catch (error) {
      set({ error: getErrorMessage(error) });
    } finally {
      set({ isLoading: false });
    }
  },

  async saveProfile(input) {
    set({ error: null });

    try {
      const profile = await updateProfile(input);

      set({ profile, hasLoaded: true, error: null });
      useAuthStore.getState().updateFromProfile(profile);

      return profile;
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  },

  reset() {
    set({ profile: null, isLoading: false, hasLoaded: false, error: null });
  },
}));
