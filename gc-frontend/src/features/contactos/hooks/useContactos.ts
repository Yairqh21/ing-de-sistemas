import { useState, useEffect, useCallback } from 'react';
import { contactoService } from '@/services/contactoService';
import type { ApiResponse, ContactosFilterParams } from '@/interfaces/ApiResponse';
import { toast } from 'sonner';
import useDebounce from '@/hooks/useDebounce';
import type { Contacto } from '@/interfaces';

interface UseContactosOptions {
  initialEstado?: string;
  initialPerPage?: number;
  initialSearch?: string;
}

export function useContactos({
  initialEstado = 'todos',
  initialPerPage = 10,
  initialSearch = '',
}: UseContactosOptions = {}) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [estadoFiltro, setEstadoFiltro] = useState(initialEstado);
  const [itemsPerPage, setItemsPerPage] = useState(initialPerPage);
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearchTerm = useDebounce(searchTerm, 600);

  const [data, setData] = useState<ApiResponse<Contacto> | null>(null);
  const [stats, setStats] = useState<{ total: number, activos: number, inactivos: number, excluidos: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContactos = useCallback(
    async (page: number = 1, termOverride?: string) => {
      const termToUse = termOverride ?? debouncedSearchTerm;

      try {
        setLoading(true);
        setError(null);

        const filtros: ContactosFilterParams = {
          term: termToUse || null,
          estado: estadoFiltro !== 'todos' ? estadoFiltro : null,
          per_page: itemsPerPage,
          page,
        };

        const [res, statsRes] = await Promise.all([
          contactoService.getAll(filtros),
          contactoService.getEstadisticas()
        ]);
        setData(res);
        setStats(statsRes.data);
        setCurrentPage(page);
      } catch (err) {
        const message = 'Error al cargar los contactos';
        console.error(message, err);
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearchTerm, estadoFiltro, itemsPerPage]
  );

  // Carga inicial y cuando cambian filtros/búsqueda/perPage
  useEffect(() => {
    fetchContactos(1);
  }, [fetchContactos]);

  // Cambiar página
  const cambiarPagina = (page: number) => {
    if (!data || page < 1 || page > data.meta.last_page) return;
    fetchContactos(page);
  };

  // Refetch manual (útil tras crear/editar/eliminar)
  const refetch = () => fetchContactos(currentPage);

  // Resetear búsqueda
  const clearSearch = () => {
    setSearchTerm('');
    fetchContactos(1, '');
  };

  return {
    // Datos
    contactos: data?.data || [],
    meta: data?.meta,
    stats,

    // Estados
    searchTerm,
    setSearchTerm,
    estadoFiltro,
    setEstadoFiltro,
    itemsPerPage,
    setItemsPerPage,
    currentPage,
    loading,
    error,

    // Acciones
    cambiarPagina,
    refetch,
    clearSearch,
  };
}