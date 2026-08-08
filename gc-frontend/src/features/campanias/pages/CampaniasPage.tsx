import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";

import {
  useCampaniasList,
  useListasReferencia,
  usePlantillasReferencia,
  useCrearCampania,
  useCambiarEstadoCampania,
  useEliminarCampania,
} from "../hooks/useCampanias";

import TablaCampanias from "../components/TablaCampania";
import FormModalCampania from "../components/FormModalCampania";
import { FilterSelect } from "@/components/common/FilterSelect";
import PaginacionPerPage from "@/components/common/PaginacionPerPage";
import PaginacionPage from "@/components/common/PaginacionPage";
import CardCampanias from "../components/CardCampanias";
import { opciones } from "../utils/getEstadoIcon";
import { confirmToast } from "@/components/ui/ConfirmToast";

const CampaniasPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showForm, setShowForm] = useState(false);

  const filtroEstado = searchParams.get("estado") || "";
  const currentPage = Number(searchParams.get("page")) || 1;
  const itemsPerPage = Number(searchParams.get("per_page")) || 10;

  const { data: apiResponse, isLoading: loadingLista } = useCampaniasList({
    estado: filtroEstado || undefined,
    per_page: itemsPerPage,
    page: currentPage,
    // Object literal may only specify known properties, and 'sort' does not exist in type 'CampaniasFilterParams'.
    sort: "created_at",
    order: "desc",
  });
  const { data: listasRes } = useListasReferencia();
  const { data: plantillasRes } = usePlantillasReferencia();

  const crearCampania = useCrearCampania();
  const cambiarEstado = useCambiarEstadoCampania();
  const eliminarCampania = useEliminarCampania();

  const campanias = apiResponse?.data || [];
  const listas = listasRes?.data || [];
  const plantillas = plantillasRes?.data || [];

  const setParam = (updates: Record<string, string | null>) => {
    setSearchParams((prev) => {
      Object.entries(updates).forEach(([k, v]) => (v === null ? prev.delete(k) : prev.set(k, v)));
      return prev;
    });
  };

  const handleCreateCampania = (data: any) => {
    crearCampania.mutate(data, {
      onSuccess: () => {
        setShowForm(false);
        setParam({ page: "1" });
      },
    });
  };

  const handleCambiarEstado = (id: number, accion: string) => cambiarEstado.mutate({ id, accion });

  const handleEliminarCampania = (campaniaId: number) => {
    confirmToast({
      title: "¿Eliminar esta campaña?",
      description: "Esta acción no se puede deshacer. La campaña y sus estadísticas se eliminarán permanentemente.",
      confirmLabel: "Sí, eliminar",
      cancelLabel: "Cancelar",
      onConfirm: () => eliminarCampania.mutate(campaniaId),
      onCancel: () => {},
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campañas de Marketing</h1>
          <p className="text-gray-600 mt-1">Gestiona y crea nuevas campañas de email marketing</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="w-full sm:w-auto px-5 py-3 bg-[#01D69D] text-white rounded-xl hover:bg-[#00c38a] flex items-center justify-center gap-2 transition-all shadow-md font-medium"
        >
          <Plus className="w-5 h-5" />
          Crear Campaña
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <FilterSelect
            value={filtroEstado}
            onChange={(val) => setParam({ estado: val || null, page: "1" })}
            options={opciones}
            placeHolder="Filtrar por estado"
          />
          <PaginacionPerPage
            itemsPerPage={itemsPerPage}
            setItemsPerPage={(v) => setParam({ per_page: String(v), page: "1" })}
            setCurrentPage={(page) => setParam({ page: String(page) })}
          />
        </div>
        <div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
          {apiResponse?.meta?.total ?? 0} campaña{apiResponse?.meta?.total !== 1 ? "s" : ""} en total
        </div>
      </div>

      <div className="hidden lg:block">
        <TablaCampanias
          loading={loadingLista}
          campanias={campanias}
          onCambiarEstado={handleCambiarEstado}
          onEliminar={handleEliminarCampania}
        />
      </div>
      <div className="lg:hidden">
        <CardCampanias
          loading={loadingLista}
          campanias={campanias}
          onCambiarEstado={handleCambiarEstado}
          onEliminar={handleEliminarCampania}
        />
      </div>

      {apiResponse?.meta && apiResponse.meta.total > 0 && (
        <PaginacionPage
          startIndex={(apiResponse.meta.current_page - 1) * apiResponse.meta.per_page}
          currentPage={apiResponse.meta.current_page}
          totalPages={apiResponse.meta.last_page}
          totalItems={apiResponse.meta.total}
          itemsPerPage={apiResponse.meta.per_page}
          setCurrentPage={(page) => setParam({ page: String(page) })}
        />
      )}

      {showForm && (
        <FormModalCampania
          loading={crearCampania.isPending}
//           Type 'ListaContactos | never[]' is not assignable to type 'ListaContactos[]'.
//   Type 'ListaContactos' is missing the following properties from type 'ListaContactos[]': length, pop, push, concat, and 29 more.
// FormModalCampania.tsx(8, 3): The expected type comes from property 'listas' which is declared here on type 'IntrinsicAttributes & FormModalCampaniaProps'
          listas={listas}
          segmentos={[]}
//           Type 'never[] | Plantilla' is not assignable to type 'Plantilla[]'.
//   Type 'Plantilla' is missing the following properties from type 'Plantilla[]': length, pop, push, concat, and 29 more.
// FormModalCampania.tsx(10, 3): The expected type comes from property 'plantillas' which is declared here on type 'IntrinsicAttributes & FormModalCampaniaProps'
          plantillas={plantillas}
          onSubmit={handleCreateCampania}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default CampaniasPage;