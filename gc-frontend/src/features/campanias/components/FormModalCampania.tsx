import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ListaContactos, Segmento, Plantilla, Campania } from "../../../interfaces";
import { X, Eye, Mail, Users, Clock, Loader2 } from "lucide-react";
import { PreviewCampania } from "./PreviewCampania";
import { campaniaSchema, type CampaniaFormValues } from "../schemas/campaniaSchema";
import { useMediaQuery } from "../hooks/useMediaQuery";

interface FormModalCampaniaProps {
  loading: boolean;
  listas: ListaContactos[];
  segmentos: Segmento[];
  plantillas: Plantilla[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
  initialData?: Partial<Campania>;
}

const FormModalCampania: React.FC<FormModalCampaniaProps> = ({
  loading,
  listas,
  segmentos,
  plantillas,
  onSubmit,
  onCancel,
  initialData,
}) => {
  const [mostrarPreview, setMostrarPreview] = useState(false);
  const mostrarBotonPreview = useMediaQuery("(min-width: 1024px)");
  const isEditing = !!initialData?.id;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CampaniaFormValues>({
    resolver: zodResolver(campaniaSchema),
    defaultValues: {
      nombre: initialData?.nombre || "",
      descripcion: initialData?.descripcion || "",
      plantilla_id: initialData?.plantilla_id?.toString() || "",
      tipo_fuente: initialData?.segmento_id ? "segmento" : "lista",
      lista_contactos_id: initialData?.lista_contactos_id?.toString() || "",
      segmento_id: initialData?.segmento_id?.toString() || "",
      enviar_inmediato: false,
      fecha_programada_inicio: initialData?.fecha_programada_inicio
        ? new Date(initialData.fecha_programada_inicio).toISOString().slice(0, 16)
        : "",
      fecha_programada_fin: initialData?.fecha_programada_fin
        ? new Date(initialData.fecha_programada_fin).toISOString().slice(0, 16)
        : "",
    },
  });

  const plantillaId = watch("plantilla_id");
  const tipoFuente = watch("tipo_fuente");
  const listaId = watch("lista_contactos_id");
  const segmentoId = watch("segmento_id");
  const enviarInmediato = watch("enviar_inmediato");
  const fechaInicio = watch("fecha_programada_inicio");

  const plantillaSeleccionada = plantillas.find((p) => p.id.toString() === plantillaId) || null;

  const onValid = (data: CampaniaFormValues) => {
    const payload = {
      ...data,
      lista_contactos_id: data.tipo_fuente === "lista" ? parseInt(data.lista_contactos_id!) : undefined,
      segmento_id: data.tipo_fuente === "segmento" ? parseInt(data.segmento_id!) : undefined,
      plantilla_id: parseInt(data.plantilla_id),
      fecha_programada_inicio: data.enviar_inmediato ? undefined : data.fecha_programada_inicio,
    };
    onSubmit(payload);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onCancel();
  };

  const obtenerFuenteContactos = () => {
    if (tipoFuente === "lista" && listaId) {
      const lista = listas.find((l) => l.id.toString() === listaId);
      return lista
        ? `${lista.nombre} (${lista.contactos_count || lista.total_contactos || 0} contactos)`
        : "No seleccionada";
    }
    if (tipoFuente === "segmento" && segmentoId) {
      const segmento = segmentos.find((s) => s.id.toString() === segmentoId);
      return segmento ? `${segmento.nombre} (${segmento.total_contactos || 0} contactos)` : "No seleccionado";
    }
    return "No seleccionada";
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col lg:flex-row">
        <div className={`${mostrarPreview ? "lg:w-1/2" : "w-full"} overflow-y-auto`}>
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 z-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isEditing ? "Editar Campaña" : "Crear Nueva Campaña"}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Configura los detalles de tu campaña de email marketing
                </p>
              </div>
              <div className="flex items-center gap-2">
                {mostrarBotonPreview && (
                  <button
                    type="button"
                    onClick={() => setMostrarPreview((prev) => !prev)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title={mostrarPreview ? "Ocultar previsualización" : "Mostrar previsualización"}
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onCancel}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onValid)} className="p-6 space-y-6">
            {/* Información Básica */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de la Campaña *
                </label>
                <input
                  type="text"
                  {...register("nombre")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] transition-all"
                  placeholder="Ej: Campaña de Bienvenida 2024"
                />
                {errors.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errors.nombre.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                <textarea
                  {...register("descripcion")}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] resize-vertical transition-all"
                  placeholder="Describe el propósito y contenido de esta campaña..."
                />
              </div>
            </div>

            {/* Plantilla */}
            <div className="border-t border-[#01D69D]/30 pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Plantilla *</label>
              <select
                {...register("plantilla_id")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] transition-all"
              >
                <option value="">Seleccionar plantilla</option>
                {plantillas.map((plantilla) => (
                  <option key={plantilla.id} value={plantilla.id}>
                    {plantilla.nombre} {plantilla.asunto && `– ${plantilla.asunto}`}
                  </option>
                ))}
              </select>
              {errors.plantilla_id && (
                <p className="text-xs text-red-600 mt-1">{errors.plantilla_id.message}</p>
              )}

              {plantillaSeleccionada && (
                <div className="mt-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>
                      HTML: {plantillaSeleccionada.contenido_html.length.toLocaleString()} caracteres
                    </span>
                  </div>
                  {plantillaSeleccionada.variables_personalizadas &&
                    Object.keys(plantillaSeleccionada.variables_personalizadas).length > 0 && (
                      <div className="mt-1">
                        Variables: {Object.keys(plantillaSeleccionada.variables_personalizadas).length}
                      </div>
                    )}
                </div>
              )}
            </div>

            {/* Fuente de Contactos */}
            <div className="border-t border-[#01D69D]/30 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Fuente de Contactos</h3>
              <div className="space-y-4">
                <div className="flex gap-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="lista"
                      {...register("tipo_fuente")}
                      className="text-[#01D69D] focus:ring-[#01D69D]"
                    />
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Users className="w-4 h-4" /> Lista
                    </span>
                  </label>
                  {/* Segmento deshabilitado por ahora, igual que en el original */}
                </div>

                {tipoFuente === "lista" ? (
                  <>
                    <select
                      {...register("lista_contactos_id")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                    >
                      <option value="">Seleccionar lista</option>
                      {listas.map((lista) => (
                        <option key={lista.id} value={lista.id}>
                          {lista.nombre} ({lista.contactos_count || lista.total_contactos || 0} contactos)
                        </option>
                      ))}
                    </select>
                    {errors.lista_contactos_id && (
                      <p className="text-xs text-red-600 mt-1">{errors.lista_contactos_id.message}</p>
                    )}
                  </>
                ) : (
                  <>
                    <select
                      {...register("segmento_id")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                    >
                      <option value="">Seleccionar segmento</option>
                      {segmentos.map((segmento) => (
                        <option key={segmento.id} value={segmento.id}>
                          {segmento.nombre} ({segmento.total_contactos || 0} contactos)
                        </option>
                      ))}
                    </select>
                    {errors.segmento_id && (
                      <p className="text-xs text-red-600 mt-1">{errors.segmento_id.message}</p>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Programación */}
            <div className="border-t border-[#01D69D]/30 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Programación</h3>
              <label className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  {...register("enviar_inmediato")}
                  className="text-[#01D69D] focus:ring-[#01D69D] rounded"
                />
                <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Clock className="w-4 h-4" /> Enviar inmediatamente
                </span>
              </label>

              {!enviarInmediato && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha de Inicio *
                    </label>
                    <input
                      type="datetime-local"
                      {...register("fecha_programada_inicio")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                    />
                    {errors.fecha_programada_inicio && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.fecha_programada_inicio.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha de Fin (opcional)
                    </label>
                    <input
                      type="datetime-local"
                      {...register("fecha_programada_fin")}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                    />
                    {errors.fecha_programada_fin && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.fecha_programada_fin.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Resumen */}
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="text-sm font-semibold text-blue-800 mb-2">Resumen</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Contactos:</span>
                  <span className="font-medium">{obtenerFuenteContactos()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Programación:</span>
                  <span className="font-medium">
                    {enviarInmediato
                      ? "Inmediato"
                      : fechaInicio
                        ? new Date(fechaInicio).toLocaleString()
                        : "No definida"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Plantilla:</span>
                  <span className="font-medium">{plantillaSeleccionada?.nombre || "Ninguna"}</span>
                </div>
              </div>
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isEditing ? (
                  "Actualizar"
                ) : (
                  "Crear"
                )}{" "}
                Campaña
              </button>
            </div>
          </form>
        </div>

        {mostrarPreview && plantillaSeleccionada && (
          <div className="hidden lg:block lg:w-1/2 border-l border-gray-200 overflow-y-auto bg-gray-50">
            <PreviewCampania plantillaSeleccionada={plantillaSeleccionada} />
          </div>
        )}
      </div>
    </div>
  );
};

export default FormModalCampania;