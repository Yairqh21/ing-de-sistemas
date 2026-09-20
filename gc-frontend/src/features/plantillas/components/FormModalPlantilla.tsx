import React, { useMemo, useRef, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import DOMPurify from "dompurify";
import { X, Save, Code, Eye, Type, Settings, Plus, Trash2, Wand2, Loader2 } from "lucide-react";
import type { Plantilla, PlantillaFormData } from "../../../interfaces";
import { objectToVariablesArray, plantillaFormSchema, variablesArrayToObject, type PlantillaFormValues, type VariablePersonalizada } from "../schemas/Plantilla.schema";
import { campaniasService } from "../../../services/campaniasService";
import { toast } from "sonner";


interface FormModalPlantillaProps {
  initialData?: Plantilla;
  onSubmit: (data: PlantillaFormData) => void | Promise<void>;
  onCancel: () => void;
}

// Variables de ejemplo fijas: solo se pueden insertar, no se editan ni se borran
const VARIABLES_EJEMPLO: Record<string, string> = {
  nombre_usuario: "Juan Pérez",
  email_usuario: "juan@ejemplo.com",
  empresa_nombre: "Mi Empresa",
  fecha_actual: new Date().toLocaleDateString(),
  enlace_accion: "#",
  telefono_contacto: "+1234567890",
  unsubscribe_url: "https://foxmail.sist.es/unsubscribe/demo-token",
};

const PLANTILLA_BASE_HTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{asunto}}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #FF6B1A; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #FF6B1A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>¡Hola {{nombre_usuario}}!</h1>
    </div>
    <div class="content">
        <p>Este es un ejemplo de plantilla de email.</p>
        <p>Puedes personalizar este contenido usando variables como {{nombre_usuario}}.</p>
        <p style="text-align: center; margin: 30px 0;">
            <a href="{{enlace_accion}}" class="button">Realizar Acción</a>
        </p>
    </div>
    <div class="footer">
        <p>Saludos,<br>El equipo de {{empresa_nombre}}</p>
        <p><small>Si tienes preguntas, contáctanos al {{telefono_contacto}}</small></p>
    </div>
