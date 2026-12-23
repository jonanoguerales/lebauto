import { z } from "zod";
import { DECIMAL_FORMAT_MESSAGE, parseDecimalInput } from "@/common/helpers/decimal-input";
import { CHARGER_IMAGE_MAX_BYTES, CHARGER_IMAGE_TYPES } from "./dashboard-chargers.storage";

// Los campos numéricos opcionales llegan como "" (o null) desde el formulario: se tratan como vacíos.
// El tipo de entrada se fija al del esquema interno para que react-hook-form tipe bien el campo (Zod 4
// infiere `unknown` como entrada de `z.preprocess`).
const emptyAsUndefined = <T extends z.ZodType>(schema: T) =>
  z.preprocess<unknown, T, z.input<T>>(
    (val: unknown) => (val === "" || val === null ? undefined : val),
    schema,
  );

// Cantidades con decimales (coma o punto). Vacía, una obligatoria es 0 (y da su mensaje) y una opcional, no informada.
type DecimalField = string | number | null | undefined;
const requiredDecimal = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value: DecimalField) => parseDecimalInput(value, 0), schema);
const optionalDecimal = (schema: z.ZodNumber) =>
  z.preprocess((value: DecimalField) => parseDecimalInput(value, undefined) ?? undefined, schema.optional()).optional();

// Mismo límite que el `check (char_length(name) between 3 and 120)` de la tabla chargers (0001_schema.sql).
export const CHARGER_NAME_MAX_LENGTH = 120;

// Formulario de cargador (AC-25). Lo valida el diálogo en el cliente y las Server Actions en el servidor (D-12).
export const chargerSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(CHARGER_NAME_MAX_LENGTH, `El nombre no puede superar los ${CHARGER_NAME_MAX_LENGTH} caracteres.`),
  brand: z.string().optional(),
  power_kw: requiredDecimal(z.number(DECIMAL_FORMAT_MESSAGE).positive("La potencia debe ser un número positivo.")),
  connector_type: z.string().min(1, "El tipo de conector es obligatorio."),
  price_eur: requiredDecimal(z.number(DECIMAL_FORMAT_MESSAGE).positive("El precio debe ser un número positivo.")),
  installation_cost_eur: optionalDecimal(z.number(DECIMAL_FORMAT_MESSAGE).nonnegative("El coste de instalación no puede ser negativo.")),
  features: z.array(z.string()).optional().default([]),
  description: z.string().optional(),
  // URL http(s) (Storage) o ruta interna de `public/` («/cargadores/…», como los cargadores ya guardados, que
  // antes no se podían editar porque z.url() las rechazaba). Nada de `blob:`, `javascript:`, `data:` ni «//host»:
  // la vista previa local vive solo en el diálogo. Las acciones además solo aceptan la imagen que ya tenía el
  // cargador o una subida a su carpeta de Storage (isUploadForCharger en dashboard-chargers.storage.ts).
  image_url: z.preprocess(
    (val: string | undefined) => (val === "" ? undefined : val),
    z
      .union([z.url({ protocol: /^https?$/ }), z.string().regex(/^\/(?![/\\])/)], { error: "Debe ser una URL válida." })
      .optional()
  ),
  category: z.enum(["home", "community", "business"], {
    error: (issue) =>
      issue.input === undefined ? "La categoría es obligatoria." : undefined,
  }),
  efficiency: optionalDecimal(
    z.number(DECIMAL_FORMAT_MESSAGE).min(0, "La eficiencia debe estar entre 0 y 100.").max(100, "La eficiencia debe estar entre 0 y 100."),
  ),
  dimensions: z.string().optional(),
  weight_kg: optionalDecimal(z.number(DECIMAL_FORMAT_MESSAGE).nonnegative("El peso no puede ser negativo.")),
  warranty_years: emptyAsUndefined(
    z.coerce.number<number>().int("Los años de garantía deben ser un número entero.").nonnegative("Los años de garantía no pueden ser negativos.").optional()
  ),
  compatibility_notes: z.string().optional(),
});

export type ChargerFormValues = z.infer<typeof chargerSchema>;
export type ChargerFormInput = z.input<typeof chargerSchema>;

export const chargerIdSchema = z.uuid();
export const updateChargerSchema = chargerSchema.extend({ id: chargerIdSchema });

// Imagen que se va a subir: los mismos tipos y tamaño que admite el bucket (0003_storage.sql). Lo comprueba el
// diálogo al elegir el fichero y la acción que firma la subida.
export const chargerImageFileSchema = z.object({
  contentType: z.enum(CHARGER_IMAGE_TYPES, { error: "La imagen debe ser JPG, PNG, WebP o AVIF." }),
  size: z
    .number()
    .int()
    .positive("La imagen está vacía.")
    .max(CHARGER_IMAGE_MAX_BYTES, "La imagen no puede superar los 5 MB."),
});
export const chargerImageUploadSchema = chargerImageFileSchema.extend({ chargerId: chargerIdSchema.optional() });
