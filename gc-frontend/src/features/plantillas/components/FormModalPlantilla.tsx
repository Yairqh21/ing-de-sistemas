import React, { useState, useEffect } from 'react';
import { X, Save, Code, Eye, Type, Settings } from 'lucide-react';
import type { Plantilla, PlantillaFormData } from '../../../interfaces';

interface FormModalPlantillaProps {
  initialData?: Plantilla;
  onSubmit: (data: PlantillaFormData) => void;
  onCancel: () => void;
}

const FormModalPlantilla: React.FC<FormModalPlantillaProps> = ({
  initialData,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState<PlantillaFormData>({
    nombre: initialData?.nombre || '',
    asunto: initialData?.asunto || '',
    contenido_html: initialData?.contenido_html || '',
    contenido_texto: initialData?.contenido_texto || '',
    variables_personalizadas: initialData?.variables_personalizadas || {},
    configuracion: initialData?.configuracion || {
      responsive: true,
      preheader: '',
      footer: '',
      styles: {}
    },
    estado: initialData?.estado || 'activa'
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'config'>('editor');
  const [loading, setLoading] = useState(false);
  const [newVariable, setNewVariable] = useState({ key: '', value: '' });

  const variablesEjemplo = {
    'nombre_usuario': 'Juan Pérez',
    'email_usuario': 'juan@ejemplo.com',
    'empresa_nombre': 'Mi Empresa',
    'fecha_actual': new Date().toLocaleDateString(),
    'enlace_accion': '#',
    'telefono_contacto': '+1234567890'
  };

  const plantillaBaseHTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{asunto}}</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #01D69D; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #01D69D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; }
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

  useEffect(() => {
    if (!initialData && !formData.contenido_html) {
      setFormData(prev => ({
        ...prev,
        contenido_html: plantillaBaseHTML
      }));
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.contenido_html.trim()) {
      return;
    }

    setLoading(true);
    try {
      console.log('visualizando datos que se manda en plantillas linea 63', formData)
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleConfigChange = (key: keyof PlantillaFormData['configuracion'], value: any) => {
    setFormData(prev => ({
      ...prev,
      configuracion: {
        ...prev.configuracion,
        [key]: value
      }
    }));
  };

  const addVariable = () => {
    if (newVariable.key.trim() && newVariable.value.trim()) {
      setFormData(prev => ({
        ...prev,
        variables_personalizadas: {
          ...prev.variables_personalizadas,
          [newVariable.key]: newVariable.value
        }
      }));
      setNewVariable({ key: '', value: '' });
    }
  };

  const removeVariable = (key: string) => {
    const newVars = { ...formData.variables_personalizadas };
    delete newVars[key];
    setFormData(prev => ({
      ...prev,
      variables_personalizadas: newVars
    }));
  };

  const insertVariable = (variable: string) => {
    const textarea = document.getElementById('html-editor') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const variableText = `{{${variable}}}`;
      const newValue = formData.contenido_html.substring(0, start) + 
                      variableText + 
                      formData.contenido_html.substring(end);
      setFormData(prev => ({ ...prev, contenido_html: newValue }));
      
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variableText.length, start + variableText.length);
      }, 0);
    }
  };

  const getPreviewHTML = () => {
    let html = formData.contenido_html;
    const variables = { ...variablesEjemplo, ...formData.variables_personalizadas };
    
    Object.entries(variables).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });
    
    return html;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  const isEditing = !!initialData?.id;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#01D69D] flex items-center justify-center">
                <Type className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {isEditing ? 'Editar Plantilla' : 'Nueva Plantilla'}
                </h2>
                <p className="text-sm text-gray-600">
                  {isEditing 
                    ? 'Modifica la plantilla de email' 
                    : 'Crea una nueva plantilla para tus campañas'}
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 mt-4">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 px-4 py-2 font-medium ${
                activeTab === 'editor'
                  ? 'text-[#01D69D] border-b-2 border-[#01D69D]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Code className="w-4 h-4" />
              Editor HTML
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-2 px-4 py-2 font-medium ${
                activeTab === 'preview'
                  ? 'text-[#01D69D] border-b-2 border-[#01D69D]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Eye className="w-4 h-4" />
              Vista Previa
            </button>
            <button
              onClick={() => setActiveTab('config')}
              className={`flex items-center gap-2 px-4 py-2 font-medium ${
                activeTab === 'config'
                  ? 'text-[#01D69D] border-b-2 border-[#01D69D]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="w-4 h-4" />
              Configuración
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Formulario básico (siempre visible) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de la Plantilla *
              </label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                placeholder="Ej: Plantilla de Bienvenida"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asunto del Email *
              </label>
              <input
                type="text"
                name="asunto"
                value={formData.asunto}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                placeholder="Ej: ¡Bienvenido a nuestra plataforma!"
              />
            </div>
          </div>

          {/* Contenido de la pestaña activa */}
          {activeTab === 'editor' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contenido HTML *
                </label>
                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                    <span className="text-sm text-gray-600">Editor HTML</span>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, contenido_html: plantillaBaseHTML }))}
                      className="text-xs text-[#01D69D] hover:text-[#00c38a]"
                    >
                      Usar plantilla base
                    </button>
                  </div>
                  <textarea
                    id="html-editor"
                    name="contenido_html"
                    value={formData.contenido_html}
                    onChange={handleChange}
                    required
                    rows={15}
                    className="w-full px-4 py-3 font-mono text-sm focus:outline-none resize-y"
                    placeholder="Ingresa el código HTML de tu plantilla..."
                  />
                </div>
              </div>

              {/* Variables personalizadas */}
              <div className="border border-gray-300 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Variables Personalizadas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Nombre de la variable</label>
                    <input
                      type="text"
                      value={newVariable.key}
                      onChange={(e) => setNewVariable(prev => ({ ...prev, key: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      placeholder="ej: nombre_producto"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Valor por defecto</label>
                    <input
                      type="text"
                      value={newVariable.value}
                      onChange={(e) => setNewVariable(prev => ({ ...prev, value: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      placeholder="ej: Mi Producto"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={addVariable}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"
                >
                  Agregar Variable
                </button>

                {/* Lista de variables */}
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">Variables disponibles:</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys({ ...variablesEjemplo, ...formData.variables_personalizadas }).map(key => (
                      <div key={key} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded text-sm">
                        <span className="text-gray-700">{key}</span>
                        {formData.variables_personalizadas[key] && (
                          <button
                            type="button"
                            onClick={() => removeVariable(key)}
                            className="text-red-500 hover:text-red-700"
                          >
                            ×
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => insertVariable(key)}
                          className="text-[#01D69D] hover:text-[#00c38a] text-xs"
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

          {activeTab === 'preview' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vista Previa
              </label>
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-300">
                  <span className="text-sm text-gray-600">Previsualización</span>
                </div>
                <div className="p-4 bg-white">
                  <div 
                    className="email-preview border rounded-lg overflow-auto max-h-[400px]"
                    dangerouslySetInnerHTML={{ __html: getPreviewHTML() }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    name="estado"
                    value={formData.estado}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                  >
                    <option value="activa">Activa</option>
                    <option value="inactiva">Inactiva</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <div className="flex items-center h-6">
                    <input
                      type="checkbox"
                      checked={formData.configuracion.responsive}
                      onChange={(e) => handleConfigChange('responsive', e.target.checked)}
                      className="w-4 h-4 text-[#01D69D] rounded focus:ring-[#01D69D]"
                    />
                  </div>
                  <label className="ml-3 text-sm text-gray-700">
                    Diseño Responsive
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preheader (texto previo)
                </label>
                <input
                  type="text"
                  value={formData.configuracion.preheader || ''}
                  onChange={(e) => handleConfigChange('preheader', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                  placeholder="Texto que aparece antes del email en algunos clientes"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pie de página
                </label>
                <textarea
                  value={formData.configuracion.footer || ''}
                  onChange={(e) => handleConfigChange('footer', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] resize-y"
                  placeholder="Texto del pie de página que se agregará a todos los emails"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contenido en Texto Plano
                </label>
                <textarea
                  name="contenido_texto"
                  value={formData.contenido_texto || ''}
                  onChange={handleChange}
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] resize-y"
                  placeholder="Versión en texto plano para clientes de email que no soportan HTML"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Esta versión se enviará a los clientes de email que no soportan HTML
                </p>
              </div>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-6 border-t border-gray-200 mt-6">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !formData.nombre.trim() || !formData.contenido_html.trim()}
              className="flex-1 px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isEditing ? 'Actualizar Plantilla' : 'Crear Plantilla'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormModalPlantilla;