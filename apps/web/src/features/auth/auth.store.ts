import type { Profile } from '@raffle-tracking/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Person } from '@/features/tickets/tickets.types';
import { login as loginRequest } from './auth.api';
import { setAccessToken } from './auth-token';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: Profile['role'];
  seller: Person;
}

export const fallbackSeller: Person = {
  name: 'Vendedor MED COM',
  id: 'V-00.000.000',
  phone: '0414 (555) 0000',
};

export function mapProfileToAuthUser(profile: Profile): AuthUser {
  const displayName = `${profile.firstName} ${profile.lastName}`.trim();

  return {
    id: profile.id,
    username: profile.username,
    displayName,
    role: profile.role,
    seller: {
      name: displayName,
      id: profile.identify,
      phone: profile.phone,
    },
  };
}

interface PersistedAuthState {
  token: string | null;
  user: AuthUser | null;
}

interface AuthState extends PersistedAuthState {
  isLoggingIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateFromProfile: (profile: Profile) => void;
}

export const useAuthStore = create<AuthState>()(
  persist<AuthState, [], [], PersistedAuthState>(
    (set) => ({
      token: null,
      user: null,
      isLoggingIn: false,

      login: async (username, password) => {
        set({ isLoggingIn: true });

        try {
          const response = await loginRequest({ username, password });
          const user = mapProfileToAuthUser(response.user);

          setAccessToken(response.accessToken);
          set({ token: response.accessToken, user, isLoggingIn: false });
        } catch (error) {
          set({ isLoggingIn: false });
          throw error;
        }
      },

      logout: () => {
        setAccessToken(null);
        set({ token: null, user: null });
      },

      updateFromProfile: (profile) => {
        set({ user: mapProfileToAuthUser(profile) });
      },
    }),
    {
      name: 'medcom-auth',
      version: 2,
      partialize: (state) => ({ token: state.token, user: state.user }),
      migrate: (persistedState, version) => {
        if (version < 2) {
          return { token: null, user: null };
        }

        return persistedState as PersistedAuthState;
      },
      onRehydrateStorage: () => (state) => {
        setAccessToken(state?.token ?? null);
      },
    },
  ),
);
