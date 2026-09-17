// services/plantillaService.ts
import type { ApiResponse, ApiSingleResponse, PlantillasFilterParams } from "@/interfaces/ApiResponse";
import type { Plantilla, PlantillaFormData } from "@/interfaces";
import apiClient from "./api/apiClient";

export const plantillasService = {
  getAll: async (params?: PlantillasFilterParams): Promise<ApiResponse<Plantilla>> => {
    const res = await apiClient.get("/plantillas", { params });
    return res.data;
  },

  getById: async (id: number): Promise<ApiSingleResponse<Plantilla>> => {
    const res = await apiClient.get(`/plantillas/${id}`);
    return res.data;
  },

  create: async (data: PlantillaFormData): Promise<ApiSingleResponse<Plantilla>> => {
    const res = await apiClient.post("/plantillas", data);
    return res.data;
  },

  update: async (id: number, data: Partial<PlantillaFormData>): Promise<ApiSingleResponse<Plantilla>> => {
    const res = await apiClient.put(`/plantillas/${id}`, data);
    return res.data;
  },

  delete: (id: number) => apiClient.delete(`/plantillas/${id}`),

  previsualizar: (contenido_html: string) =>
    apiClient.post("/plantillas/previsualizar", { contenido_html }),

  duplicar: (id: number) => apiClient.post(`/plantillas/${id}/duplicar`),

  cambiarEstado: (id: number, estado: Plantilla["estado"]) =>
    apiClient.patch(`/plantillas/${id}/estado`, { estado }),
};

