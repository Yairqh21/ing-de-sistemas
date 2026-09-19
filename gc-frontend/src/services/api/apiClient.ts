import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:8000' : window.location.origin);

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
  withXSRFToken: true,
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

