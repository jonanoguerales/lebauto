import { z } from "zod";
import { featureNameSchema } from "@/core/features/feature-name";
import { hasElectricFields, parsePrice } from "./dashboard-vehicles.form";
import { CAR_IMAGE_MAX_BYTES, CAR_IMAGE_TYPES } from "./dashboard-vehicles.storage";
import { CONSUMPTION_CYCLES } from "./dashboard-vehicles.vm";

// Esquema del formulario de vehículos del dashboard: lo usan el diálogo (cliente) y las Server Actions (D-12).
// Límites alineados con los CHECK de `cars` (0001_schema.sql y 0007_cars_technical_specs.sql); donde la base no limita
// el texto, uno razonable para que nada llegue a la base con un error de Postgres. Solo columnas de `cars`: imágenes y
// características se gestionan aparte (T-15c2).

const text = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).optional();
const requiredText = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, `Máximo ${max} caracteres`);
// Cantidades opcionales (>= 0 en la base). `max` evita desbordar integer o numeric(p, s).
const amount = (max: number, integer = false) => {
  const number = z.coerce.number<number>().nonnegative("No puede ser negativo").max(max, "El valor es demasiado alto");
  return (integer ? number.int("Debe ser un número entero") : number).optional();
};
const MAX_INTEGER = 2_147_483_647;
// Más bajo que numeric(12, 2) para que la cuota que se calcula a partir del precio quepa en monthly_price, numeric(10, 2).
const MAX_PRICE = 999_999_999;

const PRICE_FORMAT = "Escribe solo el número, sin puntos de miles y con dos decimales como máximo";
const price = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value: string | number | undefined) => parsePrice(value), schema);

const formatLimit = (value: number) => new Intl.NumberFormat("es-ES").format(value);
/**
 * Dato técnico opcional. Vacío = null (z.coerce.number convertiría "" en 0) y un 0 escrito es un dato. El campo es de
 * texto, así que admite coma o punto decimal; lo que no es un número se queda como texto y da su mensaje.
 */
