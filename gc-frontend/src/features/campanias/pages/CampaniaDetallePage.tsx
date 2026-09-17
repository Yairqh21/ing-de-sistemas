import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCampaniaDetail, useCambiarEstadoCampania } from "../hooks/useCampanias";
import DetalleCampania from "../components/DetalleCampania";
import { LoaderInternal } from "@/components/common/Loaders/LoaderInternal";

const CampaniaDetallePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const campaniaId = id ? parseInt(id, 10) : undefined;

  const { data, isLoading, isError } = useCampaniaDetail(campaniaId);
  const cambiarEstado = useCambiarEstadoCampania();

  if (!campaniaId) {
    navigate("/admin/campanias", { replace: true });
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoaderInternal/>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-600">No se pudo cargar la campaña.</p>
        <button
          onClick={() => navigate("/admin/campanias")}
          className="mt-4 text-[#01D69D] hover:underline"
        >
          Volver al listado
        </button>
      </div>
    );
  }

  return (
    <DetalleCampania
      campania={data.data}
      onCambiarEstado={(campId, accion) => cambiarEstado.mutate({ id: campId, accion })}
      onBack={() => navigate("/admin/campanias")}
    />
  );
};

export default CampaniaDetallePage;