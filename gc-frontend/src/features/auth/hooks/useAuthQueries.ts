import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import authService from "../services/authService";
import { useAuthStore } from "../store/authStore";
import type { User } from "../types/auth.types";

export const authKeys = {
  me: ["auth", "me"] as const,
};

/**
 * Se usa UNA vez en la raíz de la app (ver AuthBootstrap) para saber si hay
 * sesión activa. No hace polling ni refetch en focus: la sesión se revalida
 * naturalmente en cada mutation/401 handler.
 */
export function useMeQuery() {
  const setUser = useAuthStore((s) => s.setUser);
  const setInitialized = useAuthStore((s) => s.setInitialized);

  return useQuery({
    queryKey: authKeys.me,
    queryFn: async () => {
      const user = await authService.getMe();
      setUser(user);
      setInitialized(true);
      return user;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (user: User) => {
      setUser(user);
      queryClient.setQueryData(authKeys.me, user);
      toast.success("¡Inicio de sesión exitoso!");
      navigate("/admin/dashboard", { replace: true });
    },
    onError: (error: any) => {
      const mensaje = error?.response?.data?.mensaje || "Credenciales incorrectas";
      toast.error(mensaje);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const clear = useAuthStore((s) => s.clear);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      clear();
      queryClient.setQueryData(authKeys.me, null);
      queryClient.clear(); // limpia cache de todo lo que dependía del usuario logueado
      navigate("/auth/login");
      toast.success("Sesión cerrada exitosamente");
    },
    onError: () => {
      toast.error("Error al cerrar sesión");
    },
  });
}
