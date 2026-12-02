import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Person } from '@/features/tickets/tickets.types';

export interface AuthUser {
  username: string;
  displayName: string;
  seller: Person;
}

export const demoUser: AuthUser = {
  username: 'admin',
  displayName: 'Administrador MED COM',
  seller: {
    name: 'María Rodríguez',
    id: 'V-18.456.789',
    phone: '0414 (555) 0199',
  },
};

interface AuthState {
  user: AuthUser | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (username, password) => {
        const isValid = username.trim().toLowerCase() === 'admin' && password.trim() === 'admin';

        if (isValid) {
          set({ user: demoUser });
        }

        return isValid;
      },
      logout: () => set({ user: null }),
    }),
    { name: 'medcom-auth' },
  ),
);
