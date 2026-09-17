// services/segmentosService.ts
import type { ReglaSegmento, Segmento } from "../interfaces";
import type { SegmentosFilterParams, ApiResponse, ApiSingleResponse } from "@/interfaces/ApiResponse";
import apiClient from "./api/apiClient";

// Servicio para Segmentos
export const segmentosService = {
  getAll: async (params?: SegmentosFilterParams): Promise<ApiResponse<Segmento>> => {
    const res = await apiClient.get('/segmentos', { params });
    return res.data;
  },

  getById: async (id: number): Promise<ApiSingleResponse<Segmento>> => {
    const res = await apiClient.get(`/segmentos/${id}`);
    return res.data;
  },

  create: async (data: Omit<Segmento, 'id' | 'created_at' | 'updated_at'>) => {
    const res = await apiClient.post('/segmentos', data);
    return res.data;
  },

  update: async (id: number, data: Partial<Segmento>) => {
    const res = await apiClient.put(`/segmentos/${id}`, data);
    return res.data;
  },

  delete: async (id: number) => {
    const res = await apiClient.delete(`/segmentos/${id}`);
    return res.data;
  },

  previsualizar: async (reglas: ReglaSegmento[]) => {
    const res = await apiClient.post('/segmentos/previsualizar', { reglas });
    return res.data;
  },

  aplicarSegmento: async (segmentoId: number) => {
    const res = await apiClient.post(`/segmentos/${segmentoId}/aplicar`);
    return res.data;
  }
};