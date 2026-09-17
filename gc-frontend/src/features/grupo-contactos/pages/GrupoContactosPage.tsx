import React, { useState } from "react";
import { Users, Upload, Plus, Search } from "lucide-react";
import type { ListaContactos } from "../../../interfaces";
import { notify } from "../../../utils/notify";
import ImportarContactosModal from "../components/ModalImportarContactos";
import TablaGrupoContactos from "../components/TablaGrupoContactos";
import FormModalGrupoContacto from "../components/FormModalGrupoContacto";
import SkeletonTable from "@/components/ui/SkeletonTable";
import PaginacionPerPage from "@/components/common/PaginacionPerPage";
import PaginacionPage from "@/components/common/PaginacionPage";
import { opcionesGrupoContacto } from "@/utils/selectOptions";
import { FilterSelect } from "@/components/common/FilterSelect";
import { listasService } from "../../../services/listasService";
import { useListas } from "../hooks/useListas";
import { useImportContactos } from "@/features/contactos/hooks/useImportContactos";

const GrupoContactosPage: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editandoLista, setEditandoLista] = useState<ListaContactos | null>(null);

  const {
    listas,
    meta,
    searchTerm,
    handleSearchChange,
    filtroEstado,
    handleEstadoFilterChange,
    itemsPerPage,
    handleItemsPerPageChange,
    currentPage,
    loading,
    cambiarPagina,
    refetch,
  } = useListas({
    initialPerPage: 10,
  });

  // Hook flexible para importación
  const { importar, importLoading } = useImportContactos({
    onSuccess: () => {
      refetch();
      setShowImportModal(false);
    },
  });

  const handleCreateOrUpdateLista = async (data: any) => {
    try {
      if (!data.id) {
        await listasService.create(data);
        notify("success", "Grupo creado correctamente");
      } else {
        await listasService.update(data.id, data);
        notify("success", "Grupo actualizado correctamente");
      }
      refetch();
      setShowForm(false);
      setEditandoLista(null);
    } catch (error: any) {
      console.error("Error guardando lista:", error);
      notify("error", error.response?.data?.message || "Error al guardar");
    }
  };

  const handleEditLista = (lista: ListaContactos) => {
    setEditandoLista(lista);
    setShowForm(true);
  };

  const handleDeleteLista = async (id: number) => {
    try {
      await listasService.delete(id);
      notify("success", "Grupo eliminado correctamente");
      refetch();
    } catch (error) {
      console.error("Error eliminando lista:", error);
      notify("error", "Error al eliminar grupo");
    }
  };

  // Importar a lista específica o global
  const handleImport = async (listaId: number, file: File) => {
    await importar(file, listaId);
  };

  // Estadísticas
  const totalListas = meta?.total || 0;
  const listasActivas = listas?.filter((l) => l.estado === "activa").length;
  const listasInactivas = listas?.filter((l) => l.estado === "inactiva").length;
  const totalContactos = listas?.reduce((sum, lista) => sum + lista.total_contactos, 0);
  const startIndex = meta ? (meta.current_page - 1) * itemsPerPage : 0;

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Grupos de Contactos</h1>
          <p className="text-text-secondary mt-1">
            Organiza tus contactos en grupos para campañas segmentadas
          </p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Total Grupos</p>
              <p className="text-2xl font-bold text-text">{totalListas}</p>
            </div>
            <Users className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="bg-surface rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Contactos Totales</p>
              <p className="text-2xl font-bold text-text">{totalContactos}</p>
            </div>
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-primary" />
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Grupos Activos</p>
              <p className="text-2xl font-bold text-text">{listasActivas}</p>
            </div>
            <div className="w-8 h-8 bg-success/20 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-success rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">Grupos Inactivos</p>
              <p className="text-2xl font-bold text-text">{listasInactivas}</p>
            </div>
            <div className="w-8 h-8 bg-danger/20 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-danger rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de herramientas */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Búsqueda */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Buscar grupos..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
          />
          {searchTerm && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-muted hover:text-text-secondary"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filtros y acciones  */}
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {/* Filtros  */}
          <div className="flex gap-3 w-full sm:w-auto">
            <PaginacionPerPage
              itemsPerPage={itemsPerPage}
              setItemsPerPage={handleItemsPerPageChange}
              setCurrentPage={() => cambiarPagina(1)}
            />

            <FilterSelect
              value={filtroEstado}
              onChange={handleEstadoFilterChange}
              options={opcionesGrupoContacto}
              placeHolder="Seleccione un estado"
            />
          </div>

          {/* Botones */}
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowImportModal(true)}
              disabled={importLoading}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface border border-border text-text-secondary rounded-lg hover:bg-border-light hover:text-text transition-all duration-200 disabled:opacity-50 font-medium"
            >
              {importLoading ? (
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              Importar
            </button>

            <button
              onClick={() => {
                setEditandoLista(null);
                setShowForm(true);
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover hover:shadow-md transition-all duration-200 font-medium"
            >
              <Plus className="w-4 h-4" />
              Nuevo Grupo
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Grupos */}
      <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden">
        {loading && listas.length === 0 ? (
          <SkeletonTable
            showHeader={true}
            columnNames={["Nombre", "Descripción", "Contactos", "Estado", "Creado", "Acciones"]}
            columnConfig={[
              { showAvatar: true, showSubtitle: true, width: "w-48" },
              { width: "w-40" },
              { width: "w-24" },
              { showBadge: true, width: "w-32" },
              { width: "w-32" },
              { width: "w-24" },
            ]}
          />
        ) : listas.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-border-light rounded-full mb-4">
              <Users className="w-8 h-8 text-text-muted" />
            </div>
            <h3 className="text-lg font-medium text-text mb-2">
              {searchTerm || filtroEstado !== "todos"
                ? "No se encontraron grupos"
                : "No hay grupos de contactos"}
            </h3>
            <p className="text-text-secondary max-w-sm mx-auto mb-6">
              {searchTerm || filtroEstado !== "todos"
                ? "Intenta con otros términos de búsqueda o ajusta los filtros"
                : "Comienza creando tu primer grupo de contactos"}
            </p>
            {!searchTerm && filtroEstado === "todos" && (
              <button
                onClick={() => {
                  setEditandoLista(null);
                  setShowForm(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover hover:shadow-md transition-all duration-200 font-medium"
              >
                <Plus className="w-4 h-4" />
                Crear Primer Grupo
              </button>
            )}
          </div>
        ) : (
          <>
            <TablaGrupoContactos
              listas={listas}
              onEditLista={handleEditLista}
              onDeleteLista={handleDeleteLista}
            />

            {meta && meta.total > itemsPerPage && (
              <div className="px-6 py-4 border-t border-border bg-border-light">
                <PaginacionPage
                  startIndex={startIndex}
                  itemsPerPage={meta.per_page}
                  totalItems={meta.total}
                  currentPage={currentPage}
                  totalPages={meta.last_page}
                  setCurrentPage={cambiarPagina}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Modales */}
      {showForm && (
        <FormModalGrupoContacto
          initialData={editandoLista ?? undefined}
          onSubmit={handleCreateOrUpdateLista}
          onCancel={() => {
            setShowForm(false);
            setEditandoLista(null);
          }}
        />
      )}

      {showImportModal && (
        <ImportarContactosModal
          onImport={handleImport}
          onClose={() => setShowImportModal(false)}
          listas={listas}
        />
      )}
    </section>
  );
};

export default GrupoContactosPage;