import type { ListaContactos } from "../interfaces";
import type { ListasContactosFilterParams, ApiResponse, ApiSingleResponse } from "@/interfaces/ApiResponse";
import apiClient from "./api/apiClient";

export const listasService = {
  getAll: async (params?: ListasContactosFilterParams): Promise<ApiResponse<ListaContactos>> => {
    const res = await apiClient.get("/listas-contactos", { params });
    return res.data;
  },

  getById: async (id: number): Promise<ApiSingleResponse<ListaContactos>> => {
    const res = await apiClient.get(`/listas-contactos/${id}`);
    return res.data;
  },

  create: async (data: Pick<ListaContactos, "nombre" | "descripcion">): Promise<ApiSingleResponse<ListaContactos>> => {
    const res = await apiClient.post("/listas-contactos", data);
    return res.data;
  },

  update: async (id: number, data: Partial<ListaContactos>): Promise<ApiSingleResponse<ListaContactos>> => {
    const res = await apiClient.put(`/listas-contactos/${id}`, data);
    return res.data;
  },

  delete: async (id: number) => {
    const res = await apiClient.delete(`/listas-contactos/${id}`);
    return res.data;
  },

  // importarContactos: async (file: File, listaId?: number) => {
  //   const formData = new FormData();
  //   formData.append("file", file);
  //   if (listaId) formData.append("listaId", listaId.toString());

  //   const res = await apiClient.post(`/contactos/importar`, formData, {
  //     headers: { "Content-Type": "multipart/form-data" },
  //   });
  //   return res.data;
  // },

  importarContactos: (file: File, listaId?: number) => {
    const formData = new FormData();
    formData.append("file", file);
    if (listaId) formData.append("listaId", listaId.toString());

    return apiClient.post(`/contactos/importar`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  agregarContactos: async (listaId: number, contactosIds: number[]) => {
    const res = await apiClient.post(`/listas-contactos/${listaId}/agregar-contactos`, {
      contactos: contactosIds,
    });
    return res.data;
  },

  eliminarContactos: async (listaId: number, contactosIds: number[]) => {
    const res = await apiClient.post(`/listas-contactos/${listaId}/remover-contactos`, {
      contactos: contactosIds,
    });
    return res.data;
  },

  cambiarEstado: async (id: number, estado: ListaContactos["estado"]) => {
    const res = await apiClient.patch(`/listas-contactos/${id}/estado`, { estado });
    return res.data;
  },

  /** Ejecuta segmentación Email-RFM sobre los contactos de la lista */
  segmentar: async (id: number): Promise<{
    success: boolean;
    message: string;
    data: {
      total_contactos: number;
      nuevos: number;
      con_historial: number;
      agregados_a_lista: number;
      distribucion: Record<string, number>;
    };
  }> => {
    const res = await apiClient.post(`/listas-contactos/${id}/segmentar`);
    return res.data;
  },
};
