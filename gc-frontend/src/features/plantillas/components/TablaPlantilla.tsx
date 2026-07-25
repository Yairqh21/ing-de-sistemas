import React from 'react';
import {
  Eye,
  Edit,
  Trash2,
  Copy,
  LayoutTemplate,
  Mail,
  Calendar,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import type { Plantilla } from '../../../interfaces';

interface TablaPlantillaProps {
  plantillas: Plantilla[];
  onPreview: (plantilla: Plantilla) => void;
  onEdit: (plantilla: Plantilla) => void;
  onDelete: (id: number) => void;
  onDuplicar: (id: number) => void;
  onCambiarEstado: (id: number, estado: 'activa' | 'inactiva') => void;
}

const TablaPlantilla: React.FC<TablaPlantillaProps> = ({
  plantillas,
  onPreview,
  onEdit,
  onDelete,
  onDuplicar,
  onCambiarEstado
}) => {
  const [expandedCard, setExpandedCard] = React.useState<number | null>(null);

  const handleDeleteClick = (id: number) => {
    onDelete(id);
  };

  const toggleCardExpansion = (id: number) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  if (plantillas.length === 0) {
    return (
      <div className="text-center py-12">
        <LayoutTemplate className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No hay plantillas creadas</h3>
        <p className="text-gray-500 mb-4">Crea tu primera plantilla para comenzar a enviar emails</p>
      </div>
    );
  }

  return (
    <>
      {/* Vista de tabla para pantallas grandes */}
      <div className="hidden lg:block">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Plantilla
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Asunto
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Versión
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Última Actualización
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {plantillas.map((plantilla) => (
              <tr key={plantilla.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-4 sm:px-6 py-4">
                  <div className="flex items-center">
                    <div className="shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                      <LayoutTemplate className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{plantilla.nombre}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        Variables: {Object.keys(plantilla.variables_personalizadas || {}).length}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4">
                  <div className="text-sm text-gray-900 max-w-xs truncate">
                    {plantilla.asunto || 'Sin asunto definido'}
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">
                    v{plantilla.version || 1}
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(plantilla.updated_at).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => onCambiarEstado(plantilla.id, plantilla.estado)}
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${plantilla.estado === 'activa'
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    title={`${plantilla.estado === 'activa' ? 'Desactivar' : 'Activar'} plantilla`}
                  >
                    {plantilla.estado === 'activa' ? (
                      <ToggleRight className="w-4 h-4" />
                    ) : (
                      <ToggleLeft className="w-4 h-4" />
                    )}
                    {plantilla.estado}
                  </button>
                </td>
                <td className="px-4 sm:px-6 py-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onPreview(plantilla)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                                 hover:bg-blue-100 hover:text-blue-600 transition-all duration-200"
                      title="Previsualizar"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(plantilla)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                                 hover:bg-green-100 hover:text-green-600 transition-all duration-200"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDuplicar(plantilla.id)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                                 hover:bg-purple-100 hover:text-purple-600 transition-all duration-200"
                      title="Duplicar"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(plantilla.id)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                                 hover:bg-red-100 hover:text-red-600 transition-all duration-200"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vista de cards para pantallas pequeñas */}
      <div className="lg:hidden space-y-4">
        {plantillas.map((plantilla) => (
          <div
            key={plantilla.id}
            className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200"
          >
            {/* Header de la card */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center flex-1">
                  <div className="shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <LayoutTemplate className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-base font-semibold text-gray-900 truncate mr-2">
                        {plantilla.nombre}
                      </h3>
                      <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        v{plantilla.version || 1}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 truncate">
                      {plantilla.asunto || 'Sin asunto definido'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleCardExpansion(plantilla.id)}
                  className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                >
                  {expandedCard === plantilla.id ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Contenido expandible */}
            {expandedCard === plantilla.id && (
              <div className="p-4 border-t border-gray-100">
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Actualizada: {new Date(plantilla.updated_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>
                      Variables: {Object.keys(plantilla.variables_personalizadas || {}).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => onCambiarEstado(plantilla.id, plantilla.estado)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${plantilla.estado === 'activa'
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                        }`}
                    >
                      {plantilla.estado === 'activa' ? (
                        <ToggleRight className="w-4 h-4" />
                      ) : (
                        <ToggleLeft className="w-4 h-4" />
                      )}
                      {plantilla.estado}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer con acciones - siempre visible */}
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => onPreview(plantilla)}
                    className="inline-flex items-center p-2 text-gray-600 bg-white rounded-lg
                               hover:bg-blue-100 hover:text-blue-600 transition-all duration-200 border border-gray-200"
                    title="Previsualizar"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEdit(plantilla)}
                    className="inline-flex items-center p-2 text-gray-600 bg-white rounded-lg
                               hover:bg-green-100 hover:text-green-600 transition-all duration-200 border border-gray-200"
                    title="Editar"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => onDuplicar(plantilla.id)}
                    className="inline-flex items-center p-2 text-gray-600 bg-white rounded-lg
                               hover:bg-purple-100 hover:text-purple-600 transition-all duration-200 border border-gray-200"
                    title="Duplicar"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(plantilla.id)}
                    className="inline-flex items-center p-2 text-gray-600 bg-white rounded-lg
                               hover:bg-red-100 hover:text-red-600 transition-all duration-200 border border-gray-200"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default TablaPlantilla;