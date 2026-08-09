import type { Contacto } from "@/interfaces";
import { CheckCircle2, Pencil, Trash2, Users } from "lucide-react";
import { getIniciales } from "../utils/stringUtils";

interface CardContactosProps {
    contactos: Contacto[];
    editarContacto: (contacto: Contacto) => void;
    eliminarContacto: (id: number) => void;
}

const CardContactos: React.FC<CardContactosProps> = ({
    contactos,
    editarContacto,
    eliminarContacto
}) => {
    if (contactos.length === 0) {
        return (
            <div className="py-8 px-4 text-center text-gray-500">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <Users className="w-8 h-8 text-gray-300" />
                </div>
                <div className="text-lg font-medium">No se encontraron contactos</div>
                <div className="text-sm mt-2">Intenta ajustar los filtros o agregar nuevos contactos</div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {contactos.map((c) => (
                <div
                    key={c.id}
                    className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                >
                    {/* Encabezado con avatar y nombre */}
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-[#01D69D] w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-base">
                            {getIniciales(c.nombre, c.apellido)}
                        </div>
                        <div>
                            <div className="font-semibold text-gray-900 text-lg">
                                {c.nombre} {c.apellido}
                            </div>
                            <div className="text-xs text-gray-500">ID: {c.id}</div>
                        </div>
                    </div>

                    {/* Información en formato etiqueta:valor */}
                    <div className="space-y-3 mb-4">
                        {/* Correo */}
                        <div className="flex items-start justify-between">
                            <span className="text-sm font-medium text-gray-600">Correo:</span>
                            <span className="text-sm text-gray-900 text-right max-w-[70%] break-words">{c.correo}</span>
                        </div>

                        {/* Teléfono */}
                        <div className="flex items-start justify-between">
                            <span className="text-sm font-medium text-gray-600">Teléfono:</span>
                            <span className="text-sm text-gray-900">{c.telefono || 'Sin teléfono'}</span>
                        </div>

                        {/* Ubicación */}
                        {c.pais && c.ciudad && (
                            <div className="flex items-start justify-between">
                                <span className="text-sm font-medium text-gray-600">Ubicación:</span>
                                <span className="text-sm text-gray-900 text-right">{c.pais}, {c.ciudad}</span>
                            </div>
                        )}
                        {/* Estado */}
                        <div className="flex items-start justify-between">
                            <span className="text-sm font-medium text-gray-600">Estado:</span>
                            <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${c.estado === "activo"
                                    ? "bg-green-100 text-green-800"
                                    : c.estado === "inactivo"
                                        ? "bg-orange-100 text-orange-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                            >
                                {c.estado === "activo" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                {c.estado}
                            </span>
                        </div>
                    </div>

                    {/* Acciones */}
                    <div className="flex flex-col xs:flex-row justify-between items-start xs:items-center gap-3 pt-4 border-t border-gray-100">
                        {/* Acciones */}
                        <div className="flex gap-2 w-full xs:w-auto">
                            <button
                                onClick={() => editarContacto(c)}
                                className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded-lg
                    hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 min-w-[80px]"
                                title="Editar contacto"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Editar</span>
                            </button>

                            <button
                                onClick={() => eliminarContacto(c.id)}
                                className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-gray-700 bg-gray-100 rounded-lg
                    hover:bg-red-50 hover:text-red-600 transition-all duration-200 min-w-[80px]"
                                title="Eliminar contacto"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Eliminar</span>
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default CardContactos;