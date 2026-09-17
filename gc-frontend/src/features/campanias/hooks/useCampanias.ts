// features/campanias/hooks/useCampanias.ts
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { campaniasService } from "@/services/campaniasService";
import { listasService } from "@/services/listasService";
import { plantillasService } from "@/services/plantillaService";
import { notify } from "@/utils/notify";
import reporteService from "@/features/dashboard/service/reporte.service";
import type { CampaniasFilterParams } from "@/interfaces/ApiResponse";

export function useMetricasCampania(campaniaId: number) {
  return useQuery({
    queryKey: ["campanias", "metricas", campaniaId],
    queryFn: () => campaniasService.getMetricas(campaniaId),
  });
}

export function useGraficasCampania(campaniaId: number) {
  return useQuery({
    queryKey: ["campanias", "graficas", campaniaId],
    queryFn: () => reporteService.obtenerGraficasCampania(campaniaId),
  });
}

export function useEnviosPorDia(campaniaId: number, desde: string, hasta: string) {
  return useQuery({
    queryKey: ["campanias", "enviosPorDia", campaniaId, desde, hasta],
    queryFn: () => reporteService.obtenerGraficasCampania(campaniaId, desde, hasta),
    select: (data) => data.enviosPorDia, // solo extrae lo que usas, evita transformar en cada render
  });
}

const KEYS = {
  all: ["campanias"] as const,
  list: (filtros: CampaniasFilterParams) => [...KEYS.all, "list", filtros] as const,
  detail: (id: number) => [...KEYS.all, "detail", id] as const,
};

export function useCampaniasList(filtros: CampaniasFilterParams) {
  return useQuery({
    queryKey: KEYS.list(filtros),
    queryFn: () => campaniasService.getAll(filtros),
    placeholderData: keepPreviousData, // evita parpadeo al cambiar de página/filtro
  });
}

export function useCampaniaDetail(id?: number) {
  return useQuery({
    queryKey: KEYS.detail(id!),
    queryFn: () => campaniasService.getById(id!),
    enabled: !!id, // no dispara si no hay id
  });
}

// Datos de referencia: listas y plantillas cambian poco, cache larga
export function useListasReferencia() {
  return useQuery({
    queryKey: ["listas"],
    queryFn: () => listasService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 min sin refetch
  });
}

export function usePlantillasReferencia() {
  return useQuery({
    queryKey: ["plantillas"],
    queryFn: () => plantillasService.getAll(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCrearCampania() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: campaniasService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      notify("success", "Campaña creada correctamente");
    },
    onError: () => notify("error", "No se pudo crear la campaña"),
  });
}

export function useCambiarEstadoCampania() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accion }: { id: number; accion: string }) => {
      switch (accion) {
        case "iniciar": return campaniasService.iniciar(id);
        case "pausar": return campaniasService.pausar(id);
        case "reanudar": return campaniasService.reanudar(id);
        case "cancelar": return campaniasService.cancelar(id);
        case "completar": return campaniasService.cambiarEstado(id, "completada");
        default: return Promise.reject(new Error("Acción no reconocida"));
      }
    },
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
    onError: () => notify("error", "No se pudo cambiar el estado de la campaña"),
  });
}

export function useEliminarCampania() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: campaniasService.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      notify("success", "Campaña eliminada");
    },
    onError: () => notify("error", "No se pudo eliminar la campaña"),
  });
}