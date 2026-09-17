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
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-border-light">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-4 sm:px-6 py-4 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                Contactos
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
            {listas.map((lista) => (
              <tr key={lista.id} className="hover:bg-border-light transition-colors duration-150">
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="shrink-0 w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center mr-3">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-text">{lista.nombre}</div>
                      <div className="text-xs text-text-secondary">
                        Creada: {new Date(lista.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4">
                  <div className="flex items-start max-w-md">
                    <FileText className="w-4 h-4 text-text-muted mr-2 mt-0.5 shrink-0" />
                    <div className="text-sm text-text-secondary line-clamp-2">
                      {lista.descripcion || 'Sin descripción'}
                    </div>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="text-lg font-semibold text-text mr-2">
                      {lista.contactos_count || 0}
                    </div>
                    <span className="text-xs text-text-secondary">contactos</span>
                  </div>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white ${
                      lista.estado === 'activa'
                        ? 'bg-success'
                        : 'bg-danger'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full mr-2 ${lista.estado === 'activa' ? 'bg-white' : 'bg-white'}`}></div>
                    {lista.estado}
                  </span>
                </td>
                <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/admin/listas-detalle/${lista.id}`}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                               hover:bg-primary-light hover:text-primary transition-all duration-200"
                      title="Ver contactos"
                    >
                      <Plus className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => onEditLista(lista)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                               hover:bg-primary-light hover:text-primary transition-all duration-200"
                      title="Editar lista"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => eliminarLista(lista.id)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                               hover:bg-red-50 hover:text-danger transition-all duration-200"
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
            <div key={lista.id} className="bg-surface rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow duration-200 p-4">
              <div className="flex items-start">
                <div className="shrink-0 w-12 h-12 bg-primary-light rounded-lg flex items-center justify-center mr-3">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-semibold text-text truncate pr-2">
                      {lista.nombre}
                    </h3>
                    <div className="flex items-center bg-border-light px-2 py-1 rounded-md">
                      <span className="text-lg font-semibold text-text mr-1">
                        {lista.contactos_count || 0}
                      </span>
                      <span className="text-xs text-text-secondary">contactos</span>
                    </div>
                  </div>
                  
                  <div className="text-xs text-text-secondary mb-2">
                    Creada: {new Date(lista.created_at).toLocaleDateString()}
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white ${
                        lista.estado === 'activa'
                          ? 'bg-success'
                          : 'bg-danger'
                      }`}
                    >
                      <div className="w-2 h-2 rounded-full mr-2 bg-white"></div>
                      {lista.estado}
                    </span>
                  </div>
                  
                  {lista.descripcion && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="flex items-start">
                        <FileText className="w-4 h-4 text-text-muted mr-2 mt-0.5 shrink-0" />
                        <div className="text-sm text-text-secondary line-clamp-2">
                          {lista.descripcion || 'Sin descripción'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Acciones */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <Link
                    to={`/admin/listas-detalle/${lista.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm text-text-secondary bg-border-light rounded-lg
                             hover:bg-primary-light hover:text-primary transition-all duration-200"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="font-medium">Ver contactos</span>
                  </Link>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEditLista(lista)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                               hover:bg-primary-light hover:text-primary transition-all duration-200"
                      title="Editar lista"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => eliminarLista(lista.id)}
                      className="inline-flex items-center p-2 text-text-secondary bg-border-light rounded-lg
                               hover:bg-red-50 hover:text-danger transition-all duration-200"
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
          <Users className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text mb-2">No hay listas creadas</h3>
          <p className="text-text-secondary mb-4">Comienza creando tu primera lista de contactos</p>
        </div>
      )}
    </>
  );
};

export default TablaGrupoContactos;