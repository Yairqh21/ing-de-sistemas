// features/campanias/schemas/campaniaSchema.ts
import { z } from "zod";

export const campaniaSchema = z
  .object({
    nombre: z.string().min(1, "El nombre es obligatorio").max(150),
    descripcion: z.string().optional(),
    plantilla_id: z.string().min(1, "Selecciona una plantilla"),
    tipo_fuente: z.enum(["lista", "segmento"]),
    lista_contactos_id: z.string().optional(),
    segmento_id: z.string().optional(),
    enviar_inmediato: z.boolean(),
    fecha_programada_inicio: z.string().optional(),
    fecha_programada_fin: z.string().optional(),
  })
  .refine((data) => data.tipo_fuente !== "lista" || !!data.lista_contactos_id, {
    message: "Selecciona una lista",
    path: ["lista_contactos_id"],
  })
  .refine((data) => data.tipo_fuente !== "segmento" || !!data.segmento_id, {
    message: "Selecciona un segmento",
    path: ["segmento_id"],
  })
  .refine((data) => data.enviar_inmediato || !!data.fecha_programada_inicio, {
    message: "La fecha de inicio es obligatoria",
    path: ["fecha_programada_inicio"],
  })
  .refine(
    (data) =>
      !data.fecha_programada_fin ||
      !data.fecha_programada_inicio ||
      new Date(data.fecha_programada_fin) > new Date(data.fecha_programada_inicio),
    { message: "La fecha de fin debe ser posterior al inicio", path: ["fecha_programada_fin"] },
  );

export type CampaniaFormValues = z.infer<typeof campaniaSchema>;