const spec = (min: number, max: number, { decimal = false } = {}) => {
  const range = `Debe estar entre ${formatLimit(min)} y ${formatLimit(max)}`;
  const number = z.number("Escribe solo el número, sin unidades ni puntos de miles").min(min, range).max(max, range);
  return z
    .preprocess(
      (value: string | number | null | undefined) => {
        if (typeof value !== "string") return value;
        const text = value.trim();
        if (text === "") return null;
        return /^-?\d+([.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : text;
      },
      (decimal ? number.multipleOf(0.1, "Usa un decimal como máximo") : number.int("Debe ser un número entero")).nullable(),
    )
    .optional();
};
const units = (label: string) =>
  z.coerce.number<number>().int("Debe ser un número entero").min(1, `El número de ${label} debe ser al menos 1`).max(9, `Máximo 9 ${label}`);

export const vehicleFields = z.object({
  brand: requiredText(60, "La marca es obligatoria"),
  model: requiredText(80, "El modelo es obligatorio"),
  variant: text(80),
  condition: requiredText(30, "El estado es obligatorio"),
  // Mínimo 0,01: numeric(12, 2) redondearía un precio menor a 0 y violaría el CHECK price > 0.
  price: price(z.number(PRICE_FORMAT).min(0.01, "El precio debe ser mayor a 0").max(MAX_PRICE, "El precio es demasiado alto")),
  location: text(80),
  // El año máximo (el siguiente al actual) se calcula al validar, no al cargar el módulo.
  year: z.coerce
    .number<number>()
    .int("Debe ser un número entero")
    .min(1900, "El año debe ser mayor a 1900")
    .refine((year) => year <= new Date().getFullYear() + 1, "El año no puede ser posterior al próximo"),
  mileage: z.coerce
    .number<number>()
    .int("Debe ser un número entero")
    .nonnegative("El kilometraje no puede ser negativo")
    .max(MAX_INTEGER, "El valor es demasiado alto"),
  body_type: text(40),
  fuel: requiredText(40, "El tipo de combustible es obligatorio"),
  transmission: text(40),
  environmental_tag: text(40),
  drivetrain: text(40),
  power: amount(MAX_INTEGER, true),
  engine_displacement: amount(MAX_INTEGER, true),
  color: requiredText(40, "El color es obligatorio"),
  doors: units("puertas"),
  seats: units("asientos"),
  electric_range: amount(MAX_INTEGER, true),
  battery_capacity: amount(9_999.9),
  charging_time: amount(9_999.9),
  fast_charge: z.boolean().optional(),
  charging_port: text(40),
  length_mm: spec(1500, 10_000),
  width_mm: spec(1000, 3000),
  height_mm: spec(800, 4000),
  weight_kg: spec(300, 10_000),
  trunk_liters: spec(0, 20_000),
  // Mínimo 0,1 donde el CHECK pide > 0: es el menor valor con un decimal. 99,9 es el tope de numeric(3, 1).
  fuel_tank_liters: spec(0.1, 300, { decimal: true }),
  top_speed_kmh: spec(20, 600),
  acceleration_0_100: spec(0.1, 99.9, { decimal: true }),
  consumption_combined: spec(0, 100, { decimal: true }),
  co2_g_km: spec(0, 1000),
  consumption_cycle: z
    .preprocess(
      (value: string | null | undefined) => (value === "" ? null : value),
      z.enum(CONSUMPTION_CYCLES, { error: "Elige un ciclo de la lista" }).nullable(),
    )
    .optional(),
  iva_deductible: z.boolean().optional(),
  // Sin monthly_price: la cuota no se escribe, se calcula al guardar (AC-9).
  finance_price: price(
    z.number(PRICE_FORMAT).nonnegative("No puede ser negativo").max(MAX_PRICE, "El valor es demasiado alto").optional(),
  ).optional(),
  description: text(5000),
});

const ELECTRIC_FIELDS = ["electric_range", "battery_capacity", "charging_time", "charging_port"] as const;

// Los campos que el formulario oculta según el combustible no pueden bloquear el envío con un error que no se ve. El
// depósito de un eléctrico se vacía siempre; de batería y carga solo se descarta lo no válido, lo demás se guarda igual.
const withoutHiddenErrors = <T extends z.ZodType>(schema: T) =>
  z.preprocess((input: z.input<T>) => {
    if (typeof input !== "object" || input === null) return input;
    const values = { ...input } as Record<string, unknown>;
    const fuel = values.fuel as string | undefined;
    if (!hasFuelTank(fuel)) values.fuel_tank_liters = null;
    if (!hasElectricFields(fuel)) {
      for (const field of ELECTRIC_FIELDS) {
        if (!vehicleFields.shape[field].safeParse(values[field]).success) values[field] = undefined;
      }
    }
    return values;
  }, schema);

export const vehicleIdSchema = z.uuid();
export const vehicleSchema = withoutHiddenErrors(vehicleFields);
export const updateVehicleSchema = withoutHiddenErrors(vehicleFields.extend({ id: vehicleIdSchema }));

/** Todos llevan depósito menos los eléctricos; decide también si el formulario enseña el campo. */
export function hasFuelTank(fuel: string | undefined): boolean {
  return fuel !== "Eléctrico";
}

// Imagen que se va a subir: los mismos tipos y tamaño que el bucket. Lo comprueban el diálogo y la acción que firma.
export const carImageFileSchema = z.object({
  contentType: z.enum(CAR_IMAGE_TYPES, { error: "La imagen debe ser JPG, PNG, WebP o AVIF." }),
  size: z.number().int().positive("La imagen está vacía.").max(CAR_IMAGE_MAX_BYTES, "La imagen no puede superar los 5 MB."),
});
export const carImageUploadSchema = carImageFileSchema.extend({ carId: vehicleIdSchema });

// Imágenes que quedan al guardar, en orden. Sin repetidas: `car_images` tiene unique (car_id, image_url).
export const carImagesSchema = z.object({
  carId: vehicleIdSchema,
  images: z
    .array(z.string().max(1000))
    .max(50)
    .refine((images) => new Set(images).size === images.length),
});

// Características que quedan marcadas al guardar (ids de `features`), sin repetidas.
export const carFeaturesSchema = z.object({
  carId: vehicleIdSchema,
  featureIds: z
    .array(z.uuid())
    .max(500)
    .refine((ids) => new Set(ids).size === ids.length),
});
export const createCarFeatureSchema = z.object({ name: featureNameSchema });

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
export type VehicleFormInput = z.input<typeof vehicleSchema>;
