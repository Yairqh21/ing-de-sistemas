import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Filter, Plus } from 'lucide-react';
import type { ReglaSegmento, Segmento } from '@/interfaces';
import type { SegmentosFilterParams, ApiResponse } from '@/interfaces/ApiResponse';
import { segmentosService } from '@/services/segmentosService';
import { notify } from '@/utils/notify';
import TablaSegementos from '../components/TablaSegementos';
import FormModalSegmento from '../components/FormModalSegmento';
import DetalleSegmento from '../components/DetalleSegmento';
import PaginacionPerPage from '@/components/common/PaginacionPerPage';
import PaginacionPage from '@/components/common/PaginacionPage';
import SkeletonTable from '@/components/ui/SkeletonTable';
import { LoaderInternal } from '@/components/common/Loaders/LoaderInternal';

const SegmentosPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Estados
  const [segmentos, setSegmentos] = useState<Segmento[]>([]);
  const [editSegmento, setEditSegmento] = useState<Segmento | null>(null);
  const [segmentoSeleccionado, setSegmentoSeleccionado] = useState<Segmento | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Filtros y paginación
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'activo' | 'inactivo'>('todos');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  
  const [apiResponse, setApiResponse] = useState<ApiResponse<Segmento>>();

  // Cargar segmentos con filtros
  const cargarSegmentos = async (page = 1) => {
    try {
      setLoading(true);
      
      const params: SegmentosFilterParams = {
        page,
        per_page: itemsPerPage,
        estado: filtroEstado !== 'todos' ? filtroEstado : undefined,
        search: searchTerm || undefined,
      };

      const response = await segmentosService.getAll(params);
      setApiResponse(response);
      setSegmentos(response.data);
      setCurrentPage(response.meta?.current_page || page);
    } catch (error) {
      console.error('Error cargando segmentos:', error);
      notify('error', 'Error al cargar segmentos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) {
      cargarSegmentos(1);
    }
  }, [filtroEstado, itemsPerPage, searchTerm]);

  useEffect(() => {
    if (id) {
      cargarSegmentoDetalle(parseInt(id));
    }
  }, [id]);

  const cargarSegmentoDetalle = async (segmentoId: number) => {
    try {
      setLoading(true);
      const response = await segmentosService.getById(segmentoId);
      setSegmentoSeleccionado(response.data);
    } catch (error) {
      console.error('Error cargando segmento:', error);
      notify('error', 'Error al cargar el segmento');
    } finally {
      setLoading(false);
    }
  };

  const handlePrevisualizar = async (reglas: ReglaSegmento[]): Promise<number> => {
    try {
      const response = await segmentosService.previsualizar(reglas);
      return response.data?.total_contactos || 0;
    } catch (error) {
      console.error('Error previsualizando segmento:', error);
      notify('error', 'Error al previsualizar segmento');
      return 0;
    }
  };

  const handleCreateEditSegmento = async (data: Segmento) => {
    try {
      if (!data.id) {
        await segmentosService.create(data);
        notify("success", "Segmento creado correctamente");
      } else {
        await segmentosService.update(data.id, data);
        notify("success", "Segmento actualizado correctamente");
      }
      
      cargarSegmentos();
      setShowForm(false);
      setEditSegmento(null);
      
      // Si estamos en vista de detalle, recargar
      if (id) {
        cargarSegmentoDetalle(parseInt(id));
      }
    } catch (error: any) {
      console.error('Error guardando segmento:', error);
      notify('error', error.response?.data?.message || 'Error al guardar segmento');
    }
  };

  const handleEditSegmento = (segmento: Segmento) => {
    setEditSegmento(segmento);
    setShowForm(true);
  };

  const handleDeleteSegmento = async (id: number) => {
    if (window.confirm('¿Estás seguro de eliminar este segmento?')) {
      try {
        await segmentosService.delete(id);
        notify('success', 'Segmento eliminado correctamente');
        cargarSegmentos();
        
        // Si estábamos viendo este segmento, redirigir a la lista
        if (segmentoSeleccionado?.id === id) {
          navigate('/segmentos');
        }
      } catch (error) {
        console.error('Error eliminando segmento:', error);
        notify('error', 'Error al eliminar segmento');
      }
    }
  };

  const handleCambiarEstado = async (id: number, estado: Segmento['estado']) => {
    try {
      await segmentosService.update(id, { estado });
      notify('success', `Segmento ${estado === 'activo' ? 'activado' : 'desactivado'}`);
      cargarSegmentos();
      
      // Actualizar segmento seleccionado si es el mismo
      if (segmentoSeleccionado?.id === id) {
        setSegmentoSeleccionado(prev => prev ? { ...prev, estado } : null);
      }
    } catch (error) {
      console.error('Error cambiando estado:', error);
      notify('error', 'Error al cambiar estado');
    }
  };

  const handleAplicarSegmento = async (segmentoId: number) => {
    try {
      await segmentosService.aplicarSegmento(segmentoId);
      notify('success', 'Segmento aplicado correctamente');
    } catch (error) {
      console.error('Error aplicando segmento:', error);
      notify('error', 'Error al aplicar segmento');
    }
  };

  const handleBack = () => {
    navigate('/segmentos');
  };

  const cambiarPagina = (page: number) => {
    if (!apiResponse?.meta) return;
    if (page < 1 || page > apiResponse.meta.last_page) return;
    cargarSegmentos(page);
  };

  // Estadísticas
  const totalSegmentos = apiResponse?.meta?.total || 0;
  const segmentosActivos = segmentos.filter(s => s.estado === 'activo').length;
  const segmentosInactivos = segmentos.filter(s => s.estado === 'inactivo').length;
  const startIndex = apiResponse?.meta?.from ? apiResponse.meta.from - 1 : (currentPage - 1) * itemsPerPage;

  // Opciones para el filtro de estado
  const opcionesEstado = [
    { value: 'todos', label: 'Todos los estados' },
    { value: 'activo', label: 'Activos' },
    { value: 'inactivo', label: 'Inactivos' }
  ];

  if (loading && !segmentos.length && !segmentoSeleccionado) {
    return (
      <div className="flex justify-center items-center h-64">
       <LoaderInternal/>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!id ? (
        <>
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Segmentos</h1>
              <p className="text-gray-600 mt-1">Crea y gestiona segmentos de contactos para tus campañas</p>
            </div>
            
            <button
              onClick={() => {
                setEditSegmento(null);
                setShowForm(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              Crear Segmento
            </button>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Segmentos</p>
                  <p className="text-2xl font-bold text-gray-900">{totalSegmentos}</p>
                </div>
                <Filter className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Activos</p>
                  <p className="text-2xl font-bold text-gray-900">{segmentosActivos}</p>
                </div>
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Inactivos</p>
                  <p className="text-2xl font-bold text-gray-900">{segmentosInactivos}</p>
                </div>
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Barra de herramientas */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Búsqueda */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder="Buscar segmentos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && cargarSegmentos(1)}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] focus:border-transparent"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    cargarSegmentos(1);
                  }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filtros y paginación */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {/* Items por página */}
              <PaginacionPerPage
                itemsPerPage={itemsPerPage}
                setItemsPerPage={setItemsPerPage}
                setCurrentPage={() => setCurrentPage(1)}
              />

              {/* Filtro por estado */}
              <div className="relative">
                <select
                  value={filtroEstado}
                  onChange={(e) => {
                    setFiltroEstado(e.target.value as 'todos' | 'activo' | 'inactivo');
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-[#01D69D] focus:border-transparent"
                >
                  {opcionesEstado.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de Segmentos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {loading && segmentos.length === 0 ? (
              <SkeletonTable
                columnNames={['Nombre', 'Descripción', 'Reglas', 'Estado', 'Creado', 'Acciones']}
                columnConfig={[
                  { showAvatar: false, showSubtitle: true, width: 'w-32' },
                  { width: 'w-48' },
                  { width: 'w-32' },
                  { showBadge: true, width: 'w-24' },
                  { width: 'w-32' },
                  { width: 'w-28' }
                ]}
              />
            ) : segmentos.length === 0 ? (
              <div className="p-8 text-center">
                <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay segmentos</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || filtroEstado !== 'todos' 
                    ? 'No se encontraron segmentos con los filtros aplicados' 
                    : 'Crea tu primer segmento para empezar'}
                </p>
                {!searchTerm && filtroEstado === 'todos' && (
                  <button
                    onClick={() => setShowForm(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Crear primer segmento
                  </button>
                )}
              </div>
            ) : (
              <>
                <TablaSegementos
                  segmentos={segmentos}
                  onSegmentoSelect={(segmento) => navigate(`/segmentos/${segmento.id}`)}
                  onEditSegmento={handleEditSegmento}
                  onDeleteSegmento={handleDeleteSegmento}
                  onCambiarEstado={handleCambiarEstado}
                  onAplicarSegmento={handleAplicarSegmento}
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

          {/* Modal Formulario */}
          {showForm && (
            <FormModalSegmento
              initialData={editSegmento ?? undefined}
              onSubmit={handleCreateEditSegmento}
              onPrevisualizar={handlePrevisualizar}
              onCancel={() => {
                setShowForm(false);
                setEditSegmento(null);
              }}
            />
          )}
        </>
      ) : (
        /* Vista de Detalle */
        segmentoSeleccionado && (
          <DetalleSegmento
            segmento={segmentoSeleccionado}
            onBack={handleBack}
            onEdit={() => handleEditSegmento(segmentoSeleccionado)}
            onDelete={() => handleDeleteSegmento(segmentoSeleccionado.id)}
            onCambiarEstado={(estado: Segmento['estado']) => handleCambiarEstado(segmentoSeleccionado.id, estado)}
            onAplicarSegmento={() => handleAplicarSegmento(segmentoSeleccionado.id)}
          />
        )
      )}
    </div>
  );
};

export default SegmentosPage;