import type { Campania } from "@/interfaces";
import { CheckCircle, Pause, Play, Square } from "lucide-react";

export const getAccionesDisponibles = (campania: Campania) => {
  const acciones = [];

  if (campania.estado === 'programada') {
    acciones.push({
      label: 'Iniciar',
      accion: 'iniciar',
      estado: 'en_proceso',
      icon: Play,
      color: 'text-[#01D69D] hover:text-[#00c38a]' // Verde menta principal → acción positiva clave
    });

    acciones.push({
      label: 'Cancelar',
      accion: 'cancelar',
      estado: 'cancelada',
      icon: Square,
      color: 'text-[#FB7185] hover:text-[#f95470]' // Coral → acción negativa
    });
  }
  else if (campania.estado === 'en_proceso') {
    acciones.push({
      label: 'Pausar',
      accion: 'pausar',
      estado: 'pausada',
      icon: Pause,
      color: 'text-[#FACC15] hover:text-[#e8b814]' // Amarillo → atención / pausa temporal
    });

    acciones.push({
      label: 'Completar',
      accion: 'completar',
      estado: 'completada',
      icon: CheckCircle,
      color: 'text-[#0FB9B1] hover:text-[#0aa09a]' // Turquesa oscuro → éxito final
    });
  }
  else if (campania.estado === 'pausada') {
    acciones.push({
      label: 'Reanudar',
      accion: 'reanudar',
      estado: 'en_proceso',
      icon: Play,
      color: 'text-[#01D69D] hover:text-[#00c38a]' // Verde menta principal → volver a activar
    });
  }

  return acciones;
};