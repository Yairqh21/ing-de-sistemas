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
        <LayoutTemplate className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-medium text-text mb-2">No hay plantillas creadas</h3>
        <p className="text-text-secondary mb-4">Crea tu primera plantilla para comenzar a enviar emails</p>
      </div>
    );
  }

  return (
    <>
      {/* Vista de tabla para pantallas grandes */}
      <div className="hidden lg:block">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-border-light">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Plantilla
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Asunto
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Versión
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Última Actualización
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Estado
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-surface divide-y divide-border">
            {plantillas.map((plantilla) => (
              <tr key={plantilla.id} className="hover:bg-border-light transition-colors duration-150">
                <td className="px-4 sm:px-6 py-4">
                  <div className="flex items-center">
                    <div className="shrink-0 w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center mr-3">
                      <LayoutTemplate className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-text">{plantilla.nombre}</div>
                      <div className="text-xs text-text-secondary flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        Variables: {Object.keys(plantilla.variables_personalizadas || {}).length}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4">
                  <div className="text-sm text-text max-w-xs truncate">
                    {plantilla.asunto || 'Sin asunto definido'}
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-text">
                    v{plantilla.version || 1}
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-text-secondary">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(plantilla.updated_at).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => onCambiarEstado(plantilla.id, plantilla.estado)}
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors text-white ${
                      plantilla.estado === 'activa'
                        ? 'bg-success hover:bg-green-700'
                        : 'bg-danger hover:bg-red-700'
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
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                                 hover:bg-primary-light hover:text-primary transition-all duration-200"
                      title="Previsualizar"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(plantilla)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                                 hover:bg-primary-light hover:text-primary transition-all duration-200"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDuplicar(plantilla.id)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                                 hover:bg-primary-light hover:text-primary transition-all duration-200"
                      title="Duplicar"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(plantilla.id)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                                 hover:bg-red-50 hover:text-danger transition-all duration-200"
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
            className="bg-surface rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow duration-200"
          >
            {/* Header de la card */}
            <div className="p-4 border-b border-border">
              <div className="flex items-start justify-between">
                <div className="flex items-center flex-1">
                  <div className="shrink-0 w-12 h-12 bg-primary-light rounded-lg flex items-center justify-center mr-3">
                    <LayoutTemplate className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-base font-semibold text-text truncate mr-2">
                        {plantilla.nombre}
                      </h3>
                      <span className="text-xs font-semibold bg-border-light text-text-secondary px-2 py-1 rounded">
                        v{plantilla.version || 1}
                      </span>
                    </div>
                    <div className="text-sm text-text-secondary truncate">
                      {plantilla.asunto || 'Sin asunto definido'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleCardExpansion(plantilla.id)}
                  className="ml-2 p-1 text-text-muted hover:text-text-secondary"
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
              <div className="p-4 border-t border-border">
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-text-secondary">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Actualizada: {new Date(plantilla.updated_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-sm text-text-secondary">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>
                      Variables: {Object.keys(plantilla.variables_personalizadas || {}).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => onCambiarEstado(plantilla.id, plantilla.estado)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors text-white ${
                        plantilla.estado === 'activa'
                          ? 'bg-success hover:bg-green-700'
                          : 'bg-danger hover:bg-red-700'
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
            <div className="p-4 border-t border-border bg-border-light">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => onPreview(plantilla)}
                    className="inline-flex items-center p-2 text-text-secondary bg-surface rounded-lg
                               hover:bg-primary-light hover:text-primary transition-all duration-200 border border-border"
                    title="Previsualizar"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEdit(plantilla)}
                    className="inline-flex items-center p-2 text-text-secondary bg-surface rounded-lg
                               hover:bg-primary-light hover:text-primary transition-all duration-200 border border-border"
                    title="Editar"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => onDuplicar(plantilla.id)}
                    className="inline-flex items-center p-2 text-text-secondary bg-surface rounded-lg
                               hover:bg-primary-light hover:text-primary transition-all duration-200 border border-border"
                    title="Duplicar"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(plantilla.id)}
                    className="inline-flex items-center p-2 text-text-secondary bg-surface rounded-lg
                               hover:bg-red-50 hover:text-danger transition-all duration-200 border border-border"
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