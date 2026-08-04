import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000, // 30s era demasiado; si tu backend responde bien esto sobra de margen
  withCredentials: true, // envía/recibe la cookie de sesión httpOnly
  withXSRFToken: true, // adjunta automáticamente el header X-XSRF-TOKEN
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/**
 * Sanctum requiere pedir esta cookie CSRF antes de cualquier request que
 * cambie estado (login, register, logout) mientras el usuario todavía no
 * tiene sesión. Una vez que axios ve la cookie XSRF-TOKEN, la adjunta sola
 * en las siguientes peticiones gracias a xsrfCookieName/xsrfHeaderName.
 */
export async function fetchCsrfCookie(): Promise<void> {
  await axios.get(`${API_URL}/sanctum/csrf-cookie`, { withCredentials: true });
}

export default apiClient;