</body>
</html>`;

const buildDefaultValues = (initialData?: Plantilla): PlantillaFormValues => ({
  nombre: initialData?.nombre || "",
  asunto: initialData?.asunto || "",
  contenido_html: initialData?.contenido_html || (!initialData ? PLANTILLA_BASE_HTML : ""),
  contenido_texto: initialData?.contenido_texto || "",
  variables_personalizadas: objectToVariablesArray(initialData?.variables_personalizadas),
  configuracion: {
    responsive: initialData?.configuracion?.responsive ?? true,
    preheader: initialData?.configuracion?.preheader || "",
    footer: initialData?.configuracion?.footer || "",
    // PHP encodes empty arrays as [] in JSON, but Zod expects a plain object {}.
    // We normalize: if the value is an array (or falsy), default to {}.
    styles: Array.isArray(initialData?.configuracion?.styles) || !initialData?.configuracion?.styles
      ? {}
      : initialData.configuracion.styles,
  },
  estado: (initialData?.estado as "activa" | "inactiva") || "activa",
});

const FormModalPlantilla: React.FC<FormModalPlantillaProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState<"editor" | "preview" | "config">("editor");
  const [newVariable, setNewVariable] = useState({ key: "", value: "" });
  const [newVariableError, setNewVariableError] = useState<string | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [segmentTarget, setSegmentTarget] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<PlantillaFormValues>({
    //@ts-ignore
    resolver: zodResolver(plantillaFormSchema),
    defaultValues: buildDefaultValues(initialData),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variables_personalizadas",
  });

  // Combinamos el ref de RHF con nuestro ref local para poder leer selectionStart/End del textarea
  const { ref: registerHtmlRef, ...htmlEditorField } = register("contenido_html");

  const contenidoHtml = watch("contenido_html");
  const variablesArray = watch("variables_personalizadas");

  // Solo se recalcula cuando cambia el HTML o las variables, no en cada render del modal
  const previewHtml = useMemo(() => {
    const variables: Record<string, string> = {
      ...VARIABLES_EJEMPLO,
      ...variablesArrayToObject(variablesArray as VariablePersonalizada[]),
    };

    let html = contenidoHtml || "";
    Object.entries(variables).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, "g"), value);
    });

    // Sanitizado: el HTML lo escribe el usuario a mano, no confiamos en él a ciegas
    return DOMPurify.sanitize(html, { WHOLE_DOCUMENT: true, ADD_TAGS: ["style"] });
  }, [contenidoHtml, variablesArray]);

  const isEditing = !!initialData?.id;

  const handleOptimizeWithIA = async () => {
    if (!segmentTarget.trim()) {
      toast.error("Por favor, ingresa el segmento objetivo para la IA");
      return;
    }
    const currentSubject = getValues("asunto") || "";
    const currentHtml = getValues("contenido_html") || "";

    if (!currentSubject || !currentHtml) {
      toast.error("El asunto y el HTML no pueden estar vacíos");
      return;
    }

    setIsOptimizing(true);
    toast.info("La IA está optimizando tu plantilla...", { duration: 3000 });

    try {
      const response = await campaniasService.optimizarTexto(segmentTarget, currentSubject, currentHtml);
      if (response.success && response.data) {
        setValue("asunto", response.data.optimized_subject, { shouldDirty: true, shouldValidate: true });
        setValue("contenido_html", response.data.optimized_html, { shouldDirty: true, shouldValidate: true });
        toast.success("¡Plantilla optimizada con éxito!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error al optimizar el texto con IA. Revisa si el servidor de Python está activo.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleAddVariable = () => {
    const key = newVariable.key.trim();
    const value = newVariable.value.trim();

    if (!key || !value) {
      setNewVariableError("Completa nombre y valor de la variable");
      return;
    }
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
      setNewVariableError("El nombre solo puede tener letras, números y guión bajo");
      return;
    }
    const yaExiste =
      key in VARIABLES_EJEMPLO ||
      (getValues("variables_personalizadas") || []).some((v) => v.key === key);
    if (yaExiste) {
      setNewVariableError("Ya existe una variable con ese nombre");
      return;
    }

    append({ key, value });
    setNewVariable({ key: "", value: "" });
    setNewVariableError(null);
  };

  const insertVariable = (variable: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const current = getValues("contenido_html") || "";
    const variableText = `{{${variable}}}`;
    const newValue = current.substring(0, start) + variableText + current.substring(end);

    setValue("contenido_html", newValue, { shouldDirty: true, shouldValidate: true });

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + variableText.length, start + variableText.length);
    });
  };

  const useTemplateBase = () => {
    setValue("contenido_html", PLANTILLA_BASE_HTML, { shouldDirty: true, shouldValidate: true });
  };

  const onValidSubmit = async (values: PlantillaFormValues) => {
    const payload = {
      ...values,
      variables_personalizadas: variablesArrayToObject(
        values.variables_personalizadas as VariablePersonalizada[]
      ),
    } as unknown as PlantillaFormData;

    await onSubmit(payload);
  };

  const onInvalidSubmit = (errors: any) => {
    console.log("Validation Errors:", errors);
    toast.error("Hay errores en el formulario. Revisa todas las pestañas.");
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onCancel();
  };

  const todasLasVariables = [
    ...Object.keys(VARIABLES_EJEMPLO).map((key) => ({ key, esFija: true, index: -1 })),
    ...fields.map((f, index) => ({ key: f.key, esFija: false, index })),
  ];

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-surface border-b border-border p-6 rounded-t-2xl z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Type className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-text">
                  {isEditing ? "Editar Plantilla" : "Nueva Plantilla"}
                </h2>
                <p className="text-sm text-text-secondary">
                  {isEditing
                    ? "Modifica la plantilla de email"
                    : "Crea una nueva plantilla para tus campañas"}
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              type="button"
              className="p-2 text-text-secondary hover:bg-border-light rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border mt-4">
            <button
              type="button"
              onClick={() => setActiveTab("editor")}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${activeTab === "editor"
                ? "text-primary border-b-2 border-primary"
                : "text-text-secondary hover:text-text"
                }`}
            >
              <Code className="w-4 h-4" />
              Editor HTML
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("preview")}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${activeTab === "preview"
                ? "text-primary border-b-2 border-primary"
                : "text-text-secondary hover:text-text"
                }`}
            >
              <Eye className="w-4 h-4" />
              Vista Previa
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("config")}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${activeTab === "config"
                ? "text-primary border-b-2 border-primary"
                : "text-text-secondary hover:text-text"
                }`}
            >
              <Settings className="w-4 h-4" />
              Configuración
            </button>
          </div>
        </div>
        {/* @ts-ignore */}
        <form onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)} className="p-6">
          {/* Formulario básico (siempre visible) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Nombre de la Plantilla *
              </label>
              <input
                type="text"
                {...register("nombre")}
                className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                placeholder="Ej: Plantilla de Bienvenida"
              />
              {errors.nombre && (
                <p className="text-xs text-danger mt-1">{errors.nombre.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Asunto del Email *
              </label>
              <input
                type="text"
                {...register("asunto")}
                className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                placeholder="Ej: ¡Bienvenido a nuestra plataforma!"
              />
              {errors.asunto && (
                <p className="text-xs text-danger mt-1">{errors.asunto.message}</p>
              )}
            </div>
          </div>

          {/* Editor */}
          {activeTab === "editor" && (
            <div className="space-y-6">
              {/* IA Optimization Section */}
              <div className="bg-gradient-to-r from-emerald-50 to-[#01D69D]/10 border border-[#01D69D]/30 rounded-xl p-4 shadow-sm">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-sm font-semibold text-emerald-800 mb-1 flex items-center gap-1">
                      <Wand2 className="w-4 h-4" /> Optimizar con Inteligencia Artificial
                    </label>
                    <p className="text-xs text-emerald-600 mb-2">
                      Describe a quién va dirigido (ej: "Clientes esporádicos que compran poco") y la IA reescribirá el texto sin romper tu diseño.
                    </p>
                    <input
                      type="text"
                      value={segmentTarget}
                      onChange={(e) => setSegmentTarget(e.target.value)}
                      placeholder="Segmento objetivo..."
                      className="w-full px-3 py-2 border border-[#01D69D]/50 bg-white text-gray-800 rounded-lg outline-none focus:border-[#01D69D] focus:ring-2 focus:ring-[#01D69D]/30 transition-all text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleOptimizeWithIA}
                    disabled={isOptimizing}
                    className="w-full md:w-auto px-4 py-2.5 bg-[#01D69D] text-white rounded-lg hover:bg-emerald-500 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition-all font-medium flex items-center justify-center gap-2 text-sm whitespace-nowrap"
                  >
                    {isOptimizing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    {isOptimizing ? "Optimizando..." : "Optimizar Plantilla"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Contenido HTML *
                </label>
                <div className="border border-input-border rounded-lg overflow-hidden">
                  <div className="bg-border-light px-4 py-2 border-b border-border flex justify-between items-center">
                    <span className="text-sm text-text-secondary">Editor HTML</span>
                    <button
                      type="button"
                      onClick={useTemplateBase}
                      className="text-xs text-primary hover:text-primary-hover transition-colors"
                    >
                      Usar plantilla base
                    </button>
                  </div>
                  <textarea
                    id="html-editor"
                    {...htmlEditorField}
                    ref={(el) => {
                      registerHtmlRef(el);
                      textareaRef.current = el;
                    }}
                    rows={15}
                    className="w-full px-4 py-3 font-mono text-sm text-text bg-input-bg focus:outline-none resize-y"
                    placeholder="Ingresa el código HTML de tu plantilla..."
                  />
                </div>
                {errors.contenido_html && (
                  <p className="text-xs text-danger mt-1">{errors.contenido_html.message}</p>
                )}
              </div>

              {/* Variables personalizadas */}
              <div className="border border-border rounded-lg p-4">
                <h3 className="text-sm font-medium text-text-secondary mb-3">
                  Variables Personalizadas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                  <div>
                    <label className="block text-xs text-text-muted mb-1">
                      Nombre de la variable
                    </label>
                    <input
                      type="text"
                      value={newVariable.key}
                      onChange={(e) => {
                        setNewVariable((prev) => ({ ...prev, key: e.target.value }));
                        setNewVariableError(null);
                      }}
                      className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg text-sm outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                      placeholder="ej: nombre_producto"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-muted mb-1">
                      Valor por defecto
                    </label>
                    <input
                      type="text"
                      value={newVariable.value}
                      onChange={(e) => {
                        setNewVariable((prev) => ({ ...prev, value: e.target.value }));
                        setNewVariableError(null);
                      }}
                      className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg text-sm outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                      placeholder="ej: Mi Producto"
                    />
                  </div>
                </div>
                {newVariableError && (
                  <p className="text-xs text-danger mb-2">{newVariableError}</p>
                )}
                <button
                  type="button"
                  onClick={handleAddVariable}
                  className="inline-flex items-center gap-1 px-4 py-2 bg-border-light text-text-secondary rounded-lg hover:bg-border hover:text-text transition-colors text-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar Variable
                </button>
                {errors.variables_personalizadas?.message && (
                  <p className="text-xs text-danger mt-2">
                    {errors.variables_personalizadas.message}
                  </p>
                )}

                {/* Lista de variables */}
                <div className="mt-4">
                  <p className="text-sm text-text-secondary mb-2">Variables disponibles:</p>
                  <div className="flex flex-wrap gap-2">
                    {todasLasVariables.map(({ key, esFija, index }) => (
                      <div
                        key={key}
                        className="flex items-center gap-2 bg-border-light px-3 py-1 rounded-lg text-sm"
                      >
                        <span className="text-text">{key}</span>
                        {!esFija && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-danger hover:text-red-700 transition-colors"
                            title="Eliminar variable"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => insertVariable(key)}
                          className="text-primary hover:text-primary-hover transition-colors text-xs"
                        >
                          Insertar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preview */}
          {activeTab === "preview" && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Vista Previa
              </label>
              <div className="border border-input-border rounded-lg overflow-hidden">
                <div className="bg-border-light px-4 py-2 border-b border-border">
                  <span className="text-sm text-text-secondary">Previsualización</span>
                </div>
                <div className="p-4 bg-surface">
                  <div
                    className="email-preview border border-border rounded-lg overflow-auto max-h-[400px]"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Configuración */}
          {activeTab === "config" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Estado
                  </label>
                  <select
                    {...register("estado")}
                    className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                  >
                    <option value="activa">Activa</option>
                    <option value="inactiva">Inactiva</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <div className="flex items-center h-6">
                    <input
                      type="checkbox"
                      {...register("configuracion.responsive")}
                      className="w-4 h-4 text-primary rounded focus:ring-primary-light"
                    />
                  </div>
                  <label className="ml-3 text-sm text-text-secondary">Diseño Responsive</label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Preheader (texto previo)
                </label>
                <input
                  type="text"
                  {...register("configuracion.preheader")}
                  className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                  placeholder="Texto que aparece antes del email en algunos clientes"
                />
                {errors.configuracion?.preheader && (
                  <p className="text-xs text-danger mt-1">
                    {errors.configuracion.preheader.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Pie de página
                </label>
                <textarea
                  {...register("configuracion.footer")}
                  rows={3}
                  className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200 resize-y"
                  placeholder="Texto del pie de página que se agregará a todos los emails"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Contenido en Texto Plano
                </label>
                <textarea
                  {...register("contenido_texto")}
                  rows={5}
                  className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200 resize-y"
                  placeholder="Versión en texto plano para clientes de email que no soportan HTML"
                />
                <p className="text-xs text-text-muted mt-1">
                  Esta versión se enviará a los clientes de email que no soportan HTML
                </p>
              </div>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-6 border-t border-border mt-6 flex-col">
            {Object.keys(errors).length > 0 && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-2 w-full break-words">
                <strong>Errores de validación:</strong>
                <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(errors, null, 2)}</pre>
              </div>
            )}
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 border border-border text-text-secondary rounded-lg hover:bg-border-light hover:text-text transition-all duration-200 disabled:opacity-50 font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {isEditing ? "Actualizar Plantilla" : "Crear Plantilla"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormModalPlantilla;