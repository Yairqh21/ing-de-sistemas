import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { ListaContactos, Contacto } from '../../../interfaces';
import { listasService } from '../../../services/listasService';
import { Users, Plus, Trash2, Mail, MapPin, User, ChevronLeft, Phone } from 'lucide-react';
import { confirmToast } from '@/components/ui/ConfirmToast';
import { notify } from '@/utils/notify';
import ModalAgregarContactos from '../components/ModalAgregarContactos';

const GrupoContactosDetallePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [lista, setLista] = useState<ListaContactos | null>(null);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContactos, setSelectedContactos] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [showAgregarModal, setShowAgregarModal] = useState(false);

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

  const handleBack = () => {
    navigate('/admin/listas');
  };

  const handleAgregarContactos = async (contactosIds: number[]) => {
    if (!lista) return;

    try {
      await listasService.agregarContactos(lista.id, contactosIds);

      // Recargar la lista para actualizar los contactos
      await cargarListaDetalle(lista.id);
      setShowAgregarModal(false);
      notify("success", "Contactos agregados correctamente");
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
        return 'bg-[#01D69D]/10 text-[#01D69D] border border-[#01D69D]/20';
      case 'inactivo':
        return 'bg-[#FDBA74]/10 text-[#FDBA74] border border-[#FDBA74]/20';
      case 'excluido':
        return 'bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/20';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && !lista) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#01D69D]"></div>
      </div>
    );
  }

  if (!lista) {
    return (
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors text-[#1F2933]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-[#1F2933]">Lista no encontrada</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-[#F3F4F6] p-8 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Lista no disponible</h3>
          <p className="text-gray-500 mb-4">La lista que buscas no existe o ha sido eliminada.</p>
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors"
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
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors text-[#1F2933] flex-shrink-0 mt-1"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#01D69D] to-[#00c38a] flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5 text-white" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[#1F2933] truncate">
                {lista.nombre}
              </h1>
              <p className="text-[#6B7280] text-sm mt-1 line-clamp-2">
                {lista.descripcion || 'Sin descripción'}
              </p>
            </div>
          </div>
        </div>

        {/* Contador de contactos */}
        <div className="flex items-center justify-end sm:justify-start">
          <span className="text-sm text-[#6B7280] bg-[#F3F4F6] px-3 py-1.5 rounded-lg whitespace-nowrap">
            <span className="font-semibold text-[#1F2933]">{contactos.length}</span> contactos
          </span>
        </div>
      </div>

      {/* Panel Principal */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#F3F4F6] overflow-hidden">
        {/* Barra de Herramientas */}
        <div className="px-4 py-3 border-b border-[#F3F4F6] bg-gradient-to-r from-[#F9FAFB] to-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleSelectAll}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${selectAll
                  ? 'bg-[#01D69D]/10 text-[#01D69D] border border-[#01D69D]/20'
                  : 'bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB]'}`}
              >
                <div className={`w-4 h-4 border rounded flex items-center justify-center ${selectAll ? 'bg-[#01D69D] border-[#01D69D]' : 'border-[#9CA3AF]'}`}>
                  {selectAll && (
                    <div className="w-2 h-2 bg-white rounded-sm" />
                  )}
                </div>
                <span className="text-sm font-medium">
                  {selectAll ? 'Deseleccionar' : 'Seleccionar'} todos
                </span>
              </button>

              {selectedContactos.length > 0 && (
                <button
                  onClick={handleEliminarContactos}
                  className="flex items-center gap-2 px-3 py-1.5 bg-[#FB7185]/10 text-[#FB7185] rounded-lg hover:bg-[#FB7185]/20 transition-colors border border-[#FB7185]/20"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    Eliminar ({selectedContactos.length})
                  </span>
                </button>
              )}
            </div>

            <button
              onClick={() => setShowAgregarModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors shadow-sm w-full md:w-auto"
            >
              <Plus className="w-4 h-4" />
              <span className="font-medium">Agregar Contactos</span>
            </button>
          </div>
        </div>

        {/* Contenido */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-10 h-10 border-3 border-[#01D69D] border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-[#6B7280]">Cargando contactos...</p>
            </div>
          ) : contactos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <div className="w-20 h-20 bg-[#F3F4F6] rounded-full flex items-center justify-center mb-4">
                <Users className="w-10 h-10 text-[#9CA3AF]" />
              </div>
              <h3 className="text-lg font-semibold text-[#1F2933] mb-2">Lista vacía</h3>
              <p className="text-[#6B7280] max-w-sm mb-6">
                Esta lista no tiene contactos. Agrega algunos para comenzar.
              </p>
              <button
                onClick={() => setShowAgregarModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar Contactos
              </button>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[#F3F4F6]">
              <thead>
                <tr className="bg-[#F9FAFB]">
                  <th className="px-3 py-2.5 text-left">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectAll}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-[#D1D5DB] text-[#01D69D] focus:ring-[#01D69D]"
                      />
                    </div>
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Información
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] bg-white">
                {contactos.map((contacto) => (
                  <tr
                    key={contacto.id}
                    className="hover:bg-[#F9FAFB] transition-colors"
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedContactos.includes(contacto.id)}
                        onChange={() => toggleContactoSelection(contacto.id)}
                        className="w-4 h-4 rounded border-[#D1D5DB] text-[#01D69D] focus:ring-[#01D69D]"
                      />
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#01D69D] to-[#00c38a] flex items-center justify-center text-white text-sm font-semibold">
                          {contacto.nombre?.charAt(0).toUpperCase() || 'C'}
                          {contacto.apellido?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="font-medium text-[#1F2933] text-sm">
                            {contacto.nombre || 'Sin nombre'} {contacto.apellido || ''}
                          </div>
                          <div className="flex items-center gap-1.5 text-[#6B7280] text-xs mt-0.5">
                            <User className="w-3 h-3" />
                            <span>ID: {contacto.id}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
                          <span className="text-[#1F2933]">{contacto.correo || 'Sin correo'}</span>
                        </div>
                        {contacto.telefono && (
                          <div className="flex items-center gap-1.5 text-sm">
                            <Phone className="w-3.5 h-3.5 text-[#9CA3AF]" />
                            <span className="text-[#1F2933]">{contacto.telefono}</span>
                          </div>
                        )}
                        {(contacto.pais || contacto.ciudad) && (
                          <div className="flex items-center gap-1.5 text-sm">
                            <MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                            <span className="text-[#6B7280]">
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
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer con estadísticas */}
        {contactos.length > 0 && (
          <div className="px-4 py-2.5 border-t border-[#F3F4F6] bg-[#F9FAFB]">
            <div className="flex items-center justify-between">
              <div className="text-sm text-[#6B7280]">
                Mostrando <span className="font-medium text-[#1F2933]">{contactos.length}</span> contactos
                {selectedContactos.length > 0 && (
                  <span className="ml-3">
                    · <span className="font-medium text-[#01D69D]">{selectedContactos.length}</span> seleccionados
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#01D69D]"></div>
                  <span className="text-xs text-[#6B7280]">
                    Activos: {contactos.filter(c => c.estado?.toLowerCase() === 'activo').length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#FDBA74]"></div>
                  <span className="text-xs text-[#6B7280]">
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