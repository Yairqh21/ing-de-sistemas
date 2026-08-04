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
            <div className="py-8 px-4 text-center text-text-secondary">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-border-light flex items-center justify-center">
                    <Users className="w-8 h-8 text-text-muted" />
                </div>
                <div className="text-lg font-medium text-text">
                    No se encontraron contactos
                </div>
                <div className="text-sm mt-2 text-text-secondary">
                    Intenta ajustar los filtros o agregar nuevos contactos
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {contactos.map((c) => (
                <div
                    key={c.id}
                    className="bg-surface rounded-xl p-4 shadow-sm border border-border hover:shadow-md transition-shadow"
                >
                    {/* Encabezado con avatar y nombre */}
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-base bg-primary">
                            {getIniciales(c.nombre, c.apellido)}
                        </div>
                        <div>
                            <div className="font-semibold text-text text-lg">
                                {c.nombre} {c.apellido}
                            </div>
                            <div className="text-xs text-text-secondary">ID: {c.id}</div>
                        </div>
                    </div>

                    {/* Información en formato etiqueta:valor */}
                    <div className="space-y-3 mb-4">
                        {/* Correo */}
                        <div className="flex items-start justify-between">
                            <span className="text-sm font-medium text-text-secondary">Correo:</span>
                            <span className="text-sm text-text text-right max-w-[70%] break-words">
                                {c.correo}
                            </span>
                        </div>

                        {/* Teléfono */}
                        <div className="flex items-start justify-between">
                            <span className="text-sm font-medium text-text-secondary">Teléfono:</span>
                            <span className="text-sm text-text">
                                {c.telefono || 'Sin teléfono'}
                            </span>
                        </div>

                        {/* Ubicación */}
                        {c.pais && c.ciudad && (
                            <div className="flex items-start justify-between">
                                <span className="text-sm font-medium text-text-secondary">Ubicación:</span>
                                <span className="text-sm text-text text-right">
                                    {c.pais}, {c.ciudad}
                                </span>
                            </div>
                        )}

                        {/* Estado */}
                        <div className="flex items-start justify-between">
                            <span className="text-sm font-medium text-text-secondary">Estado:</span>
                            <span
                                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white"
                                style={{
                                    backgroundColor: c.estado === "activo" 
                                        ? 'var(--color-success)' 
                                        : c.estado === "inactivo" 
                                            ? 'var(--color-warning)' 
                                            : 'var(--color-danger)'
                                }}
                            >
                                {c.estado === "activo" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                {c.estado}
                            </span>
                        </div>
                    </div>

                    {/* Acciones */}
                    <div className="flex flex-col xs:flex-row justify-between items-start xs:items-center gap-3 pt-4 border-t border-border">
                        <div className="flex gap-2 w-full xs:w-auto">
                            <button
                                onClick={() => editarContacto(c)}
                                className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-text-secondary bg-border-light rounded-lg hover:bg-primary-light hover:text-primary transition-all duration-200 min-w-[80px]"
                                title="Editar contacto"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Editar</span>
                            </button>

                            <button
                                onClick={() => eliminarContacto(c.id)}
                                className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1 px-3 py-1.5 text-sm text-text-secondary bg-border-light rounded-lg hover:bg-red-50 hover:text-danger transition-all duration-200 min-w-[80px]"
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