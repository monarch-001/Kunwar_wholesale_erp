import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Organization } from '../features/auth/types';

interface AuthStore {
  user: User | null;
  organization: Organization | null;
  isAuthenticated: boolean;
  setAuth: (user: User, organization: Organization) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      organization: null,
      isAuthenticated: false,
      setAuth: (user, organization) => set({ user, organization, isAuthenticated: true }),
      logout: () => set({ user: null, organization: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
