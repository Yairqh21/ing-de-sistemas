import type { ApiResponse, PlantillasFilterParams } from "@/interfaces/ApiResponse";
import type { Plantilla, PlantillaFormData } from "@/interfaces";
import apiClient from "./api/apiClient";

export const plantillasService = {
  getAll: async (params?: PlantillasFilterParams): Promise<ApiResponse<Plantilla>> => {
    const res = await apiClient.get("/plantillas", { params });

    // console.log({ responseDebug: res.data });

    return res.data;
  },

  getById: (id: number) => apiClient.get(`/plantillas/${id}`),

  create: (data: PlantillaFormData) => apiClient.post("/plantillas", data),

  update: (id: number, data: Partial<PlantillaFormData>) =>
    apiClient.put(`/plantillas/${id}`, data),

  delete: (id: number) => apiClient.delete(`/plantillas/${id}`),

  previsualizar: (contenido_html: string) =>
    apiClient.post("/plantillas/previsualizar", { contenido_html }),

  duplicar: (id: number) => apiClient.post(`/plantillas/${id}/duplicar`),

  cambiarEstado: (id: number, estado: Plantilla["estado"]) =>
    apiClient.patch(`/plantillas/${id}/estado`, { estado }),
};
