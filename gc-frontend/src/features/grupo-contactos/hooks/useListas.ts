import { useState, useEffect, useCallback } from "react";
import { listasService } from "@/services/listasService";
import type { ApiResponse, ListasContactosFilterParams } from "@/interfaces/ApiResponse";
import { notify } from "@/utils/notify";
import useDebounce from "@/hooks/useDebounce";
import type { ListaContactos } from "@/interfaces";

interface UseListasOptions {
  initialEstado?: string;
  initialPerPage?: number;
  initialSearch?: string;
}

export function useListas({
  initialEstado = "todos",
  initialPerPage = 10,
  initialSearch = "",
}: UseListasOptions = {}) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [filtroEstado, setFiltroEstado] = useState(initialEstado);
  const [itemsPerPage, setItemsPerPage] = useState(initialPerPage);
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearchTerm = useDebounce(searchTerm, 600);

  const [data, setData] = useState<ApiResponse<ListaContactos> | null>(null);
  const [loading, setLoading] = useState(true);

  const cargarListas = useCallback(
    async (page: number = 1) => {
      try {
        setLoading(true);

        const params: ListasContactosFilterParams = {
          page,
          per_page: itemsPerPage,
          estado: filtroEstado !== "todos" ? filtroEstado : undefined,
          term: debouncedSearchTerm || undefined,
        };

        const response = await listasService.getAll(params);
        setData(response);
        setCurrentPage(response.meta?.current_page || page);
      } catch (error) {
        console.error("Error cargando listas:", error);
        notify("error", "Error cargando listas");
        setData(null);
      } finally {
        setLoading(false);
      }
    },
    [filtroEstado, itemsPerPage, debouncedSearchTerm],
  );

  // Carga inicial y cuando cambian filtros/búsqueda/perPage
  useEffect(() => {
    cargarListas(1);
  }, [cargarListas]);

  // Cambiar página
  const cambiarPagina = (page: number) => {
    if (!data?.meta || page < 1 || page > data.meta.last_page) return;
    cargarListas(page);
  };

  // Refetch manual (después de crear/editar/eliminar)
  const refetch = () => cargarListas(currentPage);

  // Handlers para UI
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleEstadoFilterChange = (value: string) => {
    setFiltroEstado(value);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  return {
    // Datos
    listas: data?.data || [],
    meta: data?.meta,

    // Estados
    searchTerm,
    filtroEstado,
    itemsPerPage,
    currentPage,
    loading,

    // Handlers
    handleSearchChange,
    handleEstadoFilterChange,
    handleItemsPerPageChange,
    cambiarPagina,
    refetch,
  };
}
