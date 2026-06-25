// authStore.ts: Zustand client store tracking sessions, user profiles, and security states
import { create } from "zustand";
import { Profile } from "../types/database";

interface AuthState {
  user: Profile | null;
  sessionToken: string | null;
  isLoading: boolean;
  setUser: (user: Profile | null) => void;
  setSessionToken: (token: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  sessionToken: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setSessionToken: (sessionToken) => set({ sessionToken }),
  setIsLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, sessionToken: null, isLoading: false }),
}));
export default useAuthStore;
