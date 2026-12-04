import { create } from 'zustand';
import type { AdminUser } from '@/types/auth.types';

interface AuthState {
  user: AdminUser | null;
  isAuthenticated: boolean;
  setUser: (user: AdminUser | null) => void;
  clearUser: () => void;
}

/**
 * Stores non-sensitive admin profile metadata for client UI state.
 * JWT access & refresh tokens live strictly in Django HttpOnly cookies.
 */
export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  clearUser: () => set({ user: null, isAuthenticated: false }),
}));
