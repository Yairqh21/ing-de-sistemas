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
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalContactos, setTotalContactos] = useState(0);

  const debouncedSearchTerm = useDebounce(searchTerm, 600);

  // Efecto para búsqueda (reinicia página)
  useEffect(() => {
    setPage(1);
    cargarContactos(1, true);
  }, [debouncedSearchTerm]);

  // Efecto para cambiar página
  useEffect(() => {
    if (page > 1) {
      cargarContactos(page, false);
    }
  }, [page]);

  const cargarContactos = async (pageNumber: number, reset: boolean) => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await contactoService.getAll({
        term: debouncedSearchTerm || undefined,
        estado: 'activo',
        per_page: 50,
        page: pageNumber,
      });

      const nuevosContactos = response.data || [];
      
      if (reset) {
        setContactos(nuevosContactos);
      } else {
        setContactos(prev => [...prev, ...nuevosContactos]);
      }

      setHasMore(response.meta.current_page < response.meta.last_page);
      setTotalContactos(response.meta.total);

    } catch (error) {
      console.error('Error cargando contactos:', error);
      if (reset) setContactos([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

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
      <div className="bg-surface rounded-xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col animate-fade-in">
        {/* Header */}
        <div className="p-3 bg-primary text-white">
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
        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar contactos por nombre, correo o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-border-light rounded-lg text-text focus:ring-2 focus:ring-primary-light focus:border-input-focus focus:outline-none transition-all duration-200"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-border rounded-full transition-colors"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3 h-3 text-text-muted hover:text-text-secondary" />
              </button>
            )}
            {loading && (
              <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          {searchTerm.trim() && (
            <div className="mt-2 text-xs text-text-secondary">
              Buscando: "<span className="font-medium text-text">{searchTerm}</span>"
              {debouncedSearchTerm !== searchTerm && (
                <span className="ml-2 text-primary animate-pulse">Buscando...</span>
              )}
            </div>
          )}
        </div>

        {/* Contador */}
        <div className="px-3 py-2 bg-border-light border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleSelectAll}
                disabled={contactos.length === 0}
                className={`flex items-center gap-1.5 px-2.5 py-1 border rounded-md transition-colors text-sm ${
                  contactos.length === 0
                    ? 'bg-border-light border-border text-text-muted cursor-not-allowed'
                    : 'bg-surface border-border hover:bg-border-light text-text-secondary cursor-pointer'
                }`}
              >
                <div className={`w-4 h-4 border rounded flex items-center justify-center ${
                  allSelected ? 'bg-primary border-primary' : 'border-border'
                }`}>
                  {allSelected && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
                <span className="font-medium">
                  {allSelected ? 'Deseleccionar' : 'Seleccionar'}
                </span>
              </button>
              <span className="text-xs text-text-secondary">
                {contactos.length} contacto{contactos.length !== 1 ? 's' : ''} encontrado{contactos.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 rounded-md">
              <Check className="w-3 h-3 text-primary" />
              <span className="text-xs font-semibold text-primary">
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
                <div key={i} className="animate-pulse p-3 bg-border-light rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-border rounded-md" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-border rounded w-32" />
                      <div className="h-3 bg-border rounded w-48" />
                      <div className="h-3 bg-border rounded w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : contactos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <div className="w-12 h-12 bg-border-light rounded-full flex items-center justify-center mb-3">
                <Users className="w-6 h-6 text-text-muted" />
              </div>
              <h3 className="text-sm font-semibold text-text mb-1">No se encontraron contactos</h3>
              <p className="text-xs text-text-secondary max-w-xs">
                {searchTerm ? `Sin resultados para "${searchTerm}"` : 'No hay contactos activos disponibles'}
              </p>
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="mt-3 px-3 py-1.5 text-xs bg-border-light hover:bg-border text-text-secondary rounded-lg transition-colors"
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
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/30'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center text-white text-sm font-semibold">
                          {contacto.nombre?.charAt(0).toUpperCase() || 'C'}
                          {contacto.apellido?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full border border-surface flex items-center justify-center ${
                          isSelected ? 'bg-primary' : 'bg-surface'
                        }`}>
                          {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-text text-sm truncate">
                          {contacto.nombre} {contacto.apellido}
                        </h3>
                        <div className="flex items-center gap-1 mt-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${
                            contacto.estado === 'activo' ? 'bg-success' : 'bg-warning'
                          }`} />
                          <span className={`text-xs font-medium ${
                            contacto.estado === 'activo' ? 'text-success' : 'text-warning'
                          }`}>
                            {contacto.estado}
                          </span>
                        </div>
                        <p className="text-xs text-text-secondary truncate mt-1.5" title={contacto.correo}>
                          {contacto.correo}
                        </p>
                        {contacto.telefono && (
                          <p className="text-xs text-text-muted truncate mt-0.5">
                            {contacto.telefono}
                          </p>
                        )}
                        {contacto.pais && (
                          <div className="mt-2 flex items-center gap-1">
                            <div className="px-1.5 py-0.5 bg-border-light rounded text-[10px] text-text-secondary">
                              {contacto.pais}
                            </div>
                            {contacto.ciudad && (
                              <div className="px-1.5 py-0.5 bg-border-light rounded text-[10px] text-text-secondary">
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

          {/* Botón Cargar más */}
          {hasMore && !loading && (
            <div className="flex justify-center p-4 border-t border-border">
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={loadingMore}
                className="px-4 py-2 bg-border-light hover:bg-border text-text rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
              >
                {loadingMore ? 'Cargando...' : 'Cargar más contactos'}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border bg-surface">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-border text-text-secondary rounded-lg hover:bg-border-light hover:text-text transition-all duration-200 flex items-center gap-1.5 font-medium"
            >
              <X className="w-3.5 h-3.5" />
              Cancelar
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-xs text-text-secondary font-medium">
                  {totalContactos} contactos encontrados
                </span>
              </div>
              <div className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                {selectedContactos.length} seleccionados
              </div>
              <button
                onClick={handleSubmit}
                disabled={selectedContactos.length === 0 || isSubmitting}
                className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium shadow-sm hover:shadow-md min-w-[140px]"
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