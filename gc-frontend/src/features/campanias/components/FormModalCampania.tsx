import React, { useState, useEffect } from 'react';
import type { ListaContactos, Segmento, Plantilla, Campania } from '../../../interfaces';
import { X, Eye, Mail, Users, Target, Clock, Loader2 } from 'lucide-react';
import { PreviewCampania } from './PreviewCampania';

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
  const [formData, setFormData] = useState({
    nombre: initialData?.nombre || '',
    descripcion: initialData?.descripcion || '',
    // objetivo: initialData?.objetivo || '',
    plantilla_id: initialData?.plantilla_id?.toString() || '',
    tipo_fuente: initialData?.lista_contactos_id ? 'segmento' as const : 'lista' as const,
    lista_contactos_id: initialData?.lista_contactos_id?.toString() || '',
    segmento_id: initialData?.segmento_id?.toString() || '',
    fecha_programada_inicio: initialData?.fecha_programada_inicio
      ? new Date(initialData.fecha_programada_inicio).toISOString().slice(0, 16)
      : '',

    fecha_programada_fin: initialData?.fecha_programada_fin
      ? new Date(initialData.fecha_programada_fin).toISOString().slice(0, 16)
      : '',
    enviar_inmediato: false,
    mostrar_preview: false,
  });

  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState<Plantilla | null>(null);


  // Cargar plantilla seleccionada cuando cambie
  useEffect(() => {
    if (formData.plantilla_id) {
      const plantilla = plantillas.find(p => p.id.toString() === formData.plantilla_id);
      setPlantillaSeleccionada(plantilla || null);
    } else {
      setPlantillaSeleccionada(null);
    }
  }, [formData.plantilla_id, plantillas]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();


    const data = {
      ...formData,
      lista_contactos_id: formData.tipo_fuente === 'lista' ? parseInt(formData.lista_contactos_id) : undefined,
      segmento_id: formData.tipo_fuente === 'segmento' ? parseInt(formData.segmento_id) : undefined,
      plantilla_id: parseInt(formData.plantilla_id),
      fecha_programada_inicio: formData.enviar_inmediato
        ? undefined
        : formData.fecha_programada_inicio || undefined,

    };
    console.log('ver datos enviados', data);
    onSubmit(data);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onCancel();
  };

  const obtenerFuenteContactos = () => {
    if (formData.tipo_fuente === 'lista' && formData.lista_contactos_id) {
      const lista = listas.find(l => l.id.toString() === formData.lista_contactos_id);
      return lista ? `${lista.nombre} (${lista.contactos_count || lista.total_contactos || 0} contactos)` : 'No seleccionada';
    }
    if (formData.tipo_fuente === 'segmento' && formData.segmento_id) {
      const segmento = segmentos.find(s => s.id.toString() === formData.segmento_id);
      return segmento ? `${segmento.nombre} (${segmento.total_contactos || 0} contactos)` : 'No seleccionado';
    }
    return 'No seleccionada';
  };

  const isEditing = !!initialData?.id;
  const mostrarBotonPreview = window.innerWidth >= 1024; // Solo en lg+

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col lg:flex-row">
        {/* Panel izquierdo - Formulario */}
        <div className={`${formData.mostrar_preview ? 'lg:w-1/2' : 'w-full'} overflow-y-auto`}>
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 z-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isEditing ? 'Editar Campaña' : 'Crear Nueva Campaña'}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Configura los detalles de tu campaña de email marketing
                </p>
              </div>
              <div className="flex items-center gap-2">
                {mostrarBotonPreview && (
                  <button
                    onClick={() => setFormData(prev => ({ ...prev, mostrar_preview: !prev.mostrar_preview }))}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title={formData.mostrar_preview ? "Ocultar previsualización" : "Mostrar previsualización"}
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={onCancel}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Información Básica */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de la Campaña *</label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] transition-all"
                  placeholder="Ej: Campaña de Bienvenida 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] resize-vertical transition-all"
                  placeholder="Describe el propósito y contenido de esta campaña..."
                />
              </div>

              {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Asunto del Email *</label>
                <textarea
                  value={formData.objetivo}
                  onChange={e => setFormData({ ...formData, objetivo: e.target.value })}
                  rows={2}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] resize-vertical transition-all"
                  placeholder="Escribe el asunto que verán los destinatarios..."
                />
              </div> */}
            </div>

            {/* Plantilla */}
            <div className="border-t border-[#01D69D]/30 pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Plantilla *</label>
              <select
                required
                value={formData.plantilla_id}
                onChange={e => setFormData({ ...formData, plantilla_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D] transition-all"
              >
                <option value="">Seleccionar plantilla</option>
                {plantillas.map(plantilla => (
                  <option key={plantilla.id} value={plantilla.id}>
                    {plantilla.nombre} {plantilla.asunto && `– ${plantilla.asunto}`}
                  </option>
                ))}
              </select>

              {plantillaSeleccionada && (
                <div className="mt-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span>HTML: {plantillaSeleccionada.contenido_html.length.toLocaleString()} caracteres</span>
                  </div>
                  {plantillaSeleccionada.variables_personalizadas && Object.keys(plantillaSeleccionada.variables_personalizadas).length > 0 && (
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
                      checked={formData.tipo_fuente === 'lista'}
                      onChange={e => setFormData({ ...formData, tipo_fuente: 'lista' })}
                      className="text-[#01D69D] focus:ring-[#01D69D]"
                    />
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Users className="w-4 h-4" /> Lista
                    </span>
                  </label>
                  {/* <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="segmento"
                      checked={formData.tipo_fuente === 'segmento'}
                      onChange={e => setFormData({ ...formData, tipo_fuente: 'segmento' })}
                      className="text-[#01D69D] focus:ring-[#01D69D]"
                    />
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Target className="w-4 h-4" /> Segmento
                    </span>
                  </label> */}
                </div>

                {formData.tipo_fuente === 'lista' ? (
                  <select
                    required
                    value={formData.lista_contactos_id}
                    onChange={e => setFormData({ ...formData, lista_contactos_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                  >
                    <option value="">Seleccionar lista</option>
                    {listas.map(lista => (
                      <option key={lista.id} value={lista.id}>
                        {lista.nombre} ({lista.contactos_count || lista.total_contactos || 0} contactos)
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    required
                    value={formData.segmento_id}
                    onChange={e => setFormData({ ...formData, segmento_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                  >
                    <option value="">Seleccionar segmento</option>
                    {segmentos.map(segmento => (
                      <option key={segmento.id} value={segmento.id}>
                        {segmento.nombre} ({segmento.total_contactos || 0} contactos)
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Programación */}
            <div className="border-t border-[#01D69D]/30 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Programación</h3>
              <label className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  checked={formData.enviar_inmediato}
                  onChange={e => {
                    const checked = e.target.checked;
                    setFormData({
                      ...formData,
                      enviar_inmediato: checked,
                      fecha_programada_inicio: checked ? "" : formData.fecha_programada_inicio,
                      fecha_programada_fin: checked ? "" : formData.fecha_programada_fin,
                    });
                  }}


                  className="text-[#01D69D] focus:ring-[#01D69D] rounded"
                />
                <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Clock className="w-4 h-4" /> Enviar inmediatamente
                </span>
              </label>


              {!formData.enviar_inmediato && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Inicio *</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.enviar_inmediato ? "" : formData.fecha_programada_inicio}
                      onChange={e => setFormData({ ...formData, fecha_programada_inicio: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Fin (opcional)</label>
                    <input
                      type="datetime-local"
                      value={formData.enviar_inmediato ? "" : formData.fecha_programada_fin}
                      onChange={e =>
                        setFormData({ ...formData, fecha_programada_fin: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#01D69D]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Resumen */}
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="text-sm font-semibold text-blue-800 mb-2">Resumen</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Contactos:</span><span className="font-medium">{obtenerFuenteContactos()}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Programación:</span>
                  <span className="font-medium">
                    {formData.enviar_inmediato
                      ? "Inmediato"
                      : formData.fecha_programada_inicio
                        ? new Date(formData.fecha_programada_inicio).toLocaleString()
                        : "No definida"}
                  </span>

                </div>
                <div className="flex justify-between"><span className="text-gray-600">Plantilla:</span><span className="font-medium">{plantillaSeleccionada?.nombre || 'Ninguna'}</span></div>
              </div>
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <button type="button" onClick={onCancel} className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={
                  loading ||
                  !formData.nombre ||
                  !formData.plantilla_id ||
                  (formData.tipo_fuente === "lista"
                    ? !formData.lista_contactos_id
                    : !formData.segmento_id)
                }
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  isEditing ? "Actualizar" : "Crear"
                )}{" "}
                Campaña
              </button>

            </div>
          </form>
        </div>

        {/* Preview - solo visible en desktop y si está activado */}
        {formData.mostrar_preview && plantillaSeleccionada && (
          <div className="hidden lg:block lg:w-1/2 border-l border-gray-200 overflow-y-auto bg-gray-50">
            <PreviewCampania plantillaSeleccionada={plantillaSeleccionada} />
          </div>
        )}
      </div>
    </div>
  );
};

export default FormModalCampania;