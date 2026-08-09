import apiClient from "@/services/api/apiClient";
import type { LoginResponse, User } from "../types/auth.types";

const authService = {
    // Login de usuario
    async login(credentials: { email: string; password: string }): Promise<LoginResponse> {
        const response = await apiClient.post('/login', credentials);
        //console.log('Respuesta del servidor:', response.data);
        return response.data;
    },

    // Logout
    logout: async () => {
        const res = await apiClient.post("/log-out");
        return res.data;
    },

    // Obtener token
    getTokenFromStorage(): string | null {
        return localStorage.getItem("token") || sessionStorage.getItem("token");
    },

    // Obtener datos del usuario
    getUserFromStorage(): User | null {
        try {
            const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error("Error obteniendo datos del usuario:", error);
            return null;
        }
    },

    // Verificar si el usuario está autenticado
    isAuthenticated(): boolean {
        return !!this.getTokenFromStorage();
    },

    // Obtener rol del usuario 
    getUserRole(): string | null {
        const user = this.getUserFromStorage();
        return user?.rol || null;
    },

    // Limpiar datos de autenticación
    clearAuthData(): void {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
        localStorage.removeItem("user");
        sessionStorage.removeItem("user");
    }
};

export default authService;