import apiClient from "@/services/api/apiClient";

const BASE_PATH = "/reportes";

const reporteService = {
  // Métricas principales del dashboard
  obtenerMetricasGenerales: async (rango?: string) => {
    const { data } = await apiClient.get(`${BASE_PATH}/metricas-generales`, {
      params: { rango },
    });
    return data;
  },

  obtenerEnviosPorDia: async (dias?: number) => {
    const { data } = await apiClient.get(`${BASE_PATH}/envios-por-dia`, {
      params: { dias },
    });
    return data;
  },

  obtenerRendimientoCampanias: async (limite?: number) => {
    const { data } = await apiClient.get(`${BASE_PATH}/rendimiento-campanias`, {
      params: { limite },
    });
    return data;
  },

  // obtenerClicsPorEnlace: async (limite?: number) => {
  //   const { data } = await apiClient.get(`${BASE_PATH}/clics-por-enlace`, {
  //     params: { limite },
  //   });

  //   return data;
  // },

  obtenerClicsPorEnlace: async (limite?: number, campaniaId?: number | null) => {
    const { data } = await apiClient.get(`${BASE_PATH}/clics-por-enlace`, {
      params: {
        limite,
        ...(campaniaId ? { campania_id: campaniaId } : {}),
      },
    });
    return data;
  },

  obtenerListaCampanias: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/lista-campanias`);
    return data;
  },

  obtenerTendenciaMensual: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/tendencia-mensual`);
    return data;
  },

  // Nuevos endpoints para métricas adicionales
  obtenerDispositivosMasUsados: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/dispositivos-mas-usados`);
    return data;
  },

  obtenerTiempoPromedioApertura: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/tiempo-promedio-apertura`);
    return data;
  },

  obtenerCampaniasActivas: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/campanias-activas`);
    return data;
  },

  obtenerHorasPico: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/horas-pico`);
    return data;
  },

  obtenerResumenRapido: async () => {
    const { data } = await apiClient.get(`${BASE_PATH}/resumen-rapido`);
    return data;
  },

  // Método para cargar todos los datos del dashboard de una vez
  obtenerDashboardCompleto: async (rango: string = "7dias") => {
    const params = {
      dias: rango === "7dias" ? 7 : rango === "30dias" ? 30 : 7,
      limite: 10,
    };

    try {
      const [
        metricasGenerales,
        enviosPorDia,
        tendenciaMensual,
        rendimientoCampanias,
        clicsPorEnlace,
        resumenRapido,
      ] = await Promise.all([
        reporteService.obtenerMetricasGenerales(rango),
        reporteService.obtenerEnviosPorDia(params.dias),
        reporteService.obtenerTendenciaMensual(),
        reporteService.obtenerRendimientoCampanias(params.limite),
        reporteService.obtenerClicsPorEnlace(6),
        reporteService.obtenerResumenRapido(),
      ]);

      return {
        metricasGenerales,
        enviosPorDia,
        tendenciaMensual,
        rendimientoCampanias,
        clicsPorEnlace,
        resumenRapido,
      };
    } catch (error) {
      console.error("Error cargando dashboard completo:", error);
      throw error;
    }
  },

  // obtenerGraficasCampania: async (campaniaId: number) => {
  //   const params = { campania_id: campaniaId };
  //   const [enviosPorDia, tendenciaMensual, clicsPorEnlace, rendimiento] = await Promise.all([
  //     apiClient.get(`${BASE_PATH}/campania/envios-por-dia`, { params }),
  //     apiClient.get(`${BASE_PATH}/campania/tendencia-mensual`, { params }),
  //     apiClient.get(`${BASE_PATH}/campania/clics-por-enlace`, { params }),
  //     apiClient.get(`${BASE_PATH}/campania/rendimiento`, { params }),
  //   ]);
  //   return {
  //     enviosPorDia: enviosPorDia.data,
  //     tendenciaMensual: tendenciaMensual.data,
  //     clicsPorEnlace: clicsPorEnlace.data,
  //     rendimiento: rendimiento.data,
  //   };
  // },

  obtenerGraficasCampania: async (campaniaId: number, desde?: string, hasta?: string) => {
    const paramsEnvios = {
      campania_id: campaniaId,
      ...(desde ? { desde } : {}),
      ...(hasta ? { hasta } : {}),
    };
    const paramsCampania = { campania_id: campaniaId };

    const [enviosPorDia, clicsPorEnlace, rendimiento] = await Promise.all([
      apiClient.get(`${BASE_PATH}/campania/envios-por-dia`, { params: paramsEnvios }),
      apiClient.get(`${BASE_PATH}/campania/clics-por-enlace`, { params: paramsCampania }),
      apiClient.get(`${BASE_PATH}/campania/rendimiento`, { params: paramsCampania }),
    ]);
    return {
      enviosPorDia: enviosPorDia.data,
      clicsPorEnlace: clicsPorEnlace.data,
      rendimiento: rendimiento.data,
    };
  },
};

export default reporteService;
