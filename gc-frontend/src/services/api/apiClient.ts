import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const apiClient = axios.create({
  // baseURL: "http://localhost:8000/api", //"http://localhost:8000/api",
  baseURL: "https://apis.logosperu.com/api-desarrollo/masivos/public/api", //"http://localhost:8000/api",
  timeout: 30000,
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

