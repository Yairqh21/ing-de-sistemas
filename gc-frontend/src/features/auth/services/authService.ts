import apiClient, { fetchCsrfCookie } from "@/services/api/apiClient";
import type { User } from "../types/auth.types";

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

const authService = {
  async login({ email, password, rememberMe }: LoginCredentials): Promise<User> {
    // Necesario antes de cualquier request que mute estado sin sesión previa
    await fetchCsrfCookie();
    const { data } = await apiClient.post("/login", {
      email,
      password,
      remember: !!rememberMe,
    });
    return data.usuario as User;
  },

  async logout(): Promise<void> {
    await apiClient.post("/log-out");
  },

  /** Devuelve el usuario autenticado o null si no hay sesión (401). */
  async getMe(): Promise<User | null> {
    try {
      const { data } = await apiClient.get("/me");
      return data.usuario as User;
    } catch (error: any) {
      if (error?.response?.status === 401) return null;
      throw error;
    }
  },
};

export default authService;
