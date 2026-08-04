import { z } from "zod";

// --- Sub-schemas ---

export const variablePersonalizadaSchema = z.object({
  key: z
    .string()
    .min(1, "La clave es requerida")
    .max(60, "Máximo 60 caracteres")
    .regex(
      /^[a-zA-Z_][a-zA-Z0-9_]*$/,
      "Solo letras, números y guión bajo, sin empezar con un número"
    ),
  value: z.string().min(1, "El valor por defecto es requerido"),
});

export const plantillaConfiguracionSchema = z.object({
  responsive: z.boolean(),
  // Sin .optional()/.default(): los valores por defecto ya los pone buildDefaultValues()
  // al armar defaultValues de useForm. Mezclar defaults de Zod con defaultValues de RHF
  // es lo que generaba el choque de tipos entre z.input (opcional) y z.output (requerido).
  preheader: z.string().max(200, "Máximo 200 caracteres"),
  footer: z.string().max(1000, "Máximo 1000 caracteres"),
  styles: z.record(z.any()),
});

// --- Schema principal ---

export const plantillaFormSchema = z
  .object({
    nombre: z
      .string()
      .min(1, "El nombre es requerido")
      .max(150, "Máximo 150 caracteres"),
    asunto: z
      .string()
      .min(1, "El asunto es requerido")
      .max(200, "Máximo 200 caracteres"),
    contenido_html: z.string().min(1, "El contenido HTML es requerido"),
    contenido_texto: z.string(),
    variables_personalizadas: z.array(variablePersonalizadaSchema),
    configuracion: plantillaConfiguracionSchema,
    estado: z.enum(["activa", "inactiva"]),
  })
  .refine(
    (data) => {
      const keys = data.variables_personalizadas.map((v) => v.key);
      return new Set(keys).size === keys.length;
    },
    {
      message: "No puede haber dos variables con el mismo nombre",
      path: ["variables_personalizadas"],
    }
  );

export type PlantillaFormValues = z.infer<typeof plantillaFormSchema>;
export type VariablePersonalizada = z.infer<typeof variablePersonalizadaSchema>;

// --- Helpers de conversión (el backend espera un objeto { key: value }, no un array) ---

export const objectToVariablesArray = (
  obj?: Record<string, string> | null
): VariablePersonalizada[] => {
  if (!obj) return [];
  return Object.entries(obj).map(([key, value]) => ({ key, value: String(value) }));
};

export const variablesArrayToObject = (
  arr: VariablePersonalizada[]
): Record<string, string> => {
  return arr.reduce<Record<string, string>>((acc, { key, value }) => {
    if (key) acc[key] = value;
    return acc;
  }, {});
};