// features/dashboard/hooks/useDashboard.ts
import { useQuery } from "@tanstack/react-query";
import reporteService from "../service/reporte.service";

export function useMetricasGenerales(rango: string) {
  return useQuery({
    queryKey: ["dashboard", "metricas-generales", rango],
    queryFn: () => reporteService.obtenerMetricasGenerales(rango),
  });
}

export function useEnviosPorDia(rango: string) {
  const dias = rango === "7dias" ? 7 : rango === "30dias" ? 30 : 7;
  return useQuery({
    queryKey: ["dashboard", "envios-por-dia", dias],
    queryFn: () => reporteService.obtenerEnviosPorDia(dias),
  });
}

export function useTendenciaMensual() {
  return useQuery({
    queryKey: ["dashboard", "tendencia-mensual"],
    queryFn: () => reporteService.obtenerTendenciaMensual(),
    staleTime: 5 * 60 * 1000, // cambia poco, cache más larga
  });
}

export function useRendimientoCampanias() {
  return useQuery({
    queryKey: ["dashboard", "rendimiento-campanias"],
    queryFn: () => reporteService.obtenerRendimientoCampanias(),
  });
}

export function useResumenRapido() {
  return useQuery({
    queryKey: ["dashboard", "resumen-rapido"],
    queryFn: () => reporteService.obtenerResumenRapido(),
  });
}

export function useListaCampanias() {
  return useQuery({
    queryKey: ["dashboard", "lista-campanias"],
    queryFn: () => reporteService.obtenerListaCampanias(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useClicsPorEnlace(campaniaId: number | null) {
  return useQuery({
    queryKey: ["dashboard", "clics-por-enlace", campaniaId],
    queryFn: () => reporteService.obtenerClicsPorEnlace(6, campaniaId),
    enabled: campaniaId !== null, // no dispara hasta que haya campaña seleccionada
  });
}