import { Users, Upload, AlertCircle, Search } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import TablaContactos from "../components/TablaContactos";
import FormModalContacto from "../components/FormModalContacto";
import { contactoService } from "../../../services/contactoService";
import { confirmToast } from "../../../components/ui/ConfirmToast";
import { notify } from "../../../utils/notify";
import type { Contacto } from "../../../interfaces";
import PaginacionPage from "@/components/common/PaginacionPage";
import SkeletonTable from "@/components/ui/SkeletonTable";
import { FilterSelect } from "@/components/common/FilterSelect";
import PaginacionPerPage from "@/components/common/PaginacionPerPage";
import { useContactos } from "../hooks/useContactos";
import { useImportContactos } from "../hooks/useImportContactos";
import { opcionesContacto } from "@/utils/selectOptions";
import CardContactos from "../components/CardContactos";
import CardSkeletonContacto from "../components/ui/CardSkeletonContacto";

const ContactosPage = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    contactos,
    meta,
    searchTerm,
    setSearchTerm,
    estadoFiltro,
    setEstadoFiltro,
    itemsPerPage,
    setItemsPerPage,
    currentPage,
    loading,
    cambiarPagina,
    refetch,
    clearSearch,
  } = useContactos({
    initialPerPage: 15,
  });

  const { importLoading, importar } = useImportContactos();

  const [modalOpen, setModalOpen] = useState(false);
  const [contactoEdit, setContactoEdit] = useState<Contacto | null>(null);

  const nuevoContacto = () => {
    setContactoEdit(null);
    setModalOpen(true);
  };

  const editarContacto = (contacto: Contacto) => {
    setContactoEdit(contacto);
    setModalOpen(true);
  };

  const eliminarContacto = async (id: number) => {
    confirmToast({
      title: "¿Eliminar contacto?",
      description: "Esta acción no se puede deshacer",
      onConfirm: async () => {
        try {
          await contactoService.delete(id);
          notify("success", "Contacto eliminado correctamente");
          refetch();
        } catch {
          notify("error", "Error al eliminar contacto");
        }
      },
    });
  };

  const handleModalSuccess = () => {
    refetch();
    setModalOpen(false);
    setContactoEdit(null);
  };

  const mostrarInstruccionesImportacion = () => {
    toast(
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-blue-500" />
          <span className="font-medium">Formato requerido</span>
        </div>
        <div className="text-sm text-gray-600">Archivos aceptados: .xlsx, .xls, .csv</div>
        <div className="text-sm text-gray-500 mt-1">
          Las columnas deben incluir: correo (obligatorio), nombre, apellido, telefono
        </div>
      </div>,
      { duration: 5000 },
    );
  };

  const importarContactos = () => {
    mostrarInstruccionesImportacion();
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de archivo
      const validExtensions = [".xlsx", ".xls", ".csv"];
      const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));

      if (!validExtensions.includes(fileExtension)) {
        notify("error", "Formato de archivo no válido. Use .xlsx, .xls o .csv");
        e.target.value = "";
        return;
      }

      // Validar tamaño (máximo 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        notify("error", "El archivo es demasiado grande. Máximo 10MB");
        e.target.value = "";
        return;
      }

      try {
        await importar(file);
      } catch (error) {
        notify("error", "Error al importar contactos");
      } finally {
        e.target.value = "";
      }
    }
  };

  // Estadísticas rápidas
  const total = meta?.total || 0;
  const activos = contactos.filter((c) => c.estado === "activo").length;
  const inactivos = contactos.filter((c) => c.estado === "inactivo").length;
  const excluidos = contactos.filter((c) => c.estado === "excluido").length;

  const startIndex = meta ? (meta.current_page - 1) * itemsPerPage : 0;

  return (
    <section className="min-h-screen bg-white py-8">
      <div className="mx-auto px-4 sm:px-4 lg:px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-[#FF6B1A] flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Contactos</h1>
          </div>
          <p className="text-gray-600">Administra tu lista de contactos y segmenta tu audiencia</p>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-gray-900">{total.toLocaleString()}</div>
            <div className="text-sm text-gray-600 mt-1">Total Contactos</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-green-600">{activos}</div>
            <div className="text-sm text-gray-600 mt-1">Activos</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-orange-500">{inactivos}</div>
            <div className="text-sm text-gray-600 mt-1">Inactivos</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="text-3xl font-bold text-red-600">{excluidos}</div>
            <div className="text-sm text-gray-600 mt-1">Excluidos</div>
          </div>
        </div>

        {/* Panel principal */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Barra de herramientas */}
          <div className="px-4 py-4 bg-gray-50 border-b border-gray-200">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              {/* Búsqueda */}
              <div className="relative w-full md:w-80 lg:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar contactos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF6B1A] focus:border-transparent"
                />
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Acciones */}
              <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                {/* Contenedor para filtros */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <PaginacionPerPage
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={setItemsPerPage}
                    setCurrentPage={() => cambiarPagina(1)}
                    className="w-full sm:w-auto"
                  />

                  <FilterSelect
                    value={estadoFiltro}
                    onChange={setEstadoFiltro}
                    options={opcionesContacto}
                    placeHolder="Todos los estados"
                    className="w-full sm:w-auto"
                  />
                </div>

                {/* Contenedor para botones */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  {/* Input file oculto */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={importLoading}
                  />

                  {/* Botón Importar */}
                  <button
                    onClick={importarContactos}
                    disabled={importLoading}
                    className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    {importLoading ? (
                      <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>Importar</span>
                  </button>

                  {/* Botón Nuevo Contacto */}
                  <button
                    onClick={nuevoContacto}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#FF6B1A] text-white rounded-xl hover:bg-[#E65A00] flex items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors duration-200"
                  >
                    <Users className="w-4 h-4" />
                    <span>Nuevo Contacto</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="overflow-x-auto">
            {loading ? (
              <>
                <div className="hidden lg:block">
                  <SkeletonTable
                    columnNames={["Contacto", "Información", "Ubicación", "Estado", "Acciones"]}
                    columnConfig={[
                      { showAvatar: true, showSubtitle: true },
                      { showSubtitle: true },
                      {},
                      { showBadge: true },
                      {},
                    ]}
                  />
                </div>
                <div className="lg:hidden">
                  <CardSkeletonContacto />
                </div>
              </>
            ) : (
              <>
                <div className="hidden lg:block">
                  <TablaContactos
                    contactos={contactos}
                    editarContacto={editarContacto}
                    eliminarContacto={eliminarContacto}
                  />
                </div>

                <div className="lg:hidden">
                  <CardContactos
                    contactos={contactos}
                    editarContacto={editarContacto}
                    eliminarContacto={eliminarContacto}
                  />
                </div>
              </>
            )}
          </div>

          {/* Paginación */}
          {meta && !loading && (
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <PaginacionPage
                startIndex={startIndex}
                itemsPerPage={itemsPerPage}
                totalItems={total}
                currentPage={currentPage}
                totalPages={meta.last_page}
                setCurrentPage={cambiarPagina}
              />
            </div>
          )}
        </div>

        {/* Modal */}
        <FormModalContacto
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setContactoEdit(null);
          }}
          onSuccess={handleModalSuccess}
          contacto={contactoEdit}
        />
      </div>
    </section>
  );
};

export default ContactosPage;