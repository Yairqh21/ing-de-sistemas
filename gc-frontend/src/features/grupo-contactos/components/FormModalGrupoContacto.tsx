import { useEffect, useState } from 'react';
import { X, Users, Save } from 'lucide-react';

export type FormModalGrupoContactoData = {
  id?: number;              // opcional: solo se usa en actualización
  nombre: string;
  descripcion: string;
  estado?: 'activa' | 'inactiva'; 
};

interface FormModalGrupoContactoProps {
  initialData?: FormModalGrupoContactoData;
  onSubmit: (data: FormModalGrupoContactoData) => Promise<void> | void;
  onCancel: () => void;
  isEditing?: boolean; 
}

const FormModalGrupoContacto: React.FC<FormModalGrupoContactoProps> = ({ 
  initialData, 
  onSubmit, 
  onCancel,
  isEditing 
}) => {
  // Estado inicial del formulario
  const [formData, setFormData] = useState<FormModalGrupoContactoData>({
    id: undefined,
    nombre: '',
    descripcion: '',
    estado: 'activa'
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // formulario con datos iniciales
  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id || undefined,
        nombre: initialData.nombre || '',
        descripcion: initialData.descripcion || '',
        estado: initialData.estado || 'activa'
      });
    } else {
      // limpiar formulario
      setFormData({
        id: undefined,
        nombre: '',
        descripcion: '',
        estado: 'activa'
      });
    }
  }, [initialData]);

  // Validación
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre de la lista es obligatorio';
    }

    if (formData.nombre.length > 255) {
      newErrors.nombre = 'El nombre no puede exceder los 255 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // envio de datos
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const submitData: FormModalGrupoContactoData = {
        ...formData,
        id: formData.id || undefined
      };

      await onSubmit(submitData);
    } catch (error) {
      console.error('Error en submit:', error);
      setErrors({
        submit: 'Error al guardar la lista. Intenta nuevamente.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // limpiar error 
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // cerrar modal
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  //Verificar si se esta editando
  const editingMode = isEditing !== undefined ? isEditing : !!formData.id;

  // Obtener titulo sengun caso
  const getTitle = (): { main: string; subtitle: string } => {
    if (editingMode) {
      return {
        main: "Editar Lista de Contactos",
        subtitle: "Modifica la información de la lista"
      };
    }
    return {
      main: "Nueva Lista de Contactos",
      subtitle: "Crea una nueva lista para organizar tus contactos"
    };
  };

  const { main: title, subtitle: subtitle } = getTitle();

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#01D69D] flex items-center justify-center">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {title}
              </h2>
              <p className="text-sm text-gray-600">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre de la Lista *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              disabled={loading}
              placeholder="Ej: Clientes Premium 2024"
              required
              className={`w-full px-3 py-2 border rounded-lg placeholder-gray-400 text-gray-900 bg-white
                       focus:outline-none focus:ring-2 focus:ring-[#01D69D] focus:border-transparent 
                       transition-all disabled:opacity-50 disabled:cursor-not-allowed
                       ${errors.nombre ? 'border-red-300' : 'border-gray-300'}`}
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
            )}
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              disabled={loading}
              rows={4}
              placeholder="Describe el propósito de esta lista y los tipos de contactos que incluirá..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg placeholder-gray-400 
                       text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                       focus:border-transparent transition-all resize-vertical disabled:opacity-50 
                       disabled:cursor-not-allowed"
            />
          </div>

          {/* Estado */}
          {editingMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 
                         bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                         focus:border-transparent transition-all disabled:opacity-50 
                         disabled:cursor-not-allowed"
              >
                <option value="activa">Activa</option>
                <option value="inactiva">Inactiva</option>
              </select>
            </div>
          )}

          {/* info*/}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 mb-1">¿Para qué sirven las listas?</p>
                <p className="text-xs text-gray-600">
                  Las listas te permiten agrupar contactos manualmente.
                  Puedes agregar contactos individualmente o importar desde un archivo CSV/Excel.
                </p>
              </div>
            </div>
          </div>

          {/* Error general */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg 
                       hover:bg-gray-50 disabled:opacity-50 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !formData.nombre.trim()}
              className="flex-1 px-4 py-2 bg-[#01D69D] text-white rounded-lg 
                       hover:bg-[#00c38a] disabled:opacity-50 disabled:cursor-not-allowed 
                       transition-colors font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {editingMode ? "Actualizar Cambios" : "Crear Lista"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormModalGrupoContacto;