import type { Campania } from "@/interfaces";
import { Edit, Mail, Trash2, Users } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";
import { getEstadoColor, getEstadoIcon } from "../utils/getEstadoIcon";
import { campaniasService } from "@/services/campaniasService";
import { notify } from "@/utils/notify";
import { getAccionesDisponibles } from "../hooks/getAccioneDisponibles";
import { TableSkeleton } from "./ui/TableSkeleton";

interface TablaCampaniasProps {
  loading: boolean;
  campanias: Campania[];
  onCambiarEstado: (id: number, accion: string) => void;
  onEliminar?: (id: number) => void;
}

const TablaCampanias: React.FC<TablaCampaniasProps> = ({
  loading,
  campanias,
  onCambiarEstado,
  onEliminar,
}) => {
  const handleEliminarCampania = (id: number) => {
    onEliminar?.(id);
  };

  // const enviarTest = async (campania: Campania) => {
  //   try {
  //     await campaniasService.enviarTest(campania.id);
  //     notify('success', 'Correo de prueba enviado correctamente');
  //   } catch (error) {
  //     console.error('Error enviando test:', error);
  //     notify('error', 'Error al enviar el correo de prueba');
  //   }
  // };

  // Función para capitalizar estados (ej: en_proceso → En Proceso)
  const formatearEstado = (estado: string) => {
    return estado
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  if (loading) {
    return <TableSkeleton />;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Campaña
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Programación
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Progreso
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Fuente
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>

        <tbody className="bg-white divide-y divide-gray-200">
          {campanias.map((campania) => {
            const acciones = getAccionesDisponibles(campania);
            const progreso =
              campania.total_emails > 0
                ? (campania.emails_enviados / campania.total_emails) * 100
                : 0;

            return (
              <tr key={campania.id} className="hover:bg-gray-50 transition-colors duration-150">
                {/* Nombre y descripción */}
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      <Mail className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{campania.nombre}</div>
                      <div className="text-xs text-gray-500 line-clamp-1 max-w-xs">
                        {campania.descripcion || "Sin descripción"}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Estado - ahora capitalizado */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getEstadoColor(
                      campania.estado,
                    )}`}
                  >
                    {getEstadoIcon(campania.estado)}
                    {formatearEstado(campania.estado)}
                  </span>
                </td>

                {/* Programación */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {new Date(campania.fecha_programada_inicio).toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(campania.fecha_programada_inicio).toLocaleTimeString("es-ES", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </td>

                {/* Progreso */}
                <td className="px-6 py-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Progreso</span>
                      <span className="font-medium text-gray-900">{progreso.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-[#01D69D] h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progreso}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-500">
                      {campania.emails_enviados.toLocaleString()} de{" "}
                      {campania.total_emails.toLocaleString()} emails
                    </div>
                  </div>
                </td>

                {/* Fuente */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-gray-900">
                    <Users className="w-4 h-4 text-gray-400 mr-2" />
                    {campania.lista_contactos_id ? "Lista" : "Segmento"}
                  </div>
                </td>

                {/* Acciones - con hover y cursor pointer */}
                <td className="px-6 py-4">
                  <div className="flex flex-col space-y-2">
                    {/* Ver Detalle */}
                    <Link
                      to={`/admin/campanias-detalle/${campania.id}`}
                      className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#01D69D] hover:font-medium transition-all cursor-pointer group"
                    >
                      <Edit className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      Ver Detalle
                    </Link>

                    {/* Acciones dinámicas */}
                    {acciones.map((accion) => {
                      const IconComponent = accion.icon;
                      return (
                        <button
                          key={accion.accion}
                          onClick={() => onCambiarEstado(campania.id, accion.accion)}
                          className={`inline-flex items-center gap-1.5 text-xs ${accion.color} hover:font-medium transition-all cursor-pointer group text-left`}
                        >
                          <IconComponent className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          {accion.label}
                        </button>
                      );
                    })}

                    {/* Enviar Test */}
                    {/* <button
                      onClick={() => enviarTest(campania)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#38BDF8] hover:text-[#0ea5e9] hover:font-medium transition-all cursor-pointer group text-left"
                    >
                      <Mail className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      Enviar Test
                    </button> */}

                    {/* Eliminar */}
                    {/* <button
                      onClick={() => handleEliminarCampania(campania.id)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#FB7185] hover:text-[#f43f5e] hover:font-medium transition-all cursor-pointer group text-left"
                    >
                      <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      Eliminar
                    </button> */}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Estado vacío */}
      {campanias.length === 0 && !loading && (
        <div className="text-center py-16">
          <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay campañas creadas</h3>
          <p className="text-gray-500 max-w-sm mx-auto">
            Comienza creando tu primera campaña de email marketing
          </p>
        </div>
      )}
    </div>
  );
};

export default TablaCampanias;
