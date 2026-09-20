import apiClient from "./api/apiClient";
import type { Contacto } from "../interfaces";
import type { ApiResponse, ContactosFilterParams } from "../interfaces/ApiResponse";

const createService = (path: string) => ({
    getAll: async (filtros?: ContactosFilterParams): Promise<ApiResponse<Contacto>> => {
        const params: any = {};
        
        if (filtros?.estado) params.estado = filtros.estado;
        if (filtros?.term) params.term = filtros.term;
        if (filtros?.orden) params.orden = filtros.orden;
        if (filtros?.direccion) params.direccion = filtros.direccion;
        if (filtros?.per_page) params.per_page = filtros.per_page;
        if (filtros?.page) params.page = filtros.page;
                
        const res = await apiClient.get(path, { params });
        //console.log('Datos recibidos en el servicio:', res.data);
        return res.data;
    },
    create: async (data: Partial<Contacto>): Promise<Contacto> => {
        const res = await apiClient.post(path, data);
        return res.data;
    },
    update: async (id: number, data: Partial<Contacto>): Promise<Contacto> => {
        const res = await apiClient.put(`${path}/${id}`, data);
        return res.data;
    },
    getById: async (id: number): Promise<Contacto> => {
        const res = await apiClient.get(`${path}/${id}`);
        return res.data;
    },
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`${path}/${id}`);
    },
    getEstadisticas: async (): Promise<{ data: { total: number, activos: number, inactivos: number, excluidos: number } }> => {
        const res = await apiClient.get(`${path}/estadisticas`);
        return res.data;
    },
});

export const contactoService = createService('/contactos');