import React, { useState, useEffect } from 'react';
import type { Segmento, Contacto, ReglaSegmento } from '../../../interfaces';
import { segmentosService } from '../../../services/segmentosService';
import { ArrowLeft, Users, Filter, Calendar, Eye, EyeOff, CheckCircle, XCircle, MapPin, Mail, User } from 'lucide-react';

interface DetalleSegmentoProps {
  segmento: Segmento;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void> | void;
  onCambiarEstado: (estado: Segmento['estado']) => Promise<void> | void;
  onAplicarSegmento: () => Promise<void> | void;
}

const DetalleSegmento: React.FC<DetalleSegmentoProps> = ({ 
  segmento, 
  onBack,
  onEdit,
  onAplicarSegmento
}) => {
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(false);
  const [showReglas, setShowReglas] = useState(false);

  useEffect(() => {
    cargarContactosSegmento();
  }, [segmento.id]);

  const cargarContactosSegmento = async () => {
    try {
      setLoading(true);
      const response = await segmentosService.aplicarSegmento(segmento.id);
      setContactos(response.data.data.contactos || []);
    } catch (error) {
      console.error('Error cargando contactos del segmento:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatRegla = (regla: ReglaSegmento): string => {
    if (regla.tipo === 'condicion') {
      const operadores = { 
        igual: '=', 
        contiene: 'contiene', 
        mayor_que: '>', 
        menor_que: '<', 
        entre: 'entre',
        distinto: '≠'
      };
      let texto = `${regla.campo} ${operadores[regla.operador as keyof typeof operadores]} ${regla.valor}`;
      if (regla.operador === 'entre' && regla.valor2) {
        texto += ` y ${regla.valor2}`;
      }
      return texto;
    }
    if (regla.tipo === 'grupo') {
      return `(${regla.condiciones?.map(formatRegla).join(` ${regla.operador?.toUpperCase()} `)})`;
    }
    return '';
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'activo':
        return 'bg-[#01D69D]/10 text-[#01D69D] border border-[#01D69D]/20';
      case 'inactivo':
        return 'bg-[#FDBA74]/10 text-[#FDBA74] border border-[#FDBA74]/20';
      case 'excluido':
        return 'bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/20';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors text-[#1F2933]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#01D69D] flex items-center justify-center">
              <Filter className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F2933]">{segmento.nombre}</h1>
              <p className="text-[#6B7280] text-sm mt-1">{segmento.descripcion || 'Sin descripción'}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${segmento.estado === 'activo' 
            ? 'bg-[#01D69D]/10 text-[#01D69D] border border-[#01D69D]/20' 
            : 'bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/20'}`}
          >
            {segmento.estado === 'activo' ? (
              <CheckCircle className="w-3 h-3 mr-1.5" />
            ) : (
              <XCircle className="w-3 h-3 mr-1.5" />
            )}
            {segmento.estado}
          </span>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#01D69D]/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#01D69D]" />
            </div>
            <div>
              <div className="text-sm font-medium text-[#6B7280]">Contactos</div>
              <div className="text-2xl font-bold text-[#1F2933]">{contactos.length}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#C4B5FD]/10 flex items-center justify-center">
              <Filter className="w-5 h-5 text-[#C4B5FD]" />
            </div>
            <div>
              <div className="text-sm font-medium text-[#6B7280]">Reglas</div>
              <div className="text-2xl font-bold text-[#1F2933]">{segmento.reglas_json.length}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#38BDF8]/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-[#38BDF8]" />
            </div>
            <div>
              <div className="text-sm font-medium text-[#6B7280]">Creado</div>
              <div className="text-sm font-semibold text-[#1F2933]">
                {new Date(segmento.created_at).toLocaleDateString('es-ES', { 
                  day: 'numeric', 
                  month: 'short', 
                  year: 'numeric' 
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FDBA74]/10 flex items-center justify-center">
              <div className="w-5 h-5 flex items-center justify-center text-[#FDBA74]">
                {segmento.estado === 'activo' ? '✓' : '✗'}
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-[#6B7280]">Estado</div>
              <div className="text-sm font-semibold text-[#1F2933] capitalize">{segmento.estado}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Reglas del Segmento */}
      <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
        <div className="p-4 border-b border-[#F3F4F6]">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#1F2933]">Reglas del Segmento</h2>
              <p className="text-sm text-[#6B7280] mt-1">Condiciones aplicadas para filtrar contactos</p>
            </div>
            <button
              onClick={() => setShowReglas(!showReglas)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#01D69D]/10 text-[#01D69D] rounded-lg hover:bg-[#01D69D]/20 transition-colors text-sm font-medium"
            >
              {showReglas ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Ocultar
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Ver Reglas
                </>
              )}
            </button>
          </div>
        </div>

        {showReglas && (
          <div className="p-4">
            <div className="space-y-2">
              {segmento.reglas_json.map((regla, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-[#F9FAFB] rounded-lg border border-[#F3F4F6]">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-7 h-7 bg-[#01D69D] text-white rounded-full text-xs font-semibold">
                      {index + 1}
                    </span>
                    <div>
                      <code className="text-sm bg-white px-3 py-1.5 rounded border border-[#E5E7EB] text-[#1F2933] font-mono">
                        {formatRegla(regla)}
                      </code>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 bg-[#E5E7EB] text-[#6B7280] rounded capitalize">
                      {regla.campo || 'grupo'}
                    </span>
                    <span className="text-xs text-[#6B7280]">
                      {regla.tipo}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contactos del Segmento */}
      <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
        <div className="p-4 border-b border-[#F3F4F6]">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#1F2933]">Contactos del Segmento</h2>
              <p className="text-sm text-[#6B7280] mt-1">
                Contactos que cumplen con las reglas ({contactos.length} encontrados)
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="w-8 h-8 border-3 border-[#01D69D] border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-sm text-[#6B7280]">Cargando contactos...</p>
            </div>
          ) : contactos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-[#9CA3AF]" />
              </div>
              <h3 className="text-sm font-semibold text-[#1F2933] mb-2">No hay contactos</h3>
              <p className="text-xs text-[#6B7280] max-w-xs">
                No se encontraron contactos que cumplan con las reglas del segmento.
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[#F3F4F6]">
              <thead className="bg-[#F9FAFB]">
                <tr>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Información
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Ubicación
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Fecha
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6] bg-white">
                {contactos.map((contacto) => (
                  <tr key={contacto.id} className="hover:bg-[#F9FAFB] transition-colors">
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-[#01D69D] flex items-center justify-center text-white text-sm font-semibold">
                          {contacto.nombre?.charAt(0).toUpperCase()}
                          {contacto.apellido?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-[#1F2933] text-sm">
                            {contacto.nombre} {contacto.apellido}
                          </div>
                          <div className="flex items-center gap-1.5 text-[#6B7280] text-xs mt-0.5">
                            <User className="w-3 h-3" />
                            <span>ID: {contacto.id}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
                          <span className="text-[#1F2933]">{contacto.correo}</span>
                        </div>
                        {contacto.telefono && (
                          <div className="flex items-center gap-1.5 text-sm">
                            <div className="w-3.5 h-3.5 flex items-center justify-center text-[#9CA3AF]">
                              📱
                            </div>
                            <span className="text-[#1F2933]">{contacto.telefono}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      {(contacto.pais || contacto.ciudad) && (
                        <div className="flex items-center gap-1.5 text-sm">
                          <MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                          <span className="text-[#6B7280]">
                            {contacto.pais || ''}{contacto.ciudad && `, ${contacto.ciudad}`}
                          </span>
                        </div>
                      )}
                      {(!contacto.pais && !contacto.ciudad) && (
                        <span className="text-sm text-[#9CA3AF]">-</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${getEstadoColor(contacto.estado)}`}>
                        {contacto.estado}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="text-sm text-[#6B7280]">
                        {new Date(contacto.created_at).toLocaleDateString('es-ES', { 
                          day: 'numeric', 
                          month: 'short' 
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {contactos.length > 0 && (
          <div className="px-3 py-2 border-t border-[#F3F4F6] bg-[#F9FAFB]">
            <div className="flex items-center justify-between">
              <div className="text-xs text-[#6B7280]">
                Mostrando <span className="font-medium text-[#1F2933]">{contactos.length}</span> contactos
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#01D69D]"></div>
                  <span className="text-xs text-[#6B7280]">
                    Activos: {contactos.filter(c => c.estado === 'activo').length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#FDBA74]"></div>
                  <span className="text-xs text-[#6B7280]">
                    Inactivos: {contactos.filter(c => c.estado === 'inactivo').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Acciones */}
      <div className="flex justify-end gap-2">
        <button onClick={onEdit} className="px-4 py-2 text-[#1F2933] border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors text-sm">
          Editar Segmento
        </button>
        <button onClick={onAplicarSegmento} className="px-4 py-2 bg-[#01D69D] text-white rounded-lg hover:bg-[#00c38a] transition-colors text-sm font-medium">
          Usar en Campaña
        </button>
      </div>
    </div>
  );
};

export default DetalleSegmento;