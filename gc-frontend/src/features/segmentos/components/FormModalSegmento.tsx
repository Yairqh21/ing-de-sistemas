import React, { useState } from 'react';
import type { ReglaSegmento } from '../../../interfaces';
import { X, Target, Plus, Trash2, Save, Users, Eye, Folder, FileText, ChevronDown, ChevronRight } from 'lucide-react';

interface FormModalSegmentoProps {
  onSubmit: (data: any) => void;
  onPrevisualizar: (reglas: ReglaSegmento[]) => Promise<number>;
  onCancel: () => void;
  initialData?: any;
}

// Componente para reglas por grupo o individual
const ReglaComponent: React.FC<{
  regla: ReglaSegmento;
  onUpdate: (regla: ReglaSegmento) => void;
  onDelete: () => void;
  nivel: number;
  onAddCondicion: (parentRegla: ReglaSegmento) => void;
  onAddGrupo: (parentRegla: ReglaSegmento) => void;
}> = ({ regla, onUpdate, onDelete, nivel, onAddCondicion, onAddGrupo }) => {
  const [expandido, setExpandido] = useState(true);
  const maxNivel = 3;

  const camposDisponibles = [
    { value: 'pais', label: 'País' },
    { value: 'estado', label: 'Estado del Contacto' },
    { value: 'etiquetas', label: 'Etiquetas' },
    { value: 'fecha_creacion', label: 'Fecha de Creación' },
    { value: 'ciudad', label: 'Ciudad' },
    { value: 'email', label: 'Email' }
  ];

  const operadoresDisponibles = [
    { value: 'igual', label: 'Igual a' },
    { value: 'contiene', label: 'Contiene' },
    { value: 'mayor_que', label: 'Mayor que' },
    { value: 'menor_que', label: 'Menor que' },
    { value: 'entre', label: 'Entre' }
  ];

  const operadoresGrupo = [
    { value: 'y', label: 'Y (AND)' },
    { value: 'o', label: 'O (OR)' }
  ];

  const actualizarCampo = (campo: keyof ReglaSegmento, valor: any) => {
    const reglaActualizada = { ...regla, [campo]: valor };
    
    // Si cambia el operador y no es "entre", eliminar valor2
    if (campo === 'operador' && valor !== 'entre' && regla.tipo === 'condicion') {
      delete reglaActualizada.valor2;
    }
    
    onUpdate(reglaActualizada);
  };

  const actualizarCondicion = (index: number, condicion: ReglaSegmento) => {
    if (regla.tipo === 'grupo' && regla.condiciones) {
      const condicionesActualizadas = [...regla.condiciones];
      condicionesActualizadas[index] = condicion;
      onUpdate({ ...regla, condiciones: condicionesActualizadas });
    }
  };

  const eliminarCondicion = (index: number) => {
    if (regla.tipo === 'grupo' && regla.condiciones) {
      const condicionesActualizadas = regla.condiciones.filter((_, i) => i !== index);
      onUpdate({ ...regla, condiciones: condicionesActualizadas });
    }
  };

  const agregarCondicion = () => {
    if (regla.tipo === 'grupo') {
      onAddCondicion(regla);
    }
  };

  const agregarGrupo = () => {
    if (regla.tipo === 'grupo' && nivel < maxNivel) {
      onAddGrupo(regla);
    }
  };

  if (regla.tipo === 'condicion') {
    return (
      <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Campo
            </label>
            <select
              value={regla.campo || ''}
              onChange={(e) => actualizarCampo('campo', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                       text-gray-900 bg-white text-sm
                       focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                       focus:border-transparent transition-all"
            >
              {camposDisponibles.map(campo => (
                <option key={campo.value} value={campo.value}>
                  {campo.label}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Operador
            </label>
            <select
              value={regla.operador || ''}
              onChange={(e) => actualizarCampo('operador', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                       text-gray-900 bg-white text-sm
                       focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                       focus:border-transparent transition-all"
            >
              {operadoresDisponibles.map(op => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Valor
            </label>
            <input
              type="text"
              value={regla.valor || ''}
              onChange={(e) => actualizarCampo('valor', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                       placeholder-gray-400 text-gray-900 bg-white text-sm
                       focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                       focus:border-transparent transition-all"
              placeholder="Ingresa el valor..."
            />
          </div>
          
          {regla.operador === 'entre' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Valor Final
              </label>
              <input
                type="text"
                value={regla.valor2 || ''}
                onChange={(e) => actualizarCampo('valor2', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                         placeholder-gray-400 text-gray-900 bg-white text-sm
                         focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                         focus:border-transparent transition-all"
                placeholder="Valor final..."
              />
            </div>
          )}
        </div>
        
        <button
          type="button"
          onClick={onDelete}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-6"
          title="Eliminar condición"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Grupo
  return (
    <div className="border border-gray-300 rounded-lg bg-white">
      {/* Header del Grupo */}
      <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExpandido(!expandido)}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            {expandido ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )}
          </button>
          <Folder className="w-5 h-5 text-blue-600" />
          <span className="font-medium text-gray-900">
            Grupo {nivel > 1 ? `(Nivel ${nivel})` : ''}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={regla.operador || 'y'}
            onChange={(e) => actualizarCampo('operador', e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded text-sm bg-white"
          >
            {operadoresGrupo.map(op => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onDelete}
            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Eliminar grupo"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Contenido del Grupo */}
      {expandido && (
        <div className="p-4 space-y-4">
          {/* Condiciones del grupo */}
          {regla.condiciones?.map((condicion, index) => (
            <div key={index} className="pl-4 border-l-2 border-gray-200">
              <ReglaComponent
                regla={condicion}
                onUpdate={(updatedCondicion) => actualizarCondicion(index, updatedCondicion)}
                onDelete={() => eliminarCondicion(index)}
                nivel={nivel + 1}
                onAddCondicion={onAddCondicion}
                onAddGrupo={onAddGrupo}
              />
            </div>
          ))}
          
          {/* Botones para agregar al grupo */}
          {nivel < maxNivel && (
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={agregarCondicion}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg
                         hover:bg-gray-200 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar Condición
              </button>
              <button
                type="button"
                onClick={agregarGrupo}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg
                         hover:bg-blue-200 transition-colors"
              >
                <Folder className="w-4 h-4" />
                Agregar Grupo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const FormModalSegmento: React.FC<FormModalSegmentoProps> = ({
  onSubmit,
  onPrevisualizar,
  onCancel,
  initialData
}) => {
  const [formData, setFormData] = useState({
    id: initialData?.id ?? undefined,
    nombre: initialData?.nombre ?? '',
    descripcion: initialData?.descripcion ?? '',
    estado: initialData?.estado ?? 'activo' as 'activo' | 'inactivo'
  });

  const [reglas, setReglas] = useState<ReglaSegmento[]>(initialData?.reglas_json || []);
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loading, setLoading] = useState(false);

  const agregarCondicion = (parentRegla?: ReglaSegmento) => {
    const nuevaCondicion: ReglaSegmento = {
      tipo: 'condicion',
      campo: 'pais',
      operador: 'igual',
      valor: ''
    };

    if (parentRegla && parentRegla.tipo === 'grupo') {
      // Agregar al grupo padre
      const actualizarReglasRecursivamente = (reglas: ReglaSegmento[]): ReglaSegmento[] => {
        return reglas.map(regla => {
          if (regla === parentRegla) {
            return {
              ...regla,
              condiciones: [...(regla.condiciones || []), nuevaCondicion]
            };
          }
          if (regla.tipo === 'grupo' && regla.condiciones) {
            return {
              ...regla,
              condiciones: actualizarReglasRecursivamente(regla.condiciones)
            };
          }
          return regla;
        });
      };
      setReglas(actualizarReglasRecursivamente(reglas));
    } else {
      // Agregar al nivel raíz
      setReglas([...reglas, nuevaCondicion]);
    }
  };

  const agregarGrupo = (parentRegla?: ReglaSegmento) => {
    const nuevoGrupo: ReglaSegmento = {
      tipo: 'grupo',
      operador: 'y',
      condiciones: [
        {
          tipo: 'condicion',
          campo: 'pais',
          operador: 'igual',
          valor: ''
        }
      ]
    };

    if (parentRegla && parentRegla.tipo === 'grupo') {
      // Agregar al grupo padre
      const actualizarReglasRecursivamente = (reglas: ReglaSegmento[]): ReglaSegmento[] => {
        return reglas.map(regla => {
          if (regla === parentRegla) {
            return {
              ...regla,
              condiciones: [...(regla.condiciones || []), nuevoGrupo]
            };
          }
          if (regla.tipo === 'grupo' && regla.condiciones) {
            return {
              ...regla,
              condiciones: actualizarReglasRecursivamente(regla.condiciones)
            };
          }
          return regla;
        });
      };
      setReglas(actualizarReglasRecursivamente(reglas));
    } else {
      // Agregar al nivel raíz
      setReglas([...reglas, nuevoGrupo]);
    }
  };

  const actualizarRegla = (index: number, reglaActualizada: ReglaSegmento) => {
    const nuevasReglas = [...reglas];
    nuevasReglas[index] = reglaActualizada;
    setReglas(nuevasReglas);
  };

  const eliminarRegla = (index: number) => {
    setReglas(reglas.filter((_, i) => i !== index));
  };

  const handlePrevisualizar = async () => {
    setLoadingPreview(true);
    try {
      const count = await onPrevisualizar(reglas);
      setPreviewCount(count);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.nombre.trim() && reglas.length > 0) {
      setLoading(true);
      try {
        const data = {
          ...formData,
          reglas_json: reglas
        };

        if (initialData?.id) {
          data.id = initialData.id;
        }

        await onSubmit(data);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  const isEditing = !!initialData?.id;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#01D69D] flex items-center justify-center">
                <Target className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {isEditing ? 'Editar Segmento' : 'Crear Nuevo Segmento'}
                </h2>
                <p className="text-sm text-gray-600">
                  Define reglas dinámicas para agrupar contactos automáticamente
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Información Básica */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Segmento *
              </label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                         placeholder-gray-400 text-gray-900 bg-white
                         focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                         focus:border-transparent transition-all"
                placeholder="Ej: Clientes Premium Internacionales"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value as 'activo' | 'inactivo' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                         text-gray-900 bg-white
                         focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                         focus:border-transparent transition-all"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                       placeholder-gray-400 text-gray-900 bg-white
                       focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                       focus:border-transparent transition-all resize-vertical"
              placeholder="Describe el propósito de este segmento y qué tipo de contactos incluirá..."
            />
          </div>

          {/* Reglas del Segmento */}
          <div className="border-t pt-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Reglas del Segmento</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Define las condiciones que deben cumplir los contactos (máximo 3 niveles de anidación)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => agregarCondicion()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg
                           hover:bg-gray-200 transition-colors font-medium"
                >
                  <FileText className="w-4 h-4" />
                  Agregar Condición
                </button>
                <button
                  type="button"
                  onClick={() => agregarGrupo()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#01D69D] text-white rounded-lg
                           hover:bg-[#00c38a] transition-colors font-medium"
                >
                  <Folder className="w-4 h-4" />
                  Agregar Grupo
                </button>
              </div>
            </div>

            {reglas.length === 0 ? (
              <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No hay reglas definidas</h4>
                <p className="text-gray-600">
                  Agrega al menos una regla para crear el segmento
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reglas.map((regla, index) => (
                  <ReglaComponent
                    key={index}
                    regla={regla}
                    onUpdate={(reglaActualizada) => actualizarRegla(index, reglaActualizada)}
                    onDelete={() => eliminarRegla(index)}
                    nivel={1}
                    onAddCondicion={agregarCondicion}
                    onAddGrupo={agregarGrupo}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Previsualización */}
          {previewCount !== null && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-3 h-3 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-800 text-sm">Previsualización</h4>
                  <p className="text-blue-700 text-sm">
                    Este segmento incluirá aproximadamente <strong>{previewCount}</strong> contactos
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Botones de Acción */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <button
                type="button"
                onClick={handlePrevisualizar}
                disabled={reglas.length === 0 || loadingPreview}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 
                         rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed 
                         transition-colors font-medium"
              >
                {loadingPreview ? (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                {loadingPreview ? 'Calculando...' : 'Previsualizar'}
              </button>
              
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 
                         rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancelar
              </button>
            </div>
            
            <button
              type="submit"
              disabled={!formData.nombre.trim() || reglas.length === 0 || loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#01D69D] text-white 
                       rounded-lg hover:bg-[#00c38a] disabled:opacity-50 disabled:cursor-not-allowed 
                       transition-colors font-medium"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isEditing ? 'Actualizar Segmento' : 'Crear Segmento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormModalSegmento;