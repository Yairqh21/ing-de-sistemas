import React, { useState, useEffect } from 'react';
import type { Contacto } from '../../../interfaces';
import { contactoService } from '../../../services/contactoService';
import { Search, X, Check, Users, Plus } from 'lucide-react';
import useDebounce from '@/hooks/useDebounce';

interface ModalAgregarContactosProps {
  onAgregar: (contactosIds: number[]) => void;
  onClose: () => void;
}

const ModalAgregarContactos: React.FC<ModalAgregarContactosProps> = ({
  onAgregar,
  onClose
}) => {
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [selectedContactos, setSelectedContactos] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 600);

  // búsqueda debounced
  useEffect(() => {
    const cargarContactos = async () => {
      try {
        setLoading(true);
        const response = await contactoService.getAll({
          term: debouncedSearchTerm || undefined,
          estado: 'activo',
          per_page: 50,
        });
        setContactos(response.data || []);
      } catch (error) {
        console.error('Error cargando contactos:', error);
        setContactos([]);
      } finally {
        setLoading(false);
      }
    };

    cargarContactos();
  }, [debouncedSearchTerm]);

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedContactos.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAgregar(selectedContactos);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleContactoSelection = (contactoId: number) => {
    setSelectedContactos(prev =>
      prev.includes(contactoId)
        ? prev.filter(id => id !== contactoId)
        : [...prev, contactoId]
    );
  };

  const toggleSelectAll = () => {
    if (contactos.length === 0) return;

    if (selectedContactos.length === contactos.length) {
      setSelectedContactos([]);
    } else {
      setSelectedContactos(contactos.map(c => c.id));
    }
  };

  const allSelected = selectedContactos.length === contactos.length && contactos.length > 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col animate-fade-in">
        {/* Header */}
        <div className="p-3 bg-gradient-to-r from-[#01D69D] to-[#00c38a] text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/20 rounded-lg">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Agregar Contactos</h2>
                <p className="text-white/90 text-xs mt-0.5">Selecciona contactos para la lista</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Barra de búsqueda  */}
        <div className="p-3 border-b border-gray-200">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar contactos por nombre, correo o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-gray-50 rounded-lg text-gray-800 focus:ring-2 focus:ring-[#01D69D] focus:outline-none transition-all"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3 h-3 text-gray-400 hover:text-gray-600" />
              </button>
            )}
            {loading && (
              <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-[#01D69D] border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          {searchTerm.trim() && (
            <div className="mt-2 text-xs text-gray-600">
              Buscando: "<span className="font-medium">{searchTerm}</span>"
              {debouncedSearchTerm !== searchTerm && (
                <span className="ml-2 text-[#01D69D] animate-pulse">Buscando...</span>
              )}
            </div>
          )}
        </div>

        {/* Contador */}
        <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleSelectAll}
                disabled={contactos.length === 0}
                className={`flex items-center gap-1.5 px-2.5 py-1 border rounded-md transition-colors text-sm ${contactos.length === 0
                  ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white border-gray-300 hover:bg-gray-100 text-gray-700 cursor-pointer'
                }`}
              >
                <div className={`w-4 h-4 border rounded flex items-center justify-center ${allSelected ? 'bg-[#01D69D] border-[#01D69D]' : 'border-gray-400'}`}>
                  {allSelected && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <span className="font-medium">
                  {allSelected ? 'Deseleccionar' : 'Seleccionar'}
                </span>
              </button>
              <span className="text-xs text-gray-600">
                {contactos.length} contacto{contactos.length !== 1 ? 's' : ''} encontrado{contactos.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#01D69D]/10 rounded-md">
              <Check className="w-3 h-3 text-[#01D69D]" />
              <span className="text-xs font-semibold text-[#01D69D]">
                {selectedContactos.length} seleccionado{selectedContactos.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Lista de contactos */}
        <div className="flex-1 overflow-auto">
          {loading && contactos.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="animate-pulse p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-md" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-32" />
                      <div className="h-3 bg-gray-200 rounded w-48" />
                      <div className="h-3 bg-gray-200 rounded w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : contactos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <Users className="w-6 h-6 text-gray-400" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">No se encontraron contactos</h3>
              <p className="text-xs text-gray-600 max-w-xs">
                {searchTerm ? `Sin resultados para "${searchTerm}"` : 'No hay contactos activos disponibles'}
              </p>
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="mt-3 px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Limpiar búsqueda
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3">
              {contactos.map((contacto) => {
                const isSelected = selectedContactos.includes(contacto.id);
                return (
                  <div
                    key={contacto.id}
                    onClick={() => toggleContactoSelection(contacto.id)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all ${isSelected
                      ? 'border-[#01D69D] bg-[#01D69D]/5'
                      : 'border-gray-200 hover:border-[#01D69D]/30'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-md bg-gradient-to-br from-[#01D69D] to-[#00c38a] flex items-center justify-center text-white text-sm font-semibold">
                          {contacto.nombre?.charAt(0).toUpperCase() || 'C'}
                          {contacto.apellido?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full border border-white flex items-center justify-center ${isSelected ? 'bg-[#01D69D]' : 'bg-white'}`}>
                          {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-[#1F2933] text-sm truncate">
                          {contacto.nombre} {contacto.apellido}
                        </h3>
                        <div className="flex items-center gap-1 mt-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${contacto.estado === 'activo' ? 'bg-[#01D69D]' : 'bg-orange-400'}`} />
                          <span className={`text-xs font-medium ${contacto.estado === 'activo' ? 'text-[#01D69D]' : 'text-orange-600'}`}>
                            {contacto.estado}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 truncate mt-1.5" title={contacto.correo}>
                          {contacto.correo}
                        </p>
                        {contacto.telefono && (
                          <p className="text-xs text-gray-500 truncate mt-0.5">
                            {contacto.telefono}
                          </p>
                        )}
                        {contacto.pais && (
                          <div className="mt-2 flex items-center gap-1">
                            <div className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px] text-gray-600">
                              {contacto.pais}
                            </div>
                            {contacto.ciudad && (
                              <div className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px] text-gray-600">
                                {contacto.ciudad}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-1.5 font-medium"
            >
              <X className="w-3.5 h-3.5" />
              Cancelar
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-gray-600">Contactos seleccionados</p>
                <p className="text-sm font-bold text-gray-900">
                  {selectedContactos.length} de {contactos.length}
                </p>
              </div>
              <button
                onClick={handleSubmit}
                disabled={selectedContactos.length === 0 || isSubmitting}
                className="px-5 py-2.5 bg-[#01D69D] hover:bg-[#00c38a] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-sm font-medium shadow-sm hover:shadow-md min-w-[140px]"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Agregando...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Agregar {selectedContactos.length > 0 && `(${selectedContactos.length})`}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalAgregarContactos;