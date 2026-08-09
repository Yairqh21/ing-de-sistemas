import type { Campania } from '@/interfaces';
import { Edit, Mail, Trash2, Users, Calendar, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getEstadoColor, getEstadoIcon } from '../utils/getEstadoIcon';
import { campaniasService } from '@/services/campaniasService';
import { notify } from '@/utils/notify';
import { getAccionesDisponibles } from '../hooks/getAccioneDisponibles';
import CardCampaniasSkeleton from './ui/CardCampaniasSkeleton';

interface CardCampaniasProps {
  loading: boolean;
  campanias: Campania[];
  onCambiarEstado: (id: number, accion: string) => void;
  onEliminar?: (id: number) => void;
}

const CardCampanias: React.FC<CardCampaniasProps> = ({
  loading,
  campanias,
  onCambiarEstado,
  onEliminar,
}) => {
  const handleEliminarCampania = (id: number) => {
    if (onEliminar) {
      onEliminar(id);
    }
  };

  const enviarTest = async (campania: Campania) => {
    try {
      const response = await campaniasService.enviarTest(campania.id);
      console.log('Respuesta envío test:', response.data);
      notify('success', 'El correo de prueba fue enviado correctamente');
    } catch (error) {
      console.error('Error enviando test:', error);
      notify('error', 'Error al enviar el correo de prueba');
    }
  };

if (loading) {
  return <CardCampaniasSkeleton />;
}

if (campanias.length === 0) {
  return (
    <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
      <Mail className="w-12 h-12 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        No hay campañas creadas
      </h3>
      <p className="text-gray-500">
        Comienza creando tu primera campaña de email marketing
      </p>
    </div>
  );
}


  return (
    <div className="space-y-4">
      {campanias.map((campania) => {
        const acciones = getAccionesDisponibles(campania);
        const progreso =
          campania.total_emails > 0
            ? (campania.emails_enviados / campania.total_emails) * 100
            : 0;

        return (
          <div
            key={campania.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            {/* Encabezado con nombre y estado */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">
                    {campania.nombre}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {campania.descripcion || 'Sin descripción'}
                  </p>
                </div>
              </div>
              
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getEstadoColor(
                  campania.estado
                )} flex-shrink-0 ml-2`}
              >
                {getEstadoIcon(campania.estado)}
                <span className="hidden xs:inline">
                  {campania.estado.replace('_', ' ')}
                </span>
              </span>
            </div>

            {/* Información en formato de lista */}
            <div className="space-y-3 mb-4">
              {/* Programación */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Programación:</span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-900">
                    {new Date(campania.fecha_programada_inicio).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(campania.fecha_programada_inicio).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>

              {/* Progreso */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <BarChart3 className="w-4 h-4" />
                    <span>Progreso:</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {progreso.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                  <div
                    className="bg-[#01D69D] h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progreso}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 text-right">
                  {campania.emails_enviados} de {campania.total_emails} emails
                </div>
              </div>

              {/* Fuente */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>Fuente:</span>
                </div>
                <span className="text-sm text-gray-900">
                  {campania.lista_contactos_id ? 'Lista' : 'Segmento'}
                </span>
              </div>
            </div>

            {/* Línea divisoria y acciones */}
            <div className="pt-4 border-t border-gray-100">
              <div className="flex flex-col gap-3">
                {/* Botón Ver Detalle */}
                <Link
                  to={`/admin/campanias/${campania.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>Ver Detalle</span>
                </Link>

                {/* Acciones dinámicas - Divididas en dos filas */}
                <div className="grid grid-cols-2 gap-2">
                  {acciones.slice(0, 2).map((accion, index) => {
                    const IconComponent = accion.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => onCambiarEstado(campania.id, accion.accion)}
                        className={`inline-flex items-center justify-center gap-1 px-3 py-2 text-xs ${accion.color} rounded-lg hover:opacity-90 transition-colors`}
                      >
                        <IconComponent className="w-3.5 h-3.5" />
                        <span>{accion.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Segunda fila de acciones si hay más de 2 */}
                {acciones.length > 2 && (
                  <div className="grid grid-cols-2 gap-2">
                    {acciones.slice(2).map((accion, index) => {
                      const IconComponent = accion.icon;
                      return (
                        <button
                          key={index}
                          onClick={() => onCambiarEstado(campania.id, accion.accion)}
                          className={`inline-flex items-center justify-center gap-1 px-3 py-2 text-xs ${accion.color} rounded-lg hover:opacity-90 transition-colors`}
                        >
                          <IconComponent className="w-3.5 h-3.5" />
                          <span>{accion.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Eliminar y Enviar test - Última fila */}
                {/* <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleEliminarCampania(campania.id)}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar</span>
                  </button>

                  <button
                    onClick={() => enviarTest(campania)}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Enviar test</span>
                  </button>
                </div> */}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CardCampanias;