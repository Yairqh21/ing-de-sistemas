import React, { useMemo, useState } from "react";
import { X, Smartphone, Monitor, Tablet } from "lucide-react";
import DOMPurify from "dompurify";
import type { Plantilla } from "../../../interfaces";

interface ModalPreviewPlantillaProps {
  plantilla: Plantilla;
  onClose: () => void;
}

const VARIABLES_EJEMPLO: Record<string, string> = {
  nombre_usuario: "Juan Pérez",
  email_usuario: "juan@ejemplo.com",
  empresa_nombre: "Mi Empresa",
  fecha_actual: new Date().toLocaleDateString(),
  enlace_accion: "#",
  telefono_contacto: "+1234567890",
};

const ModalPreviewPlantilla: React.FC<ModalPreviewPlantillaProps> = ({
  plantilla,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<"desktop" | "tablet" | "mobile">("desktop");

  // Solo se recalcula si cambia la plantilla, no en cada cambio de viewMode
  const previewHtml = useMemo(() => {
    const variables: Record<string, string> = {
      ...VARIABLES_EJEMPLO,
      ...plantilla.variables_personalizadas,
    };

    let html = plantilla.contenido_html;
    Object.entries(variables).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, "g"), value);
    });

    return DOMPurify.sanitize(html, { WHOLE_DOCUMENT: true, ADD_TAGS: ["style"] });
  }, [plantilla.contenido_html, plantilla.variables_personalizadas]);

  const containerSizes = {
    desktop: "w-full",
    tablet: "w-[768px] mx-auto",
    mobile: "w-[375px] mx-auto",
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-surface border-b border-border p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-text">
                  Previsualizar: {plantilla.nombre}
                </h2>
                <p className="text-sm text-text-secondary">
                  Vista previa de cómo se verá la plantilla
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-text-secondary hover:bg-border-light rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Controles de vista */}
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setViewMode("desktop")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === "desktop"
                  ? "bg-primary text-white"
                  : "bg-border-light text-text-secondary hover:bg-border hover:text-text"
              }`}
            >
              <Monitor className="w-4 h-4" />
              Desktop
            </button>
            <button
              onClick={() => setViewMode("tablet")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === "tablet"
                  ? "bg-primary text-white"
                  : "bg-border-light text-text-secondary hover:bg-border hover:text-text"
              }`}
            >
              <Tablet className="w-4 h-4" />
              Tablet
            </button>
            <button
              onClick={() => setViewMode("mobile")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === "mobile"
                  ? "bg-primary text-white"
                  : "bg-border-light text-text-secondary hover:bg-border hover:text-text"
              }`}
            >
              <Smartphone className="w-4 h-4" />
              Móvil
            </button>
          </div>
        </div>

        {/* Información de la plantilla */}
        <div className="p-6 border-b border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-text-secondary">Asunto</p>
              <p className="font-medium text-text">{plantilla.asunto || "Sin asunto definido"}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Versión</p>
              <p className="font-medium text-text">v{plantilla.version || 1}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Estado</p>
              <span
                className={`inline-flex px-2 py-1 rounded-full text-xs font-medium text-white ${
                  plantilla.estado === "activa" ? "bg-success" : "bg-danger"
                }`}
              >
                {plantilla.estado}
              </span>
            </div>
          </div>
        </div>

        {/* Previsualización */}
        <div className="p-6">
          <div className="bg-border-light rounded-lg p-6 min-h-[500px] flex items-center justify-center">
            <div
              className={`bg-surface rounded-lg shadow-lg overflow-hidden transition-all duration-300 ${containerSizes[viewMode]}`}
            >
              {/* Simulador de navegador */}
              {viewMode === "desktop" && (
                <div className="bg-gray-800 px-4 py-2 flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="flex-1 bg-gray-700 text-gray-300 text-sm px-3 py-1 rounded">
                    Previsualización de Email
                  </div>
                </div>
              )}

              {/* Contenido del email (sanitizado) */}
              <div
                className="email-preview"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>
          </div>
        </div>

        {/* Variables utilizadas */}
        {Object.keys(plantilla.variables_personalizadas).length > 0 && (
          <div className="p-6 border-t border-border">
            <h3 className="text-sm font-medium text-text-secondary mb-3">
              Variables Personalizadas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(plantilla.variables_personalizadas).map(([key, value]) => (
                <div key={key} className="bg-border-light rounded-lg p-3">
                  <div className="text-xs text-text-muted">{key}</div>
                  <div className="text-sm font-medium text-text">{value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botón cerrar */}
        <div className="p-6 border-t border-border">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 border border-border text-text-secondary rounded-lg hover:bg-border-light hover:text-text transition-all duration-200 font-medium"
          >
            Cerrar Vista Previa
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalPreviewPlantilla;