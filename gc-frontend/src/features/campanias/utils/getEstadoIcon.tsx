import { Calendar, CheckCircle, Mail, Pause, Play, Square } from "lucide-react";

export const getEstadoIcon = (estado: string) => {
  switch (estado) {
    case 'programada': return <Calendar className="w-3 h-3" />;
    case 'en_proceso': return <Play className="w-3 h-3" />;
    case 'completada': return <CheckCircle className="w-3 h-3" />;
    case 'pausada': return <Pause className="w-3 h-3" />;
    case 'cancelada': return <Square className="w-3 h-3" />;
    default: return <Mail className="w-3 h-3" />;
  }
};

export const getEstadoColor = (estado: string) => {
  switch (estado) {
    case 'programada':
      return 'bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20'; 
    case 'en_proceso':
      return 'bg-[#01D69D]/10 text-[#01D69D] border border-[#01D69D]/20'; 
    case 'completada':
      return 'bg-[#0FB9B1]/10 text-[#0FB9B1] border border-[#0FB9B1]/20'; 
    case 'pausada':
      return 'bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/30'; 
    case 'cancelada':
      return 'bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/20'; 
    default:
      return 'bg-[#F3F4F6] text-[#9CA3AF] border border-gray-200'; 
  }
};

export const opciones = [
  { value: "", label: "Todos los estados" },
  { value: "programada", label: "Programadas" },
  { value: "en_proceso", label: "En Proceso" },
  { value: "pausada", label: "Pausadas" },
  { value: "completada", label: "Completadas" },
  { value: "cancelada", label: "Canceladas" },
];
