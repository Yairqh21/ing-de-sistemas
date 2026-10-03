import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { ListaContactos, Contacto } from '../../../interfaces';
import { listasService } from '../../../services/listasService';
import { Users, Plus, Trash2, Mail, MapPin, User, ChevronLeft, Phone, BrainCircuit, Loader2 } from 'lucide-react';
import { confirmToast } from '@/components/ui/ConfirmToast';
import { notify } from '@/utils/notify';
import ModalAgregarContactos from '../components/ModalAgregarContactos';
import { LoaderInternal } from '@/components/common/Loaders/LoaderInternal';
import PaginacionPage from '@/components/common/PaginacionPage';

const GrupoContactosDetallePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [lista, setLista] = useState<ListaContactos | null>(null);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContactos, setSelectedContactos] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showAgregarModal, setShowAgregarModal] = useState(false);
  const [segmentando, setSegmentando] = useState(false);
  const [segmentResult, setSegmentResult] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  useEffect(() => {
    if (id) {
      cargarListaDetalle(parseInt(id));
    }
  }, [id]);

  const cargarListaDetalle = async (listaId: number) => {
    try {
      setLoading(true);
      const response = await listasService.getById(listaId);
      setLista(response.data);

      if (response.data.contactos) {
        setContactos(response.data.contactos);
      } else {
        notify('warning', 'La lista no tiene contactos')
      }
    } catch (error) {
      console.error('Error cargando lista:', error);
      notify("error", "Error cargando lista");
    } finally {
      setLoading(false);
    }
  };

  const handleSegmentarConIA = async () => {
    if (!lista) return;
    setSegmentando(true);
    setSegmentResult(null);
    try {
      const res = await listasService.segmentar(lista.id);
      if (res.success) {
        const agregados = res.data.agregados_a_lista || 0;
        const dist = Object.entries(res.data.distribucion || {})
          .map(([k, v]) => `${k}: ${v}`)
          .join(' · ');
          
        setSegmentResult(`✅ ${res.data.total_contactos} analizados | ${dist}`);
        
        if (agregados > 0) {
          notify('success', `✨ ¡La IA acaba de agregar ${agregados} contacto(s) a tu lista!`);
        } else {
          notify('info', 'Análisis completado. Ningún contacto nuevo cumplió el nivel de interacción.');
        }
        
        cargarListaDetalle(lista.id);
      } else {
        notify('error', res.message ?? 'Error en segmentación');
      }
    } catch {
      notify('error', 'Error conectando con el microservicio de IA. ¿Está activo en el puerto 9000?');
    } finally {
      setSegmentando(false);
    }
  };

  const handleBack = () => {
    navigate('/admin/listas');
  };

  const handleAgregarContactos = async (contactosIds: number[]) => {
    if (!lista) return;

    try {
      const response = await listasService.agregarContactos(lista.id, contactosIds);

      // Recargar la lista para actualizar los contactos
      await cargarListaDetalle(lista.id);
      setShowAgregarModal(false);

      if (response.status_type === 'warning') {
        notify("warning", response.message || "Los contactos ya estaban en la lista");
      } else {
        notify("success", response.message || "Contactos agregados correctamente");
      }
    } catch (error: any) {
      console.error('Error agregando contactos:', error);
      notify("error", error.response?.data?.message || "Error al agregar contactos");
    }
  };

  useEffect(() => {
    setSelectAll(selectedContactos.length === contactos.length && contactos.length > 0);
  }, [selectedContactos, contactos]);

  const handleEliminarContactos = async () => {
    if (selectedContactos.length === 0 || !lista) return;

    confirmToast({
      title: `¿Eliminar ${selectedContactos.length} contacto(s) de esta lista?`,
      description: "Esta acción no se puede deshacer",
      onConfirm: async () => {
        try {
          await listasService.eliminarContactos(lista.id, selectedContactos);
          notify("success", "Contactos eliminados correctamente");
          setSelectedContactos([]);

          // Filtrar los contactos eliminados del estado local
          setContactos(prev => prev.filter(contacto => !selectedContactos.includes(contacto.id)));
        } catch (error) {
          console.error('Error eliminando contactos:', error);
          notify("error", "Error al eliminar contactos");
        }
      },
    });
  };

  const toggleContactoSelection = (contactoId: number) => {
    setSelectedContactos(prev =>
      prev.includes(contactoId)
        ? prev.filter(id => id !== contactoId)
        : [...prev, contactoId]
    );
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedContactos([]);
    } else {
      setSelectedContactos(contactos.map(c => c.id));
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado?.toLowerCase()) {
      case 'activo':
        return 'bg-success/10 text-success border border-success/20';
      case 'inactivo':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'excluido':
        return 'bg-danger/10 text-danger border border-danger/20';
      default:
        return 'bg-border-light text-text-secondary';
    }
  };

  if (loading && !lista) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoaderInternal/>
      </div>
    );
  }

  if (!lista) {
    return (
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-border-light rounded-lg transition-colors text-text"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-text">Lista no encontrada</h1>
        </div>
        <div className="bg-surface rounded-2xl shadow-sm border border-border p-8 text-center">
          <Users className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text mb-2">Lista no disponible</h3>
          <p className="text-text-secondary mb-4">La lista que buscas no existe o ha sido eliminada.</p>
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
          >
            Volver a Grupos
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Contenedor izquierdo: Botón back + información */}
        <div className="flex items-start gap-3">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-border-light rounded-lg transition-colors text-text flex-shrink-0 mt-1"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5 text-white" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-text truncate">
                {lista.nombre}
              </h1>
              <p className="text-text-secondary text-sm mt-1 line-clamp-2">
                {lista.descripcion || 'Sin descripción'}
              </p>
            </div>
          </div>
        </div>

        {/* Contador de contactos */}
        <div className="flex items-center justify-end sm:justify-start">
          <span className="text-sm text-text-secondary bg-border-light px-3 py-1.5 rounded-lg whitespace-nowrap">
            <span className="font-semibold text-text">{contactos.length}</span> contactos
          </span>
        </div>
      </div>

      {/* Panel Principal */}
      <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden">
        {/* Barra de Herramientas */}
        <div className="px-4 py-3 border-b border-border bg-border-light">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleSelectAll}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                  selectAll
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'bg-surface border border-border hover:bg-border-light'
                }`}
              >
                <div className={`w-4 h-4 border rounded flex items-center justify-center ${
                  selectAll ? 'bg-primary border-primary' : 'border-text-muted'
                }`}>
                  {selectAll && <div className="w-2 h-2 bg-white rounded-sm" />}
                </div>
                <span className="text-sm font-medium">
                  {selectAll ? 'Deseleccionar' : 'Seleccionar'} todos
                </span>
              </button>

              {selectedContactos.length > 0 && (
                <button
                  onClick={handleEliminarContactos}
                  className="flex items-center gap-2 px-3 py-1.5 bg-danger/10 text-danger rounded-lg hover:bg-danger/20 transition-colors border border-danger/20"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    Eliminar ({selectedContactos.length})
                  </span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => setShowAgregarModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors shadow-sm w-full md:w-auto"
              >
                <Plus className="w-4 h-4" />
                <span className="font-medium">Agregar Contactos</span>
              </button>

              {/* Botón Segmentar con IA */}
              <button
                onClick={handleSegmentarConIA}
                disabled={segmentando}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm w-full md:w-auto font-medium"
                title="Clasifica los contactos en segmentos usando Inteligencia Artificial"
              >
                {segmentando
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <BrainCircuit className="w-4 h-4" />}
                {segmentando ? 'Analizando...' : 'Segmentar con IA'}
              </button>
            </div>
          </div>
        </div>

        {/* Banner de resultado de IA */}
        {segmentResult && (
          <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-100 flex items-start gap-3">
            <BrainCircuit className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-emerald-800">Análisis completado</h4>
              <p className="text-sm text-emerald-700 mt-0.5">{segmentResult}</p>
            </div>
            <button 
              onClick={() => setSegmentResult(null)}
              className="text-emerald-600 hover:text-emerald-800 transition-colors"
            >
              ×
            </button>
          </div>
        )}

        {/* Contenido */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <LoaderInternal/>
              <p className="text-text-secondary">Cargando contactos...</p>
            </div>
          ) : contactos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <div className="w-20 h-20 bg-border-light rounded-full flex items-center justify-center mb-4">
                <Users className="w-10 h-10 text-text-muted" />
              </div>
              <h3 className="text-lg font-semibold text-text mb-2">Lista vacía</h3>
              <p className="text-text-secondary max-w-sm mb-6">
                Esta lista no tiene contactos. Agrega algunos para comenzar.
              </p>
              <button
                onClick={() => setShowAgregarModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar Contactos
              </button>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-border">
              <thead>
                <tr className="bg-border-light">
                  <th className="px-3 py-2.5 text-left">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectAll}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary-light"
                      />
                    </div>
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                    Información
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {contactos.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((contacto) => (
                  <tr
                    key={contacto.id}
                    className="hover:bg-border-light transition-colors"
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedContactos.includes(contacto.id)}
                        onChange={() => toggleContactoSelection(contacto.id)}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary-light"
                      />
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-sm font-semibold">
                          {contacto.nombre?.charAt(0).toUpperCase() || 'C'}
                          {contacto.apellido?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="font-medium text-text text-sm">
                            {contacto.nombre || 'Sin nombre'} {contacto.apellido || ''}
                          </div>
                          <div className="flex items-center gap-1.5 text-text-secondary text-xs mt-0.5">
                            <User className="w-3 h-3" />
                            <span>ID: {contacto.id}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Mail className="w-3.5 h-3.5 text-text-muted" />
                          <span className="text-text">{contacto.correo || 'Sin correo'}</span>
                        </div>
                        {contacto.telefono && (
                          <div className="flex items-center gap-1.5 text-sm">
                            <Phone className="w-3.5 h-3.5 text-text-muted" />
                            <span className="text-text">{contacto.telefono}</span>
                          </div>
                        )}
                        {(contacto.pais || contacto.ciudad) && (
                          <div className="flex items-center gap-1.5 text-sm">
                            <MapPin className="w-3.5 h-3.5 text-text-muted" />
                            <span className="text-text-secondary">
                              {[contacto.pais, contacto.ciudad].filter(Boolean).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${getEstadoColor(contacto.estado || 'inactivo')}`}>
                        {contacto.estado || 'inactivo'}
                      </span>
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {contacto.segmento_ia ? (
                        <div className="flex items-center gap-1.5">
                          <BrainCircuit className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                            {contacto.segmento_ia}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-text-muted italic">Sin analizar</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          
          {/* Paginación */}
          {contactos.length > 0 && !loading && (
            <div className="flex items-center justify-center p-4 border-t border-border bg-surface">
              <PaginacionPage
                startIndex={(currentPage - 1) * itemsPerPage}
                itemsPerPage={itemsPerPage}
                totalItems={contactos.length}
                currentPage={currentPage}
                totalPages={Math.ceil(contactos.length / itemsPerPage)}
                setCurrentPage={setCurrentPage}
              />
            </div>
          )}
        </div>

        {/* Footer con estadísticas */}
        {contactos.length > 0 && (
          <div className="px-4 py-2.5 border-t border-border bg-border-light">
            <div className="flex items-center justify-between">
              <div className="text-sm text-text-secondary">
                Total de contactos: <span className="font-medium text-text">{contactos.length}</span>
                {selectedContactos.length > 0 && (
                  <span className="ml-3">
                    · <span className="font-medium text-primary">{selectedContactos.length}</span> seleccionados
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success"></div>
                  <span className="text-xs text-text-secondary">
                    Activos: {contactos.filter(c => c.estado?.toLowerCase() === 'activo').length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-warning"></div>
                  <span className="text-xs text-text-secondary">
                    Inactivos: {contactos.filter(c => c.estado?.toLowerCase() === 'inactivo').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Agregar Contactos */}
      {showAgregarModal && lista && (
        <ModalAgregarContactos
          onAgregar={handleAgregarContactos}
          onClose={() => setShowAgregarModal(false)}
        />
      )}
    </section>
  );
};

export default GrupoContactosDetallePage;