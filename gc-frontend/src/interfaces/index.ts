export interface Contacto {
  id: number;
  correo: string;
  nombre: string;
  apellido: string;
  telefono: string;
  pais: string;
  ciudad: string;
  estado: "activo" | "inactivo" | "excluido";
  fuente_registro: string;
  motivo_exclusion?: string;
  fecha_exclusion?: string;
  etiquetas: string[];
  segmento_ia?: string;
  campos_personalizados: Record<string, any>;
  created_at: string;
  updated_at: string;

  // 17-02 - 4Z4C
  fecha_baja?: string | null;
  motivo_baja?: string | null;
}

export interface ListaContactos {
  id: number;
  nombre: string;
  descripcion: string;
  created_at: string;
  updated_at: string;
  estado: "activa" | "inactiva";
  condiciones_filtro?: Record<string, any>;
  total_contactos: number;
  contactos_count: number;
  contactos?: Contacto[];
  //cliente_id: number;
}

export interface ListaContactoMiembro {
  id: number;
  lista_id: number;
  contacto_id: number;
  fecha_insercion: string;
  contacto?: Contacto;
}

export interface ReglaSegmento {
  tipo: "condicion" | "grupo";
  campo?: string; // solo si tipo = 'condicion'
  operador: "igual" | "contiene" | "mayor_que" | "menor_que" | "entre" | "y" | "o";
  valor?: any; // solo si tipo = 'condicion'
  valor2?: any; // para "entre"
  condiciones?: ReglaSegmento[]; // solo si tipo = 'grupo'
}

export interface Segmento {
  id: number;
  nombre: string;
  descripcion: string;
  reglas_json: ReglaSegmento[];
  estado: "activo" | "inactivo";
  total_contactos?: number;
  created_at: string;
  updated_at: string;
}

export interface Campania {
  id: number;
  nombre: string;
  descripcion: string;
  objetivo: string;
  plantilla_id: number;
  lista_contactos_id?: number;
  segmento_id?: number;
  fecha_programada_inicio: string;
  fecha_programada_fin?: string;
  fecha_real_inicio?: string;
  fecha_real_fin?: string;
  estado: "programada" | "en_proceso" | "pausada" | "completada" | "cancelada" | "finalizado";
  prioridad: number;
  velocidad_envio: number;
  total_emails: number;
  emails_enviados: number;
  configuracion_envio: Record<string, any>;
  created_at: string;
  updated_at: string;
  lista_contactos?: ListaContactos;
  segmento?: Segmento;
  enviar_inmediato?: boolean;
}

// types/index.ts
export interface Plantilla {
  id: number;
  cliente_id: number;
  nombre: string;
  asunto?: string;
  contenido_html: string;
  contenido_texto?: string;
  variables_personalizadas: Record<string, string>;
  configuracion: PlantillaConfig;
  created_at: string;
  updated_at: string;
  estado: "activa" | "inactiva";
  version: number;
}

export interface PlantillaConfig {
  responsive?: boolean;
  preheader?: string;
  footer?: string;
  styles?: Record<string, string>;
}

export interface PlantillaFormData {
  nombre: string;
  asunto: string;
  contenido_html: string;
  contenido_texto?: string;
  variables_personalizadas: Record<string, string>;
  configuracion: PlantillaConfig;
  estado: "activa" | "inactiva";
}
