import type { Campania } from "../interfaces";
import type { ApiResponse, CampaniasFilterParams } from "../interfaces/ApiResponse";
import apiClient from "./api/apiClient";

// Servicio para Campañas
export const campaniasService = {
  /**
   * Get all campaings with optional filter params
   *
   * @param {CampaniasFilterParams} [params] - Optional filter params
   * @returns {Promise<any>} - Promise with response data
   */
  getAll: async (params?: {
    search?: string;
    estado?: string;
    per_page?: number;
    page?: number;
    sort?: string;
    order?: string;
  }) => {
    // Filtrar parámetros que sean undefined o string vacío
    const filteredParams: Record<string, any> = {};

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          filteredParams[key] = value;
        }
      });
    }

    const response = await apiClient.get("/campanias", { params: filteredParams });
    return response.data;
  },

  getById: (id: number) => apiClient.get(`/campanias/${id}`),
  create: (data: Omit<Campania, "id" | "created_at" | "updated_at">) =>
    apiClient.post("/campanias", data),
  update: (id: number, data: Partial<Campania>) => apiClient.put(`/campanias/${id}`, data),
  delete: (id: number) => apiClient.delete(`/campanias/${id}`),
  cambiarEstado: (id: number, estado: Campania["estado"]) =>
    apiClient.patch(`/campanias/${id}/estado`, { estado }),
  getMetricas: (id: number) => apiClient.get(`/campanias/${id}/metricas`),
  iniciar: (id: number) => apiClient.post(`/campanias/${id}/iniciar`),
  pausar: (id: number) => apiClient.post(`/campanias/${id}/pausar`),
  reanudar: (id: number) => apiClient.post(`/campanias/${id}/reanudar`),
  cancelar: (id: number) => apiClient.post(`/campanias/${id}/cancelar`),
  enviarTest: (id: number) => apiClient.post(`campanias/${id}/enviartest`),
};
