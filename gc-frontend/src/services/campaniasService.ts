import type { Campania } from "../interfaces";
import type { ApiResponse, ApiSingleResponse, CampaniasFilterParams } from "../interfaces/ApiResponse";
import apiClient from "./api/apiClient";

const limpiarParams = (params?: Record<string, any>) => {
  if (!params) return {};
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  );
};

export const campaniasService = {
  // Lista paginada -> ApiResponse<Campania> => data: Campania[]
  getAll: (params?: Partial<CampaniasFilterParams>) =>
    apiClient
      .get<ApiResponse<Campania>>("/campanias", { params: limpiarParams(params) })
      .then((r) => r.data),

  // Objeto único -> ApiSingleResponse<Campania> => data: Campania
  getById: (id: number) =>
    apiClient.get<ApiSingleResponse<Campania>>(`/campanias/${id}`).then((r) => r.data),

  create: (data: Omit<Campania, "id" | "created_at" | "updated_at">) =>
    apiClient.post<ApiSingleResponse<Campania>>("/campanias", data).then((r) => r.data),

  update: (id: number, data: Partial<Campania>) =>
    apiClient.put<ApiSingleResponse<Campania>>(`/campanias/${id}`, data).then((r) => r.data),

  delete: (id: number) => apiClient.delete(`/campanias/${id}`).then((r) => r.data),

  cambiarEstado: (id: number, estado: Campania["estado"]) =>
    apiClient
      .patch<ApiSingleResponse<Campania>>(`/campanias/${id}/estado`, { estado })
      .then((r) => r.data),

  getMetricas: (id: number) => apiClient.get(`/campanias/${id}/metricas`).then((r) => r.data),

  iniciar: (id: number) =>
    apiClient.post<ApiSingleResponse<Campania>>(`/campanias/${id}/iniciar`).then((r) => r.data),
  pausar: (id: number) =>
    apiClient.post<ApiSingleResponse<Campania>>(`/campanias/${id}/pausar`).then((r) => r.data),
  reanudar: (id: number) =>
    apiClient.post<ApiSingleResponse<Campania>>(`/campanias/${id}/reanudar`).then((r) => r.data),
  cancelar: (id: number) =>
    apiClient.post<ApiSingleResponse<Campania>>(`/campanias/${id}/cancelar`).then((r) => r.data),
  enviarTest: (id: number) => apiClient.post(`/campanias/${id}/enviartest`).then((r) => r.data),
};