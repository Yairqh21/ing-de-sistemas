import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import type { ListaContactos, Segmento, Plantilla, Campania } from "../../../interfaces";

import { Plus } from "lucide-react";

import { campaniasService } from "../../../services/campaniasService";
import { listasService } from "../../../services/listasService";
import { segmentosService } from "../../../services/segmentosService";
import { plantillasService } from "../../../services/plantillaService";

import TablaCampanias from "../components/TablaCampania";
import FormModalCampania from "../components/FormModalCampania";
import DetalleCampaniaPage from "./DetalleCampaniaPage";
import { FilterSelect } from "@/components/common/FilterSelect";
import PaginacionPerPage from "@/components/common/PaginacionPerPage";
import PaginacionPage from "@/components/common/PaginacionPage";
import CardCampanias from "../components/CardCampanias";

import { opciones } from "../utils/getEstadoIcon";
import type { ApiResponse } from "@/interfaces/ApiResponse";
import { confirmToast } from "@/components/ui/ConfirmToast";

const CampaniasPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Leer filtros y paginación desde la URL
  const filtroEstado = searchParams.get("estado") || "";
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const itemsPerPage = parseInt(searchParams.get("per_page") || "10", 10);

  // Estados principales
  const [campanias, setCampanias] = useState<Campania[]>([]);
  const [apiResponse, setApiResponse] = useState<ApiResponse<Campania> | null>(null);
  const [campaniaSeleccionada, setCampaniaSeleccionada] = useState<Campania | null>(null);
  const [listas, setListas] = useState<ListaContactos[]>([]);
  const [segmentos, setSegmentos] = useState<Segmento[]>([]);
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Cargar campañas con filtros y paginación
  const cargarCampanias = useCallback(async () => {
    try {
      setLoading(true);
      const response = await campaniasService.getAll({
        estado: filtroEstado || undefined,
        per_page: itemsPerPage,
        page: currentPage,
        sort: "created_at",
        order: "desc",
      });

      if (response.success) {
        setApiResponse(response);
        setCampanias(response.data || []);
      } else {
        setApiResponse(null);
        setCampanias([]);
      }
    } catch (error) {
      console.error("Error al cargar campañas:", error);
      setApiResponse(null);
      setCampanias([]);
    } finally {
      setLoading(false);
    }
  }, [filtroEstado, itemsPerPage, currentPage]);

  // Cargar datos de referencia (listas, segmentos, plantillas) - solo una vez
  const cargarDatosReferencia = useCallback(async () => {
    try {
      const [listasRes, plantillasRes] = await Promise.all([
        listasService.getAll(),
        plantillasService.getAll(),
      ]);

      setListas(listasRes.data || []);
      setPlantillas(plantillasRes.data || []);
    } catch (error) {
      console.error("Error al cargar datos de referencia:", error);
    }
  }, []);

  // Cargar detalle de una campaña específica
  const cargarCampaniaDetalle = async (campaniaId: number) => {
    try {
      setLoading(true);
      const response = await campaniasService.getById(campaniaId);
      setCampaniaSeleccionada(response.data?.data || response.data || null);
    } catch (error) {
      console.error("Error al cargar detalle de campaña:", error);
      navigate("/admin/campanias");
    } finally {
      setLoading(false);
    }
  };

  // Crear nueva campaña
  const handleCreateCampania = async (data: any) => {
    try {
      setLoading(true);
      await campaniasService.create(data);
      setShowForm(false);
      // Volver a página 1 tras crear
      setSearchParams((prev) => {
        prev.set("page", "1");
        return prev;
      });
      await cargarCampanias();
    } catch (error) {
      console.error("Error al crear campaña:", error);
    } finally {
      setLoading(false);
    }
  };

  // Cambiar estado de campaña
  const handleCambiarEstado = async (campaniaId: number, accion: string) => {
    try {
      switch (accion) {
        case "iniciar":
          await campaniasService.iniciar(campaniaId);
          break;
        case "pausar":
          await campaniasService.pausar(campaniaId);
          break;
        case "reanudar":
          await campaniasService.reanudar(campaniaId);
          break;
        case "cancelar":
          await campaniasService.cancelar(campaniaId);
          break;
        case "completar":
          await campaniasService.cambiarEstado(campaniaId, "completada");
          break;
        default:
          return;
      }

      await cargarCampanias();

      if (campaniaSeleccionada?.id === campaniaId) {
        await cargarCampaniaDetalle(campaniaId);
      }
    } catch (error) {
      console.error("Error al cambiar estado:", error);
    }
  };

  // Eliminar campaña
  const handleEliminarCampania = async (campaniaId: number) => {
    confirmToast({
      title: "¿Eliminar esta campaña?",
      description:
        "Esta acción no se puede deshacer. La campaña y sus estadísticas se eliminarán permanentemente.",
      confirmLabel: "Sí, eliminar",
      cancelLabel: "Cancelar",
      onConfirm: async () => {
        try {
          await campaniasService.delete(campaniaId);
          await cargarCampanias();
        } catch (error) {
          console.error("Error al eliminar campaña:", error);
        }
      },
      onCancel: () => {},
    });
  };

  // Cambiar página
  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set("page", String(newPage));
      return prev;
    });
  };

  // Cambiar filtro estado
  const handleFiltroEstadoChange = (val: string) => {
    setSearchParams((prev) => {
      if (val) {
        prev.set("estado", val);
      } else {
        prev.delete("estado");
      }
      prev.set("page", "1");
      return prev;
    });
  };

  // Cambiar items por página
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setSearchParams((prev) => {
      prev.set("per_page", String(newItemsPerPage));
      prev.set("page", "1");
      return prev;
    });
  };

  // Carga inicial
  useEffect(() => {
    cargarDatosReferencia();
  }, []);

  // 🔥 FORZAR PARAMS EN URL SI NO EXISTEN
  useEffect(() => {
    const hasPage = searchParams.get("page");
    const hasPerPage = searchParams.get("per_page");

    if (!hasPage || !hasPerPage) {
      setSearchParams((prev) => {
        if (!hasPage) prev.set("page", "1");
        if (!hasPerPage) prev.set("per_page", "10");
        return prev;
      });
    }
  }, []);

  // Recargar campañas cuando cambien filtros o paginación
  // useEffect(() => {
  //   cargarCampanias();
  // }, [cargarCampanias]);

  // 🔥 SOLO CARGAR CUANDO LOS PARAMS YA EXISTAN
  useEffect(() => {
    if (!searchParams.get("page") || !searchParams.get("per_page")) return;

    cargarCampanias();
  }, [cargarCampanias, searchParams]);

  // Cargar detalle cuando cambie el ID en la URL
  useEffect(() => {
    if (id) {
      const campaniaId = parseInt(id, 10);
      if (!isNaN(campaniaId)) {
        cargarCampaniaDetalle(campaniaId);
      }
    } else {
      setCampaniaSeleccionada(null);
    }
  }, [id]);

  // Vista de detalle
  if (id) {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#01D69D]"></div>
        </div>
      );
    }

    if (campaniaSeleccionada) {
      return (
        <DetalleCampaniaPage
          campania={campaniaSeleccionada}
          onCambiarEstado={handleCambiarEstado}
          onBack={() => navigate("/admin/campanias")}
        />
      );
    }
  }

  // Vista principal: lista de campañas
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campañas de Marketing</h1>
          <p className="text-gray-600 mt-1">Gestiona y crea nuevas campañas de email marketing</p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="w-full sm:w-auto px-5 py-3 bg-[#01D69D] text-white rounded-xl hover:bg-[#00c38a] flex items-center justify-center gap-2 transition-all shadow-md font-medium"
        >
          <Plus className="w-5 h-5" />
          Crear Campaña
        </button>
      </div>

      {/* Filtros y controles */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <FilterSelect
            value={filtroEstado}
            onChange={handleFiltroEstadoChange}
            options={opciones}
            placeHolder="Filtrar por estado"
          />

          <PaginacionPerPage
            itemsPerPage={itemsPerPage}
            setItemsPerPage={handleItemsPerPageChange}
            setCurrentPage={(page) => handlePageChange(page)}
          />
        </div>

        <div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
          {apiResponse?.meta?.total ?? 0} campaña{apiResponse?.meta?.total !== 1 ? "s" : ""} en
          total
        </div>
      </div>

      {/* Vista desktop: tabla */}
      <div className="hidden lg:block">
        <TablaCampanias
          loading={loading}
          campanias={campanias}
          onCambiarEstado={handleCambiarEstado}
          onEliminar={handleEliminarCampania}
        />
      </div>

      {/* Vista móvil: cards */}
      <div className="lg:hidden">
        <CardCampanias
          loading={loading}
          campanias={campanias}
          onCambiarEstado={handleCambiarEstado}
          onEliminar={handleEliminarCampania}
        />
      </div>

      {/* Paginación */}
      {apiResponse?.meta && apiResponse.meta.total > 0 && (
        <PaginacionPage
          startIndex={(apiResponse.meta.current_page - 1) * apiResponse.meta.per_page}
          currentPage={apiResponse.meta.current_page}
          totalPages={apiResponse.meta.last_page}
          totalItems={apiResponse.meta.total}
          itemsPerPage={apiResponse.meta.per_page}
          setCurrentPage={handlePageChange}
        />
      )}

      {/* Modal de creación */}
      {showForm && (
        <FormModalCampania
          loading={loading}
          listas={listas}
          segmentos={segmentos}
          plantillas={plantillas}
          onSubmit={handleCreateCampania}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default CampaniasPage;
