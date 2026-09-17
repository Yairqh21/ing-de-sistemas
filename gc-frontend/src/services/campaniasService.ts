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
  optimizarTexto: (segment_description: string, base_subject: string, base_html: string) =>
    apiClient.post<{success: boolean; data: {optimized_subject: string, optimized_html: string}}>('/campanias/optimizar-texto', {
      segment_description,
      base_subject,
      base_html
    }).then((r) => r.data),

  /** Ejecuta segmentación Email-RFM sobre los contactos de la campaña */
  segmentar: (id: number) =>
    apiClient.post<{
      success: boolean;
      message: string;
      data: {
        total_contactos: number;
        nuevos: number;
        con_historial: number;
        distribucion: Record<string, number>;
        segments: Array<{ client_id: number; segment_label: string; segment_id: number }>;
      };
    }>(`/campanias/${id}/segmentar`).then((r) => r.data),

  /** Obtiene métricas IA (segmentos, score conversión, emails omitidos) de una campaña */
  getMlInsights: (id: number) =>
    apiClient.get<{
      success: boolean;
      data: {
        segmentos: Record<string, number>;
        score_promedio: number | null;
        emails_omitidos_ia: number;
        emails_enviados: number;
        total_emails: number;
        contactos_segmentados: number;
      };
    }>(`/campanias/${id}/ml-insights`).then((r) => r.data),
};