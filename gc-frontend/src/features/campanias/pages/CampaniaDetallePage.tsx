import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCampaniaDetail, useCambiarEstadoCampania, useEliminarCampania } from "../hooks/useCampanias";
import DetalleCampania from "../components/DetalleCampania";
import { LoaderInternal } from "@/components/common/Loaders/LoaderInternal";
import { toast } from "sonner";

const CampaniaDetallePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const campaniaId = id ? parseInt(id, 10) : undefined;

  const { data, isLoading, isError } = useCampaniaDetail(campaniaId);
  const cambiarEstado = useCambiarEstadoCampania();
  const eliminarCampania = useEliminarCampania();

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

  const handleEliminar = async (id: number) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta campaña? Esta acción no se puede deshacer.")) {
      try {
        await eliminarCampania.mutateAsync(id);
        navigate("/admin/campanias");
      } catch (error) {
        toast.error("Error al eliminar la campaña");
      }
    }
  };

  return (
    <DetalleCampania
      campania={data.data}
      onCambiarEstado={(campId, accion) => cambiarEstado.mutate({ id: campId, accion })}
      onEliminar={handleEliminar}
      onBack={() => navigate("/admin/campanias")}
    />
  );
};

export default CampaniaDetallePage;