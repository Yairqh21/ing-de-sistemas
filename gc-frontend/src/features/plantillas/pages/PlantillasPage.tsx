// pages/PlantillasPage.tsx
import React, { useState, useEffect, useCallback } from "react";
import { LayoutTemplate, Plus, Search } from "lucide-react";
import type { Plantilla } from "@/interfaces";
import type { PlantillasFilterParams, ApiResponse } from "@/interfaces/ApiResponse";
import { plantillasService } from "@/services/plantillaService";
import { notify } from "@/utils/notify";
import FormModalPlantilla from "../components/FormModalPlantilla";
import ModalPreviewPlantilla from "../components/ModalPreviewPlantilla";
import TablaPlantilla from "../components/TablaPlantilla";
import SkeletonTable from "@/components/ui/SkeletonTable";
import { FilterSelect } from "@/components/common/FilterSelect";
import PaginacionPage from "@/components/common/PaginacionPage";
import PaginacionPerPage from "@/components/common/PaginacionPerPage";
import { opcionesPlantilla } from "@/utils/selectOptions";
import useDebounce from "@/hooks/useDebounce";
import { confirmToast } from "@/components/ui/ConfirmToast";

const PlantillasPage: React.FC = () => {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedPlantilla, setSelectedPlantilla] = useState<Plantilla | null>(null);
  const [editandoPlantilla, setEditandoPlantilla] = useState<Plantilla | null>(null);

  // Filtros y paginación
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [apiResponse, setApiResponse] = useState<ApiResponse<Plantilla>>();

  // Debounce para búsqueda
  const debouncedSearchTerm = useDebounce(searchTerm, 600);

  // Cargar plantillas con filtros
  const cargarPlantillas = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);

        const params: PlantillasFilterParams = {
          page,
          per_page: itemsPerPage,
          estado: filtroEstado !== "todos" ? filtroEstado : undefined,
          term: debouncedSearchTerm || undefined,
          orden: "desc",
          orden_por: "updated_at",
        };

        const response = await plantillasService.getAll(params);

        //console.log('cksanclkasnclksa', response)
        setApiResponse(response);
        setPlantillas(response.data || []);
        setCurrentPage(response.meta?.current_page || page);
      } catch (error) {
        console.error("Error cargando plantillas:", error);
        notify("error", "Error al cargar plantillas");
      } finally {
        setLoading(false);
      }
    },
    [filtroEstado, itemsPerPage, debouncedSearchTerm],
  );

  useEffect(() => {
    cargarPlantillas(1);
  }, [filtroEstado, itemsPerPage, debouncedSearchTerm, cargarPlantillas]);

  // Handlers
  const handleCreatePlantilla = async (data: any) => {
    try {
      if (editandoPlantilla) {
        await plantillasService.update(editandoPlantilla.id, data);
        notify("success", "Plantilla actualizada correctamente");
      } else {
        await plantillasService.create(data);
        notify("success", "Plantilla creada correctamente");
      }
      cargarPlantillas(currentPage);
      setShowForm(false);
      setEditandoPlantilla(null);
    } catch (error: any) {
      console.error("Error guardando plantilla:", error);
      notify("error", error.response?.data?.message || "Error al guardar plantilla");
    }
  };

  const handleDeletePlantilla = async (id: number) => {
    confirmToast({
      title: "¿Estás seguro de eliminar esta plantilla?",
      description: "Esta Accion no se puede revertir",
      onConfirm: async () => {
        try {
          await plantillasService.delete(id);
          notify("success", "Plantilla eliminada correctamente");
          cargarPlantillas(currentPage);
        } catch (error: any) {
          console.error("Error eliminando plantilla:", error);
          notify("error", error.response?.data?.message || "Error al eliminar plantilla");
        }
      },
    });
  };

  const handleDuplicarPlantilla = async (id: number) => {
    try {
      await plantillasService.duplicar(id);
      notify("success", "Plantilla duplicada correctamente");
      cargarPlantillas(currentPage);
    } catch (error: any) {
      console.error("Error duplicando plantilla:", error);
      notify("error", error.response?.data?.message || "Error al duplicar plantilla");
    }
  };

  const handleCambiarEstado = async (id: number, estado: Plantilla["estado"]) => {
    const nuevoEstado = estado === "activa" ? "inactiva" : "activa";
    const confirmMessage = `¿Estás seguro de ${nuevoEstado === "activa" ? "activar" : "desactivar"} esta plantilla?`;

    confirmToast({
      title: confirmMessage,
      onConfirm: async () => {
        try {
          console.log("datos del nuevo estado", nuevoEstado);
          await plantillasService.cambiarEstado(id, nuevoEstado);
          notify(
            "success",
            `Plantilla ${nuevoEstado === "activa" ? "activada" : "desactivada"} correctamente`,
          );
          cargarPlantillas(currentPage);
        } catch (error: any) {
          console.error("Error cambiando estado:", error);
          notify("error", error.response?.data?.message || "Error al cambiar estado");
        }
      },
    });
  };

  const handlePrevisualizar = (plantilla: Plantilla) => {
    setSelectedPlantilla(plantilla);
    setShowPreview(true);
  };

  const handleEditar = (plantilla: Plantilla) => {
    setEditandoPlantilla(plantilla);
    setShowForm(true);
  };

  const cambiarPagina = (page: number) => {
    if (!apiResponse?.meta) return;
    if (page < 1 || page > apiResponse.meta.last_page) return;
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const handleEstadoFilterChange = (value: string) => {
    setFiltroEstado(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Calcular estadísticas
  const totalPlantillas = apiResponse?.meta?.total || 0;
  const plantillasActivas = plantillas.filter((p) => p.estado === "activa").length;
  const plantillasInactivas = plantillas.filter((p) => p.estado === "inactiva").length;

  // Índice inicial para mostrar
  const startIndex = apiResponse?.meta?.from
    ? apiResponse.meta.from - 1
    : (currentPage - 1) * itemsPerPage;

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Plantillas de Email</h1>
          <p className="text-gray-600 mt-1">
            Gestiona las plantillas para tus campañas de email marketing
          </p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Plantillas</p>
              <p className="text-2xl font-bold text-gray-900">{totalPlantillas}</p>
            </div>
            <LayoutTemplate className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Activas</p>
              <p className="text-2xl font-bold text-gray-900">{plantillasActivas}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Inactivas</p>
              <p className="text-2xl font-bold text-gray-900">{plantillasInactivas}</p>
            </div>
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Barra de búsqueda y acciones */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Búsqueda */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar plantillas..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => handleSearchChange("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Derecha: Filtros, items por página y botón crear */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-stretch sm:items-center">
            {/* Items por página */}
            <PaginacionPerPage
              itemsPerPage={itemsPerPage}
              setItemsPerPage={handleItemsPerPageChange}
              setCurrentPage={() => setCurrentPage(1)}
            />

            {/* Filtro por estado */}
            <FilterSelect
              value={filtroEstado}
              onChange={handleEstadoFilterChange}
              options={opcionesPlantilla}
              placeHolder="Filtrar por estado"
            />

            {/* Botón crear plantilla */}
            <button
              onClick={() => {
                setEditandoPlantilla(null);
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors font-medium whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Nueva Plantilla
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Plantillas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            // {loading && plantillas.length === 0 ? (
            <SkeletonTable
              columnNames={[
                "Plantilla",
                "Asunto",
                "Versión",
                "Última Actualización",
                "Estado",
                "Acciones",
              ]}
              columnConfig={[
                { showAvatar: true, showSubtitle: true, width: "w-24" },
                { width: "w-40" },
                { width: "w-10" },
                { width: "w-24" },
                { showBadge: true, width: "w-32" },
                { width: "w-24" },
              ]}
            />
          ) : plantillas.length === 0 ? (
            <div className="p-8 text-center">
              <LayoutTemplate className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {debouncedSearchTerm || filtroEstado !== "todos"
                  ? "No se encontraron plantillas"
                  : "No hay plantillas"}
              </h3>
              <p className="text-gray-500 max-w-sm mx-auto mb-6">
                {debouncedSearchTerm || filtroEstado !== "todos"
                  ? "Intenta con otros términos de búsqueda o ajusta los filtros"
                  : "Crea tu primera plantilla para empezar"}
              </p>
              {!debouncedSearchTerm && filtroEstado === "todos" && (
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Crear primera plantilla
                </button>
              )}
            </div>
          ) : (
            <>
              <TablaPlantilla
                plantillas={plantillas}
                onPreview={handlePrevisualizar}
                onEdit={handleEditar}
                onDelete={handleDeletePlantilla}
                onDuplicar={handleDuplicarPlantilla}
                onCambiarEstado={handleCambiarEstado}
              />

              {/* Paginación */}
              {apiResponse?.meta && apiResponse.meta.total > itemsPerPage && (
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                  <PaginacionPage
                    startIndex={startIndex}
                    itemsPerPage={apiResponse.meta.per_page}
                    totalItems={apiResponse.meta.total}
                    currentPage={currentPage}
                    totalPages={apiResponse.meta.last_page}
                    setCurrentPage={cambiarPagina}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modales */}
      {showForm && (
        <FormModalPlantilla
          initialData={editandoPlantilla ?? undefined}
          onSubmit={handleCreatePlantilla}
          onCancel={() => {
            setShowForm(false);
            setEditandoPlantilla(null);
          }}
        />
      )}

      {showPreview && selectedPlantilla && (
        <ModalPreviewPlantilla
          plantilla={selectedPlantilla}
          onClose={() => {
            setShowPreview(false);
            setSelectedPlantilla(null);
          }}
        />
      )}
    </section>
  );
};

export default PlantillasPage;
