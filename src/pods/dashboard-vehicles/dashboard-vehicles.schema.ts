import { z } from "zod";
import { DECIMAL_FORMAT_MESSAGE, parseDecimalInput } from "@/common/helpers/decimal-input";
import { featureNameSchema } from "@/core/features/feature-name";
import { hasElectricFields, hasFuelTank } from "./dashboard-vehicles.form";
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

const price = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value: string | number | undefined) => parseDecimalInput(value, 0), schema);

const SPEC_FORMAT = "Escribe solo el número, sin unidades ni puntos de miles";
const ONE_DECIMAL = "Usa un decimal como máximo";
const formatLimit = (value: number) => new Intl.NumberFormat("es-ES").format(value);
/**
 * Dato técnico opcional. Vacío = null (z.coerce.number convertiría "" en 0) y un 0 escrito es un dato. El campo es de
 * texto, así que admite coma o punto decimal; lo que no es un número se queda como texto y da su mensaje.
 */
const spec = (min: number, max: number, { decimal = false } = {}) => {
  const range = `Debe estar entre ${formatLimit(min)} y ${formatLimit(max)}`;
  const number = z.number(SPEC_FORMAT).min(min, range).max(max, range);
  return z
    .preprocess(
      (value: string | number | null | undefined) => parseDecimalInput(value, null),
      (decimal ? number.multipleOf(0.1, ONE_DECIMAL) : number.int("Debe ser un número entero")).nullable(),
    )
    .optional();
};
// Batería y tiempo de carga: un decimal, como numeric(5, 1). Vacío es 0, como hasta ahora; null, si el coche no se enchufa.
const electricAmount = () =>
  z
    .preprocess(
      (value: string | number | null | undefined) => parseDecimalInput(value, 0),
      z
        .number(SPEC_FORMAT)
        .nonnegative("No puede ser negativo")
        .max(9_999.9, "El valor es demasiado alto")
        .multipleOf(0.1, ONE_DECIMAL)
        .nullable(),
    )
    .optional();
const units = (label: string) =>
  z.coerce.number<number>().int("Debe ser un número entero").min(1, `El número de ${label} debe ser al menos 1`).max(9, `Máximo 9 ${label}`);

export const vehicleFields = z.object({
  brand: requiredText(60, "La marca es obligatoria"),
  model: requiredText(80, "El modelo es obligatorio"),
  variant: text(80),
  condition: requiredText(30, "El estado es obligatorio"),
  // Mínimo 0,01: numeric(12, 2) redondearía un precio menor a 0 y violaría el CHECK price > 0.
  price: price(z.number(DECIMAL_FORMAT_MESSAGE).min(0.01, "El precio debe ser mayor a 0").max(MAX_PRICE, "El precio es demasiado alto")),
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
  electric_range: amount(MAX_INTEGER, true).nullable(),
  battery_capacity: electricAmount(),
  charging_time: electricAmount(),
  fast_charge: z.boolean().optional(),
  charging_port: text(40).nullable(),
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
    z.number(DECIMAL_FORMAT_MESSAGE).nonnegative("No puede ser negativo").max(MAX_PRICE, "El valor es demasiado alto").optional(),
  ).optional(),
  description: text(5000),
});

const NO_ELECTRIC_DATA = {
  electric_range: null, battery_capacity: null, charging_time: null, charging_port: null, fast_charge: false,
};

// Lo que el formulario oculta según el combustible se vacía al guardar (AC-9): el depósito de un eléctrico y los datos
// eléctricos de un coche que no se enchufa. Así tampoco bloquean el envío con un error que no se ve.
const withoutHiddenFields = <T extends z.ZodType>(schema: T) =>
  z.preprocess((input: z.input<T>) => {
    if (typeof input !== "object" || input === null) return input;
    const { fuel } = input as { fuel?: unknown };
    return {
      ...input,
      ...(!hasFuelTank(fuel) && { fuel_tank_liters: null }),
      ...(!hasElectricFields(fuel) && NO_ELECTRIC_DATA),
    };
  }, schema);

export const vehicleIdSchema = z.uuid();
export const vehicleSchema = withoutHiddenFields(vehicleFields);
export const updateVehicleSchema = withoutHiddenFields(vehicleFields.extend({ id: vehicleIdSchema }));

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
