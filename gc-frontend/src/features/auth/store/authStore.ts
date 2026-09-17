import { create } from "zustand";
import type { User } from "../types/auth.types";

interface AuthState {
  user: User | null;
  /** true una vez que ya intentamos cargar la sesión al arrancar la app */
  isInitialized: boolean;
  setUser: (user: User | null) => void;
  setInitialized: (value: boolean) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isInitialized: false,
  setUser: (user) => set({ user }),
  setInitialized: (value) => set({ isInitialized: value }),
  clear: () => set({ user: null }),
}));

// Selectores listos para usar en componentes (evitan re-renders innecesarios)
export const useCurrentUser = () => useAuthStore((state) => state.user);
export const useIsAuthenticated = () => useAuthStore((state) => !!state.user);

export function getUserRole(): string | null {
  return useAuthStore.getState().user?.rol ?? null;
}

export function hasRole(role: string): boolean {
  return getUserRole() === role;
}

export function hasAnyRole(roles: string[]): boolean {
  const role = getUserRole();
  return role !== null && roles.includes(role);
}
