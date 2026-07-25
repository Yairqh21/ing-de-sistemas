import type { Plantilla } from '@/interfaces';
import { Eye } from 'lucide-react'
import React, { useState } from 'react'

interface PreviewCampaniaProps {
    // Plantilla seleccionada
    plantillaSeleccionada?: Plantilla;
    // Estado de carga
    isLoading?: boolean;
}

export const PreviewCampania: React.FC<PreviewCampaniaProps> = ({
    plantillaSeleccionada,
    isLoading = false,
}) => {
    // Modo de visualización - estado local
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile' | 'tablet'>('desktop');
    
    // Determinar el ancho basado en el modo de visualización
    const getWidthClass = () => {
        switch (viewMode) {
            case 'mobile':
                return 'w-full max-w-md mx-auto';
            case 'tablet':
                return 'w-full max-w-lg mx-auto';
            case 'desktop':
            default:
                return 'w-full';
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-6">
                <div className="w-6 h-6 border-2 border-[#01D69D] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="border-l border-gray-200 overflow-y-auto bg-gray-50">
            <div className="sticky top-0 bg-gray-50 border-b border-gray-200 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Eye className="w-5 h-5" />
                            Previsualización del Email
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Así se verá el correo a los destinatarios
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6">
                {/* Selector de modo de visualización */}
                <div className="mb-4 flex gap-2">
                    <span className="text-sm text-gray-600 mr-2">Vista:</span>
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        {['desktop', 'tablet', 'mobile'].map((mode) => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode as 'desktop' | 'mobile' | 'tablet')}
                                className={`px-3 py-1 text-sm rounded-md capitalize ${
                                    viewMode === mode 
                                        ? 'bg-white shadow-sm text-gray-900' 
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Simulador de cliente de email */}
                <div className={`bg-white rounded-lg shadow-lg overflow-hidden ${getWidthClass()}`}>
                    {/* Cabecera del simulador */}
                    <div className="bg-gray-800 px-4 py-2 flex items-center gap-2">
                        <div className="flex gap-1">
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        </div>
                        <div className="flex-1 bg-gray-700 text-gray-300 text-sm px-3 py-1 rounded truncate">
                            {plantillaSeleccionada?.asunto || "Asunto del email"}
                        </div>
                    </div>

                    {/* Cabecera del email */}
                    <div className="border-b border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                                <div>
                                    <div className="font-medium text-gray-900">Tu Empresa</div>
                                    <div className="text-sm text-gray-600">Para: Juan Pérez</div>
                                </div>
                            </div>
                            <div className="text-sm text-gray-500">
                                {new Date().toLocaleDateString()}
                            </div>
                        </div>
                    </div>

                    {/* Contenido del email */}
                    <div className="email-preview p-0">
                        {plantillaSeleccionada?.contenido_html ? (
                            <div
                                dangerouslySetInnerHTML={{ __html: plantillaSeleccionada.contenido_html }}
                                className="max-w-full overflow-auto"
                            />
                        ) : (
                            <div className="p-8 text-center text-gray-500">
                                <Eye className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p>No hay contenido para previsualizar</p>
                                <p className="text-sm mt-1">Completa el formulario para ver la vista previa</p>
                            </div>
                        )}
                    </div>

                    {/* Información de la previsualización */}
                    <div className="border-t border-gray-200 p-4 bg-gray-50">
                        <div className="text-sm text-gray-600">
                            <p className="font-medium mb-2">Notas de la previsualización:</p>
                            <ul className="space-y-1">
                                <li className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    Se están usando datos de ejemplo para las variables
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Los enlaces no son funcionales en esta vista previa
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                    El diseño puede variar en diferentes clientes de email
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Información técnica */}
                {plantillaSeleccionada && (
                    <div className="mt-6 bg-white rounded-lg p-4 border border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">
                            Información de la Plantilla
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-600">Nombre:</p>
                                <p className="font-medium">{plantillaSeleccionada.nombre}</p>
                            </div>
                            <div>
                                <p className="text-gray-600">Versión:</p>
                                <p className="font-medium">v{plantillaSeleccionada.version || 1}</p>
                            </div>
                            <div>
                                <p className="text-gray-600">Estado:</p>
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                    plantillaSeleccionada.estado === 'activa'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {plantillaSeleccionada.estado}
                                </span>
                            </div>
                            <div>
                                <p className="text-gray-600">Variables:</p>
                                <p className="font-medium">
                                    {Object.keys(plantillaSeleccionada.variables_personalizadas || {}).length}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}