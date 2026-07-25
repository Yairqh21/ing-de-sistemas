//import React, { useState } from 'react';
import type { ListaContactos } from '../../../interfaces';
import { Link } from 'react-router-dom';
import { Edit, Trash2, Users, FileText, Plus } from 'lucide-react';
import { notify } from '../../../utils/notify';
import { confirmToast } from '../../../components/ui/ConfirmToast';

interface TablaGrupoContactosProps {
  listas: ListaContactos[];
  onDeleteLista: (id: number) => void;
  onEditLista: (lista: ListaContactos) => void;
}

const TablaGrupoContactos: React.FC<TablaGrupoContactosProps> = ({
  listas,
  onDeleteLista,
  onEditLista
}) => {

  const eliminarLista = async (id: number) => {
    confirmToast({
      title: "¿Eliminar Grupo de Contactos?",
      description: "Esta acción no se puede deshacer",
      onConfirm: async () => {
        try {
          notify('success', "Grupo eliminado correctamente");
          onDeleteLista(id);
        } catch (error) {
          console.error('Error eliminando lista:', error);
          notify('error', "Error al eliminar grupo");
        }
      },
    });
  };

  return (
    <>
      {/* Vista de tabla para pantallas grandes */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contactos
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
            {listas.map((lista) => (
              <tr key={lista.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                      <Users className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{lista.nombre}</div>
                      <div className="text-xs text-gray-500">
                        Creada: {new Date(lista.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4">
                  <div className="flex items-start max-w-md">
                    <FileText className="w-4 h-4 text-gray-400 mr-2 mt-0.5 shrink-0" />
                    <div className="text-sm text-gray-600 line-clamp-2">
                      {lista.descripcion || 'Sin descripción'}
                    </div>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="text-lg font-semibold text-gray-900 mr-2">
                      {lista.contactos_count || 0}
                    </div>
                    <span className="text-xs text-gray-500">contactos</span>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${lista.estado === 'activa'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                      }`}
                  >
                    <div className={`w-2 h-2 rounded-full mr-2 ${lista.estado === 'activa' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                    {lista.estado}
                  </span>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/admin/listas-detalle/${lista.id}`}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                               hover:bg-blue-100 hover:text-blue-600 transition-all duration-200"
                      title="Ver contactos"
                    >
                      <Plus className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => onEditLista(lista)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                               hover:bg-green-100 hover:text-green-600 transition-all duration-200"
                      title="Editar lista"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => eliminarLista(lista.id)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                               hover:bg-red-100 hover:text-red-600 transition-all duration-200"
                      title="Eliminar lista"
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
      <div className="block md:hidden">
        <div className="grid grid-cols-1 gap-4">
          {listas.map((lista) => (
            <div key={lista.id} className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200 p-4">
              <div className="flex items-start">
                <div className="shrink-0 w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-semibold text-gray-900 truncate pr-2">
                      {lista.nombre}
                    </h3>
                    <div className="flex items-center bg-gray-100 px-2 py-1 rounded-md">
                      <span className="text-lg font-semibold text-gray-900 mr-1">
                        {lista.contactos_count || 0}
                      </span>
                      <span className="text-xs text-gray-500">contactos</span>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 mb-2">
                    Creada: {new Date(lista.created_at).toLocaleDateString()}
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        lista.estado === 'activa'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full mr-2 ${
                          lista.estado === 'activa' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      ></div>
                      {lista.estado}
                    </span>
                  </div>
                  
                  {lista.descripcion && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-start">
                        <FileText className="w-4 h-4 text-gray-400 mr-2 mt-0.5 shrink-0" />
                        <div className="text-sm text-gray-600 line-clamp-2">
                          {lista.descripcion || 'Sin descripción'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Acciones */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <Link
                    to={`/admin/listas-detalle/${lista.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg
                             hover:bg-blue-100 hover:text-blue-700 transition-all duration-200"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="font-medium">Ver contactos</span>
                  </Link>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEditLista(lista)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                               hover:bg-green-100 hover:text-green-600 transition-all duration-200"
                      title="Editar lista"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => eliminarLista(lista.id)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                               hover:bg-red-100 hover:text-red-600 transition-all duration-200"
                      title="Eliminar lista"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {listas.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay listas creadas</h3>
          <p className="text-gray-500 mb-4">Comienza creando tu primera lista de contactos</p>
        </div>
      )}
    </>
  );
};

export default TablaGrupoContactos;