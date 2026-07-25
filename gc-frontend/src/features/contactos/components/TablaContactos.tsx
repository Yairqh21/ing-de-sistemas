import type { Contacto } from "@/interfaces";
import { CheckCircle2, Eye, Pencil, Trash2, Users, XCircle } from "lucide-react";
import { getIniciales } from "../utils/stringUtils";
import { useState } from "react";

interface TablaContactosProps {
  // loading: boolean;
  contactos: Contacto[];
  editarContacto: (contacto: Contacto) => void;
  eliminarContacto: (id: number) => void;
}

const TablaContactos: React.FC<TablaContactosProps> = ({
  //loading,
  contactos,
  editarContacto,
  eliminarContacto,
}) => {
  const [contactoDetalle, setContactoDetalle] = useState<Contacto | null>(null);

  return (
    <>
      {/* TABLA */}
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Contacto
            </th>
            <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Información
            </th>
            <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Ubicación
            </th>
            <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Estado
            </th>
            <th className="py-4 px-6 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200">
          {/* {loading ? (
                        <tr>
                            <td colSpan={5} className="py-8 px-6 text-center">
                                <div className="flex justify-center items-center gap-2 text-gray-500">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#01D69D]"></div>
                                    Cargando contactos...
                                </div>
                            </td>
                        </tr>
                    ) : contactos.length === 0 ? ( */}
          {contactos.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 px-6 text-center text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <div>No se encontraron contactos</div>
                <div className="text-sm mt-1">
                  Intenta ajustar los filtros o agregar nuevos contactos
                </div>
              </td>
            </tr>
          ) : (
            contactos.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                {/* CONTACTO */}
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#01D69D] w-10 h-10 rounded-xl flex items-center justify-center text-white font-medium text-sm">
                      {getIniciales(c.nombre, c.apellido)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">
                        {c.nombre} {c.apellido}
                      </div>
                      <div className="text-xs text-gray-500">ID: {c.id}</div>
                    </div>
                  </div>
                </td>

                {/* INFO */}
                <td className="py-4 px-6">
                  <div className="text-sm">
                    <div className="text-gray-900 font-medium">{c.correo}</div>
                    <div className="text-gray-500 mt-1">{c.telefono || "Sin teléfono"}</div>
                  </div>
                </td>

                {/* UBICACIÓN */}
                <td className="py-4 px-6">
                  <div className="text-sm text-gray-900">
                    {c.pais && c.ciudad ? `${c.pais}, ${c.ciudad}` : "No especificada"}
                  </div>
                </td>

                {/* ESTADO */}
                <td className="py-4 px-6">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      c.estado === "activo"
                        ? "bg-green-100 text-green-800"
                        : c.estado === "inactivo"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {c.estado === "activo" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                    {c.estado}
                  </span>
                </td>

                {/* ACCIONES */}
                <td className="py-4 px-6">
                  <div className="flex gap-1">
                    <button
                      onClick={() => editarContacto(c)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                                                    hover:bg-blue-100 hover:blue-red-600 transition-all duration-200"
                      title="Editar contacto"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* {c.estado === "inactivo" && (
                      <button
                        onClick={() => setContactoDetalle(c)}
                        className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-orange-100 hover:text-orange-600 transition-all duration-200"
                        title="Ver detalle de baja"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )} */}

                    <button
                      onClick={() => setContactoDetalle(c)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-orange-100 hover:text-orange-600 transition-all duration-200"
                      title="Ver detalle"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => eliminarContacto(c.id)}
                      className="inline-flex items-center p-2 text-gray-600 bg-gray-100 rounded-lg
                                                    hover:bg-red-100 hover:text-red-600 transition-all duration-200"
                      title="Eliminar contacto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* {contactoDetalle && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Eye className="w-4 h-4 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Detalle de baja</h3>
              </div>
              <button
                onClick={() => setContactoDetalle(null)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <div className="font-semibold text-gray-900">
                {contactoDetalle.nombre} {contactoDetalle.apellido}
              </div>
              <div className="text-sm text-gray-500">{contactoDetalle.correo}</div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                  Fecha de baja
                </div>
                <div className="text-sm text-gray-900">
                  {contactoDetalle.fecha_baja
                    ? new Date(contactoDetalle.fecha_baja).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "No registrada"}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                  Motivo de baja
                </div>
                <div className="text-sm text-gray-900 bg-orange-50 border border-orange-100 rounded-lg p-3">
                  {contactoDetalle.motivo_baja || "Sin motivo especificado"}
                </div>
              </div>
            </div>

            <button
              onClick={() => setContactoDetalle(null)}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )} */}

      {contactoDetalle && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    contactoDetalle.estado === "inactivo" ? "bg-orange-100" : "bg-[#01D69D]/10"
                  }`}
                >
                  <Eye
                    className={`w-4 h-4 ${
                      contactoDetalle.estado === "inactivo" ? "text-orange-600" : "text-[#01D69D]"
                    }`}
                  />
                </div>
                <h3 className="font-semibold text-gray-900">
                  {contactoDetalle.estado === "inactivo"
                    ? "Detalle de baja"
                    : "Detalle del contacto"}
                </h3>
              </div>
              <button
                onClick={() => setContactoDetalle(null)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Info básica — siempre visible */}
            {/* <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <div className="font-semibold text-gray-900">
                {contactoDetalle.nombre} {contactoDetalle.apellido}
              </div>
              <div className="text-sm text-gray-500">{contactoDetalle.correo}</div>
              <div className="text-sm text-gray-500">
                {contactoDetalle.telefono || "Sin teléfono"}
              </div>
              {contactoDetalle.pais && (
                <div className="text-sm text-gray-500">
                  {contactoDetalle.pais}
                  {contactoDetalle.ciudad ? `, ${contactoDetalle.ciudad}` : ""}
                </div>
              )}
            </div> */}

            {/* Info básica — siempre visible */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-gray-400 uppercase w-20">
                  Nombre
                </span>
                <span className="text-sm text-gray-900">
                  {contactoDetalle.nombre} {contactoDetalle.apellido}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-gray-400 uppercase w-20">
                  Correo
                </span>
                <span className="text-sm text-gray-900">{contactoDetalle.correo}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-gray-400 uppercase w-20">
                  Teléfono
                </span>
                <span className="text-sm text-gray-900">
                  {contactoDetalle.telefono || "Sin teléfono"}
                </span>
              </div>
              {contactoDetalle.pais && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase w-20">
                    País
                  </span>
                  <span className="text-sm text-gray-900">{contactoDetalle.pais}</span>
                </div>
              )}
              {contactoDetalle.ciudad && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase w-20">
                    Ciudad
                  </span>
                  <span className="text-sm text-gray-900">{contactoDetalle.ciudad}</span>
                </div>
              )}
            </div>

            {/* Si está inactivo → mostrar detalle de baja */}
            {contactoDetalle.estado === "inactivo" && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                    Fecha de baja
                  </div>
                  <div className="text-sm text-gray-900">
                    {contactoDetalle.fecha_baja
                      ? new Date(contactoDetalle.fecha_baja).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "No registrada"}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                    Motivo de baja
                  </div>
                  <div className="text-sm text-gray-900 bg-orange-50 border border-orange-100 rounded-lg p-3">
                    {contactoDetalle.motivo_baja || "Sin motivo especificado"}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setContactoDetalle(null)}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default TablaContactos;
