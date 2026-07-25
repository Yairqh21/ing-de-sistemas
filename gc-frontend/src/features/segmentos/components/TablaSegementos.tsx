import React from 'react';
import type { Segmento } from '../../../interfaces';
import { Link } from 'react-router-dom';
import { Target, Edit, Trash2, Users, Filter, Calendar, Plus } from 'lucide-react';
import { segmentosService } from '../../../services/segmentosService';
import { notify } from '../../../utils/notify';
import { confirmToast } from '../../../components/ui/ConfirmToast';

// interface TablaSegementosProps {
//   segmentos: Segmento[];
//   onSegmentoSelect: (segmento: Segmento) => void;
//   onEditSegmento: (segmento: Segmento) => void;

// }
interface TablaSegementosProps {
  segmentos: Segmento[];
  onSegmentoSelect: (segmento: Segmento) => void;
  onEditSegmento: (segmento: Segmento) => void;
  onDeleteSegmento: (id: number) => void;
  onCambiarEstado: (id: number, estado: Segmento['estado']) => void;
  onAplicarSegmento?: (id: number) => void;
}

const TablaSegementos: React.FC<TablaSegementosProps> = ({ segmentos, onSegmentoSelect, onEditSegmento }) => {

  const eliminarSegmento = async (id: number) => {
    confirmToast({
      title: "¿Eliminar Grupo de Contactos?",
      description: "Esta acción no se puede deshacer",
      onConfirm: async () => {
        try {
          await segmentosService.delete(id);
          notify('success', "Segemento eliminado correctamente");
          //onDeletesegemento(id);
        } catch (error) {
          console.error('Error eliminando segemnto:', error);
          notify('error', "Error al eliminar segemnto");
        }
      },
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Segmento
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Descripción
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Reglas
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Contactos
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {segmentos.map((segmento) => (
            <tr key={segmento.id} className="hover:bg-gray-50 transition-colors duration-150">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <Target className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{segmento.nombre}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(segmento.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-start max-w-md">
                  <div className="text-sm text-gray-600 line-clamp-2">
                    {segmento.descripcion || 'Sin descripción'}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center">
                  <Filter className="w-4 h-4 text-gray-400 mr-2" />
                  <div className="text-sm text-gray-900">
                    {segmento.reglas_json.length} regla{segmento.reglas_json.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-gray-400 mr-2" />
                  <div className="text-sm font-semibold text-gray-900">
                    {segmento.total_contactos || 0}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${segmento.estado === 'activo'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                    }`}
                >
                  <div className={`w-2 h-2 rounded-full mr-2 ${segmento.estado === 'activo' ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                  {segmento.estado}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center space-x-2">
                  <Link
                    to={`/admin/segmentos/${segmento.id}`}
                    className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                             hover:bg-purple-100 hover:text-purple-600 transition-all duration-200"
                    title="Ver detalle del segmento"
                  >
                    <Plus className="w-4 h-4" />
                  </Link>
                  <button
                    className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                             hover:bg-blue-100 hover:blue-red-600 transition-all duration-200"
                    title="Editar segmento"
                    onClick={() => onEditSegmento(segmento)}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                             hover:bg-red-100 hover:text-red-600 transition-all duration-200"
                    title="Eliminar segmento"
                    onClick={() => eliminarSegmento(segmento.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {segmentos.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay segmentos creados</h3>
          <p className="text-gray-500 mb-4">Crea tu primer segmento dinámico basado en reglas</p>
        </div>
      )}
    </div>
  );
};

export default TablaSegementos;